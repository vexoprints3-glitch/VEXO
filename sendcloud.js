'use strict';
/* Sendcloud Shipping Options API v3: POST https://panel.sendcloud.sc/api/v3/shipping-options (HTTP Basic: public key + secret key) */
function configured(env) { return !!(env.SENDCLOUD_PUBLIC_KEY && env.SENDCLOUD_SECRET_KEY); }
/* parcel: { grams, length, width, height } (cm). Returns [{ code, name, carrier, priceCents (as Sendcloud quotes it), days }] */
async function options(env, from, to, parcel, f) {
  const p = { weight: { value: String(Math.max(1, Math.round(parcel.grams)) / 1000), unit: 'kg' } };
  if (parcel.length && parcel.width && parcel.height) { p.dimensions = { length: String(parcel.length), width: String(parcel.width), height: String(parcel.height), unit: 'cm' }; }
  const body = { from_address: { country_code: from.country }, to_address: { country_code: to.country }, parcels: [p], calculate_quotes: true };
  if (from.postcode) { body.from_address.postal_code = from.postcode; }
  if (to.postcode) { body.to_address.postal_code = to.postcode; }
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
  let r;
  try {
    r = await (f || fetch)('https://panel.sendcloud.sc/api/v3/shipping-options', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(env.SENDCLOUD_PUBLIC_KEY + ':' + env.SENDCLOUD_SECRET_KEY).toString('base64') }, body: JSON.stringify(body) });
  } finally { clearTimeout(timer); }
  if (!r.ok) { throw new Error('Sendcloud answered ' + r.status); }
  const j = await r.json(), out = [];
  (j.data || []).forEach((o) => {
    const q = o.quotes && o.quotes[0];
    if (!q || o.quote_error || !q.price || !q.price.total) { return; }
    const price = Number(q.price.total.value);
    if (!Number.isFinite(price) || price <= 0 || (q.price.total.currency && q.price.total.currency !== 'EUR')) { return; }
    out.push({ code: o.code, name: o.name || (o.product && o.product.name) || o.code, carrier: (o.carrier && o.carrier.name) || '', priceCents: Math.round(price * 100), days: q.lead_time ? Math.max(1, Math.ceil(q.lead_time / 24)) : null });
  });
  return out;
}
module.exports = { configured, options };
