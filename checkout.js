'use strict';
const crypto = require('crypto');
const { buildQuote, UserError } = require('./_lib/quote');
const sc = require('./_lib/stripeClient');

/* POST { items, country, postcode, option } -> { url } (Stripe's secure payment page).
   The whole price is rebuilt here, then Stripe is asked to charge exactly that. */
async function handler(req, res) {
  if (req.method !== 'POST') { return res.status(405).json({ error: 'POST only.' }); }
  const env = process.env;
  if (!env.STRIPE_SECRET_KEY) { return res.status(503).json({ error: 'Card payments are not switched on yet.' }); }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const q = await buildQuote(body, env, { strict: true });
    const taxOn = String(env.STRIPE_TAX_ENABLED) === 'true';
    /* Same basket + address + delivery choice within the same minute = same order number = Stripe returns the same session (no double charge) */
    const fp = crypto.createHash('sha256').update(JSON.stringify([q.lines.map((l) => [l.id, l.name, l.qty, l.options]), q.country, q.postcode, q.selected.code, Math.floor(Date.now() / 60000)])).digest('hex');
    const number = 'VX-' + fp.slice(0, 10).toUpperCase();
    const origin = env.BASE_URL || ('https://' + req.headers.host);
    const summary = q.lines.map((l) => l.qty + 'x ' + l.name + (l.options ? ' [' + l.options + ']' : '')).join(' ; ');
    const meta = {
      orderNumber: number, items: summary.slice(0, 480), country: q.country, postcode: q.postcode,
      subtotal_cents: String(q.subtotalCents), shipping_cents: String(q.shippingCents), shipping_option: q.selected.code, shipping_name: (q.selected.carrier + ' ' + q.selected.name).trim().slice(0, 120), shipping_source: q.shippingSource,
      vat_cents: String(q.taxCents), vat_source: q.taxSource, vat_breakdown: JSON.stringify(q.taxBreakdown).slice(0, 480),
      customs_status: q.duties.status, customs_cents: String(q.duties.amountCents), vat_area: String(q.vatArea), total_cents: String(q.totalCents)
    };
    const params = {
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: q.lines.map((l) => ({ quantity: l.qty, price_data: { currency: 'eur', unit_amount: l.unitCents, tax_behavior: 'inclusive', product_data: { name: l.name, description: l.options || undefined, tax_code: 'txcd_99999999' } } })),
      shipping_address_collection: { allowed_countries: [q.country] },
      shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', fixed_amount: { amount: q.shippingCents, currency: 'eur' }, tax_behavior: 'inclusive', tax_code: 'txcd_92010001', display_name: ('Delivery - ' + (q.selected.carrier + ' ' + q.selected.name).trim()).slice(0, 100) } }],
      automatic_tax: { enabled: taxOn },
      phone_number_collection: { enabled: true },
      billing_address_collection: 'auto',
      custom_text: q.duties.status !== 'none' ? { shipping_address: { message: 'Customs duties and import VAT, if any, are paid by you on delivery and are not in this total.' } } : undefined,
      client_reference_id: number,
      metadata: meta,
      payment_intent_data: { description: 'VEXO order ' + number + ': ' + summary.slice(0, 300), metadata: meta },
      success_url: origin + '/?paid=' + number,
      cancel_url: origin + '/#cart'
    };
    const session = await sc.get().checkout.sessions.create(params, { idempotencyKey: 'vexo-' + fp });
    if (typeof session.amount_total === 'number' && session.amount_total !== q.totalCents) {
      console.error('TOTAL MISMATCH', session.amount_total, q.totalCents);
      try { await sc.get().checkout.sessions.expire(session.id); } catch (e) {}
      return res.status(500).json({ error: 'The total could not be confirmed. You have not been charged. Please try again.' });
    }
    return res.status(200).json({ url: session.url });
  } catch (e) {
    if (e instanceof UserError) { return res.status(400).json({ error: e.message }); }
    console.error('checkout error:', e.message);
    return res.status(500).json({ error: 'The payment page could not start. You have not been charged. Please try again.' });
  }
}
handler.setStripe = (s) => sc.set(s);
module.exports = handler;
