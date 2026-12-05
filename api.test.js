'use strict';
const test = require('node:test'), assert = require('node:assert');
const { buildQuote, UserError } = require('../api/_lib/quote');
const settingsLib = require('../api/_lib/settings');
const checkout = require('../api/checkout');
const orders = require('../api/admin/orders');
const sc = require('../api/_lib/stripeClient');

const env = (o) => Object.assign({ DISCOUNT_PERCENT: '15', STRIPE_SECRET_KEY: 'sk_test_x' }, o || {});
const items = [{ id: 'star-piece', options: 'Colour: Blue' }, { id: 'grabber-fidget', qty: 2 }];
const cfg = (e) => { const s = settingsLib.defaults(e); return s; };
const withProducts = (e) => { const s = cfg(e); s.products['star-piece'] = { grams: 40, length: 8, width: 8, height: 3 }; s.products['grabber-fidget'] = { grams: 30, length: 6, width: 6, height: 2 }; s.packagingGrams = 20; return s; };

test('Spain, flat price, fixed-rate VAT carved out of the total', async () => {
  const e = env(); const q = await buildQuote({ items, country: 'ES', postcode: '29001' }, e, { settings: cfg(e) });
  assert.equal(q.subtotalCents, 850 + 383 * 2); assert.equal(q.shippingCents, 800);
  assert.equal(q.totalCents, q.subtotalCents + 800);
  assert.equal(q.taxCents, q.totalCents - Math.round(q.totalCents / 1.21)); assert.equal(q.duties.status, 'none');
});
test('USA: no Spanish VAT on prices, customs left to customer', async () => {
  const e = env(); const q = await buildQuote({ items, country: 'US', postcode: '10001' }, e, { settings: cfg(e) });
  assert.equal(q.exportNet, true); assert.equal(q.taxCents, 0); assert.equal(q.duties.status, 'customer_pays_on_delivery');
  assert.equal(q.subtotalCents, Math.round(850 / 1.21) + 2 * Math.round(383 / 1.21));
});
test('Canary Islands are outside the VAT area', async () => {
  const e = env(); const q = await buildQuote({ items, country: 'ES', postcode: '35001' }, e, { settings: cfg(e) });
  assert.equal(q.vatArea, false); assert.equal(q.duties.status, 'customer_pays_on_delivery');
});
test('Sendcloud options are used, priced with VAT and markup, cheapest first', async () => {
  const e = env({ SENDCLOUD_PUBLIC_KEY: 'p', SENDCLOUD_SECRET_KEY: 's', SHIPPING_MARKUP_PERCENT: '10' });
  const s = withProducts(e); let sent;
  const f = async (url, init) => { sent = JSON.parse(init.body); assert.match(init.headers.Authorization, /^Basic /); return { ok: true, json: async () => ({ data: [
    { code: 'b:fast', name: 'Fast', carrier: { name: 'B' }, quotes: [{ lead_time: 48, price: { total: { value: '10.00', currency: 'EUR' } } }] },
    { code: 'a:std', name: 'Std', carrier: { name: 'A' }, quotes: [{ lead_time: 96, price: { total: { value: '5.00', currency: 'EUR' } } }] },
    { code: 'x:err', name: 'Bad', quote_error: { code: 'x' }, quotes: [] }] }) }; };
  const q = await buildQuote({ items, country: 'DE', postcode: '10115' }, e, { settings: s, fetch: f });
  assert.equal(q.shippingSource, 'sendcloud'); assert.deepEqual(q.options.map((o) => o.code), ['a:std', 'b:fast']);
  assert.equal(q.options[0].priceCents, Math.round(500 * 1.21 * 1.1)); assert.equal(q.options[0].days, 4);
  assert.equal(sent.parcels[0].weight.value, '0.12'); assert.equal(sent.parcels[0].dimensions.height, '7');
  const q2 = await buildQuote({ items, country: 'DE', postcode: '10115', option: 'b:fast' }, e, { settings: s, fetch: f });
  assert.equal(q2.selected.code, 'b:fast');
  await assert.rejects(() => buildQuote({ items, country: 'DE', option: 'nope' }, e, { settings: s, fetch: f }), UserError);
});
test('Sendcloud down falls back to flat price', async () => {
  const e = env({ SENDCLOUD_PUBLIC_KEY: 'p', SENDCLOUD_SECRET_KEY: 's' });
  const q = await buildQuote({ items, country: 'FR' }, e, { settings: withProducts(e), fetch: async () => ({ ok: false, status: 500 }) });
  assert.equal(q.shippingSource, 'flat'); assert.equal(q.shippingCents, 1500); assert.ok(q.notes.length);
});
test('missing product weights fall back, unknown country and bad item are rejected', async () => {
  const e = env({ SENDCLOUD_PUBLIC_KEY: 'p', SENDCLOUD_SECRET_KEY: 's' });
  const q = await buildQuote({ items, country: 'FR' }, e, { settings: cfg(e), fetch: async () => { throw new Error('should not call'); } });
  assert.equal(q.shippingSource, 'flat');
  await assert.rejects(() => buildQuote({ items, country: 'ZZ' }, e, { settings: cfg(e) }), UserError);
  await assert.rejects(() => buildQuote({ items: [{ id: 'nope' }], country: 'ES' }, e, { settings: cfg(e) }), UserError);
  await assert.rejects(() => buildQuote({ items, country: 'BR' }, e, { settings: cfg(e) }), /cannot deliver/);
});
test('Stripe Tax result is used when switched on, strict mode fails closed', async () => {
  const e = env({ STRIPE_TAX_ENABLED: 'true' }); let call;
  sc.set({ tax: { calculations: { create: async (p) => { call = p; return { tax_amount_inclusive: 123, tax_breakdown: [{ amount: 123, tax_rate_details: { display_name: 'VAT', percentage_decimal: '19' } }] }; } } } });
  const q = await buildQuote({ items, country: 'DE', postcode: '10115' }, e, { settings: cfg(e) });
  assert.equal(q.taxCents, 123); assert.equal(q.taxSource, 'stripe_tax'); assert.equal(call.line_items[0].tax_behavior, 'inclusive'); assert.equal(call.customer_details.address.country, 'DE');
  sc.set({ tax: { calculations: { create: async () => { throw new Error('boom'); } } } });
  const soft = await buildQuote({ items, country: 'DE' }, e, { settings: cfg(e) }); assert.equal(soft.taxSource, 'estimate');
  await assert.rejects(() => buildQuote({ items, country: 'DE' }, e, { settings: cfg(e), strict: true }), /tax service/);
});
function run(h, req) { return new Promise((r) => h(req, { status(c) { this.c = c; return this; }, setHeader() {}, json(o) { r([this.c, o]); } })); }
test('checkout builds the session from server prices and checks the total', async () => {
  Object.assign(process.env, { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_TAX_ENABLED: 'false', DISCOUNT_PERCENT: '15' });
  let p, opts;
  checkout.setStripe({ checkout: { sessions: { create: async (a, o) => { p = a; opts = o; return { id: 'cs_1', url: 'https://checkout.stripe.com/c/1', amount_total: 850 + 383 * 2 + 800 }; } } } });
  const body = { items, country: 'ES', postcode: '29001', price: 1, total: 1 };
  const [c, o] = await run(checkout, { method: 'POST', body, headers: { host: 'x.vercel.app' } });
  assert.equal(c, 200); assert.equal(o.url, 'https://checkout.stripe.com/c/1');
  assert.deepEqual(p.shipping_address_collection.allowed_countries, ['ES']); assert.equal(p.shipping_options[0].shipping_rate_data.fixed_amount.amount, 800);
  assert.equal(p.line_items[0].price_data.unit_amount, 850); assert.equal(p.metadata.country, 'ES'); assert.equal(p.metadata.total_cents, String(850 + 766 + 800));
  assert.match(opts.idempotencyKey, /^vexo-/); assert.equal(p.automatic_tax.enabled, false);
  const [, o2] = await run(checkout, { method: 'POST', body, headers: { host: 'x.vercel.app' } });
  assert.equal(o2.url, o.url);
  let expired = false;
  checkout.setStripe({ checkout: { sessions: { create: async () => ({ id: 'cs_2', url: 'u', amount_total: 1 }), expire: async () => { expired = true; } } } });
  const [c3] = await run(checkout, { method: 'POST', body, headers: { host: 'x' } }); assert.equal(c3, 500); assert.ok(expired);
});
test('admin endpoints need the password; orders show VAT and country', async () => {
  Object.assign(process.env, { ADMIN_PASSWORD: 'correct-horse' });
  sc.set({ checkout: { sessions: { list: async () => ({ has_more: false, data: [{ id: 'cs', payment_status: 'paid', created: 1, amount_total: 2000, total_details: { amount_tax: 347 }, customer_details: { email: 'a@b.c' }, shipping_details: { name: 'Ann', address: { country: 'DE', postal_code: '10115' } }, shipping_cost: { amount_total: 900 }, metadata: { orderNumber: 'VX-1', items: '1x Star', customs_status: 'none', subtotal_cents: '1100' } }, { id: 'u', payment_status: 'unpaid' }] }) } } });
  const [c1] = await run(orders, { method: 'GET', headers: {} }); assert.equal(c1, 401);
  const [c2] = await run(orders, { method: 'GET', headers: { 'x-admin-token': 'wrong' } }); assert.equal(c2, 401);
  const [c4, o] = await run(orders, { method: 'GET', headers: { 'x-admin-token': 'correct-horse' } });
  assert.equal(c4, 200); assert.equal(o.orders.length, 1); assert.equal(o.totals.vatCents, 347); assert.equal(o.orders[0].country, 'DE'); assert.equal(o.totals.shippingCents, 900);
});
test('settings are cleaned and saved to the store', async () => {
  const e = { KV_REST_API_URL: 'http://kv', KV_REST_API_TOKEN: 't' }; let stored;
  const f = async (u, i) => { const a = JSON.parse(i.body); if (a[0] === 'SET') { stored = a[2]; return { ok: true, json: async () => ({ result: 'OK' }) }; } return { ok: true, json: async () => ({ result: stored || null }) }; };
  const s = await settingsLib.save({ markupPercent: 5, products: { 'star-piece': { grams: 40, length: 8, width: 8, height: 3 }, bad: { grams: -4 } }, flat: { ES: 650 } }, e, f);
  assert.equal(s.markupPercent, 5); assert.equal(s.flat.ES, 650); assert.ok(s.products['star-piece']); assert.equal(s.products.bad, undefined);
  const l = await settingsLib.load(e, f); assert.equal(l.products['star-piece'].grams, 40);
  await assert.rejects(() => settingsLib.save({}, {}), /database/);
});
