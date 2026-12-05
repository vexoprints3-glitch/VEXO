'use strict';
const kv = require('./kv');
const KEY = 'vexo:settings';
/* Settings you can change in the admin area. Product weights are NOT guessed: until you fill them in, the shop uses
   your flat delivery prices and says so in the admin area. */
function defaults(env) {
  const n = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? x : d; };
  return {
    origin: { country: (env.SHIP_FROM_COUNTRY || 'ES').toUpperCase(), postcode: env.SHIP_FROM_POSTCODE || '', city: env.SHIP_FROM_CITY || 'Malaga' },
    packagingGrams: n(env.PACKAGING_GRAMS, 0),
    markupPercent: n(env.SHIPPING_MARKUP_PERCENT, 0),
    handlingCents: Math.round(n(env.SHIPPING_HANDLING_CENTS, 0)),
    flat: { ES: Math.round(n(env.SHIP_ES_CENTS, 800)), EU: Math.round(n(env.SHIP_EU_CENTS, 1500)), US: Math.round(n(env.SHIP_US_CENTS, 1900)) },
    products: {} /* id -> { grams, length, width, height } in g and cm */
  };
}
function clean(raw, env) {
  const d = defaults(env), s = raw && typeof raw === 'object' ? raw : {};
  const num = (v, max) => { const x = Number(v); return Number.isFinite(x) && x >= 0 && x <= max ? x : null; };
  const out = defaults(env);
  if (s.origin) { out.origin = { country: String(s.origin.country || d.origin.country).toUpperCase().slice(0, 2), postcode: String(s.origin.postcode || '').slice(0, 12), city: String(s.origin.city || '').slice(0, 60) }; }
  if (s.packagingGrams != null) { out.packagingGrams = num(s.packagingGrams, 5000) == null ? d.packagingGrams : num(s.packagingGrams, 5000); }
  if (s.markupPercent != null) { out.markupPercent = num(s.markupPercent, 300) == null ? d.markupPercent : num(s.markupPercent, 300); }
  if (s.handlingCents != null) { out.handlingCents = Math.round(num(s.handlingCents, 100000) == null ? d.handlingCents : num(s.handlingCents, 100000)); }
  if (s.flat) { ['ES', 'EU', 'US'].forEach((k) => { const v = num(s.flat[k], 100000); if (v != null) { out.flat[k] = Math.round(v); } }); }
  if (s.products && typeof s.products === 'object') {
    Object.keys(s.products).slice(0, 200).forEach((id) => {
      const p = s.products[id] || {}, g = num(p.grams, 30000), l = num(p.length, 200), w = num(p.width, 200), h = num(p.height, 200);
      if (g != null && g > 0) { out.products[id] = { grams: g, length: l || 0, width: w || 0, height: h || 0 }; }
    });
  }
  return out;
}
async function load(env, f) {
  if (!kv.configured(env)) { return defaults(env); }
  try { const raw = await kv.cmd(['GET', KEY], env, f); return clean(raw ? JSON.parse(raw) : null, env); } catch (e) { console.error('settings load failed:', e.message); return defaults(env); }
}
async function save(raw, env, f) {
  if (!kv.configured(env)) { throw new Error('No settings database is connected yet (Vercel KV).'); }
  const s = clean(raw, env);
  await kv.cmd(['SET', KEY, JSON.stringify(s)], env, f);
  return s;
}
module.exports = { load, save, clean, defaults };
