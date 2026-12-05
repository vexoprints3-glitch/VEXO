'use strict';
const auth = require('../_lib/auth');
const sc = require('../_lib/stripeClient');
/* GET (admin only): paid orders with VAT, delivery and customs breakdown, read from Stripe (the order record lives there). */
module.exports = async (req, res) => {
  if (!auth.ok(req, process.env)) { return res.status(401).json({ error: 'Wrong or missing admin password.' }); }
  try {
    const list = await sc.get().checkout.sessions.list({ limit: 100 });
    const orders = (list.data || []).filter((s) => s.payment_status === 'paid').map((s) => {
      const m = s.metadata || {}, c = (s.customer_details || {}), ship = (s.shipping_details && s.shipping_details.address) || {};
      return {
        id: s.id, order: m.orderNumber || s.client_reference_id, created: s.created, email: c.email || '', name: (s.shipping_details && s.shipping_details.name) || c.name || '',
        country: ship.country || m.country || '', postcode: ship.postal_code || m.postcode || '', items: m.items || '',
        subtotalCents: Number(m.subtotal_cents) || 0, shippingCents: s.shipping_cost ? s.shipping_cost.amount_total : (Number(m.shipping_cents) || 0), shippingName: m.shipping_name || '', shippingSource: m.shipping_source || '',
        vatCents: s.total_details && typeof s.total_details.amount_tax === 'number' ? s.total_details.amount_tax : (Number(m.vat_cents) || 0), vatBreakdown: m.vat_breakdown || '',
        customsStatus: m.customs_status || '', customsCents: Number(m.customs_cents) || 0, totalCents: s.amount_total
      };
    });
    const sum = (k) => orders.reduce((t, o) => t + (o[k] || 0), 0);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ orders, totals: { count: orders.length, totalCents: sum('totalCents'), vatCents: sum('vatCents'), shippingCents: sum('shippingCents'), customsCents: sum('customsCents') }, note: list.has_more ? 'Showing the latest 100 orders.' : '' });
  } catch (e) { console.error('admin orders:', e.message); return res.status(500).json({ error: 'Could not load orders from Stripe.' }); }
};
