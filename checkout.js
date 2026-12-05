'use strict';
const { computeItems } = require('./_lib/pricing');
const { zones } = require('./_lib/shipping');
let stripe = null;
function getStripe() { if (!stripe) { stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); } return stripe; }

/* POST { items:[{id,size?,qty?,options?}], zone:'ES'|'EU'|'US' }  ->  { url } (Stripe's secure payment page) */
async function handler(req, res) {
  if (req.method !== 'POST') { return res.status(405).json({ error: 'POST only.' }); }
  if (!process.env.STRIPE_SECRET_KEY) { return res.status(503).json({ error: 'Card payments are not switched on yet.' }); }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const discount = Math.min(90, Math.max(0, Number(process.env.DISCOUNT_PERCENT == null ? 15 : process.env.DISCOUNT_PERCENT)));
    const z = zones(process.env)[body.zone];
    if (!z) { return res.status(400).json({ error: 'Please choose where we ship to.' }); }
    const lines = computeItems(body.items, discount);
    const number = 'VX-' + Date.now().toString(36).toUpperCase() + '-' + require('crypto').randomBytes(2).toString('hex').toUpperCase();
    const origin = process.env.BASE_URL || ('https://' + req.headers.host);
    const summary = lines.map((l) => l.qty + 'x ' + l.name + (l.options ? ' [' + l.options + ']' : '')).join(' ; ');
    const meta = { orderNumber: number, zone: body.zone, items: summary.slice(0, 480) };
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lines.map((l) => ({ quantity: l.qty, price_data: { currency: 'eur', unit_amount: l.unitCents, product_data: { name: l.name, description: l.options || undefined } } })),
      shipping_address_collection: { allowed_countries: z.countries },
      shipping_options: [{ shipping_rate_data: { type: 'fixed_amount', fixed_amount: { amount: z.cents, currency: 'eur' }, display_name: 'Delivery - ' + z.label } }],
      phone_number_collection: { enabled: true },
      billing_address_collection: 'auto',
      custom_text: body.zone === 'US' ? { shipping_address: { message: 'Orders to the USA may have import fees to pay when they arrive.' } } : undefined,
      client_reference_id: number,
      metadata: meta,
      payment_intent_data: { description: 'VEXO order ' + number + ': ' + summary.slice(0, 300), metadata: meta },
      success_url: origin + '/?paid=' + number,
      cancel_url: origin + '/#cart'
    });
    return res.status(200).json({ url: session.url });
  } catch (e) {
    const known = /cart|print|Quantity|size|items|choose/i.test(e.message || '');
    console.error('checkout error:', e.message);
    return res.status(known ? 400 : 500).json({ error: known ? e.message : 'The payment page could not start. Please try again.' });
  }
}
handler.setStripe = (s) => { stripe = s; };
module.exports = handler;
