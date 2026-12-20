'use strict';
/* VEXO: all server code in one file (api/app.js). Made from the files in api/. Do not edit by hand. */
const __m = {}, __c = {}, __path = require('path');
__m["api/_lib/auth.js"] = function (module, exports, require) {
'use strict';
const crypto = require('crypto');
/* Admin pages need the ADMIN_PASSWORD from the environment, sent in the x-admin-token header. */
function ok(req, env) {
  const want = env.ADMIN_PASSWORD || '';
  if (want.length < 8) { return false; }
  const got = String(req.headers['x-admin-token'] || '');
  const a = crypto.createHash('sha256').update(got).digest(), b = crypto.createHash('sha256').update(want).digest();
  return crypto.timingSafeEqual(a, b);
}
module.exports = { ok };

};

__m["api/_lib/catalog.js"] = function (module, exports, require) {
'use strict';
/* Server-side catalogue. Prices are in euro cents BEFORE the sale discount.
   The browser only ever sends an id, a size and a quantity, never a price.
   Keep this in step with the PRODUCTS list in the website. */
const CATALOG = {
  'star-piece': { name: 'Star fidget', cents: 1000 },
  'collapsible-katana': { name: 'Collapsible katana', cents: 800 },
  'movable-skeleton-hand': { name: 'Movable skeleton hand', cents: 600 },
  'mystery-maze-box': { name: 'Mystery maze box', cents: 500, sizes: { large: { label: 'Large', cents: 500 }, small: { label: 'Small', cents: 300 } } },
  'flexible-shark-fidget': { name: 'Flexible shark fidget', cents: 500 },
  '3d-crystal-ps5-controller-stand': { name: '3D crystal PS5 controller stand', cents: 500 },
  'red-3d-printed-ps5-controller-stand': { name: 'Red 3D printed PS5 controller stand', cents: 500 },
  'articulated-dragon-fidget': { name: 'Articulated dragon fidget', cents: 300 },
  'christmas-tree-spiral-fidget': { name: 'Christmas tree spiral fidget', cents: 100 },
  'lizard-print': { name: 'Lizard fidget print', cents: 100 },
  'rainbow-benchy': { name: 'Rainbow benchy', cents: 100 },
  'rocktopus-print': { name: 'Rocktopus print', cents: 200 },
  '50-miniature-toilets': { name: '50 miniature toilets', cents: 200 },
  'phone-stand': { name: 'Phone stand', cents: 200 },
  'christmas-tree-fidget-spinner': { name: 'Christmas tree fidget spinner', cents: 99 },
  '7-worry-stones': { name: '7 worry stones', cents: 200 },
  'lego-speed-champions-wall-mount': { name: 'LEGO speed champions wall mount', cents: 99 },
  'tomato-twist-fidget': { name: 'Tomato twist fidget', cents: 450 },
  'grabber-fidget': { name: 'Grabber fidget', cents: 450 },
  'lego-speed-champions-stand-print': { name: 'LEGO speed champions stand print', cents: 400 },
  'cat-phone-stand': { name: 'Cat phone stand', cents: 300 },
  'christmas-line-art-ornament': { name: 'Christmas line art ornament', cents: 300 },
  'simple-christmas-ornament': { name: 'Simple Christmas ornament', cents: 200 },
  'tree-bauble': { name: 'Tree bauble', cents: 200 },
  'snowman-ball': { name: 'Snowman ball', cents: 200 },
  'snowflake-deer': { name: 'Snowflake Deer', cents: 200 },
  'vase-mode-bell': { name: 'Vase Mode Bell', cents: 200 },
  'five-keys-clicker': { name: 'Five keys clicker', cents: 500 },
  'single-clicker': { name: 'Single clicker', cents: 100 },
  'name-ornament': { name: 'Name ornament', cents: 400, sizes: { large: { label: 'Forest', cents: 400 }, small: { label: 'Paw', cents: 400 } } },
  /* Secret vault prints keep their full price, no sale */
  'gubby-figure': { name: 'Gubby figure', cents: 10, secret: true },
  'rock-pigeon': { name: 'Rock pigeon', cents: 400, secret: true }
};
module.exports = CATALOG;

};

__m["api/_lib/countries.json"] = function (module) { module.exports = ["AD", "AL", "AT", "AX", "BA", "BE", "BG", "BY", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FO", "FR", "GB", "GG", "GI", "GR", "HR", "HU", "IE", "IM", "IS", "IT", "JE", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT", "RO", "RS", "RU", "SE", "SI", "SJ", "SK", "SM", "UA", "VA", "AO", "BF", "BI", "BJ", "BW", "CD", "CF", "CG", "CI", "CM", "CV", "DJ", "DZ", "EG", "ER", "ET", "GA", "GH", "GM", "GN", "GQ", "GW", "IO", "KE", "KM", "LR", "LS", "LY", "MA", "MG", "ML", "MR", "MU", "MW", "MZ", "NA", "NE", "NG", "RE", "RW", "SC", "SH", "SL", "SN", "SO", "SS", "ST", "SZ", "TD", "TF", "TG", "TN", "TZ", "UG", "YT", "ZA", "ZM", "ZW", "AE", "AF", "AM", "AZ", "BD", "BH", "BN", "BT", "CN", "CY", "GE", "HK", "ID", "IL", "IN", "IQ", "JO", "JP", "KG", "KH", "KR", "KW", "KZ", "LA", "LB", "LK", "MM", "MN", "MO", "MV", "MY", "NP", "OM", "PH", "PK", "QA", "SA", "SG", "TH", "TJ", "TL", "TM", "TR", "TW", "UZ", "VN", "YE", "AU", "CK", "FJ", "GU", "KI", "NC", "NR", "NU", "NZ", "PF", "PG", "PN", "SB", "TK", "TO", "TV", "VU", "WF", "WS", "AG", "AI", "AW", "BB", "BL", "BM", "BQ", "BS", "BZ", "CR", "CW", "DM", "DO", "GD", "GL", "GP", "GT", "HN", "HT", "JM", "KN", "KY", "LC", "MF", "MQ", "MS", "NI", "PA", "PM", "PR", "SV", "SX", "TC", "TT", "VC", "VG", "CA", "MX", "US", "AR", "BO", "BR", "BV", "CL", "CO", "EC", "FK", "GF", "GS", "GY", "PE", "PY", "SR", "UY", "VE"]; };

__m["api/_lib/duties.js"] = function (module, exports, require) {
'use strict';
/* VAT area and customs. Spain's Canary Islands, Ceuta and Melilla are outside the EU VAT area. */
const EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'ES'];
function inVatArea(country, postcode) {
  if (EU.indexOf(country) < 0) { return false; }
  if (country === 'ES' && /^(35|38|51|52)/.test(String(postcode || '').trim())) { return false; }
  return true;
}
/* Customs: no duties between EU VAT-area countries. Everything else: set by the destination, paid on delivery.
   VEXO does not calculate those charges (it would need a paid landed-cost service and a customs code for each print). */
function customs(country, postcode) {
  if (inVatArea(country, postcode)) { return { status: 'none', amountCents: 0, message: 'No customs duties: this delivery stays inside the EU.' }; }
  return { status: 'customer_pays_on_delivery', amountCents: 0, message: 'Customs duties and import VAT, if any, are set by the destination country. They are NOT included in your total and are paid by you to the carrier or customs when the parcel arrives.' };
}
module.exports = { inVatArea, customs, EU };

};

__m["api/_lib/kv.js"] = function (module, exports, require) {
'use strict';
/* Tiny Redis-over-HTTP client for Vercel KV / Upstash. Used only to keep the settings you edit in the admin area. */
function configured(env) { return !!((env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL) && (env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN)); }
async function cmd(args, env, f) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  const r = await (f || fetch)(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) { throw new Error('Settings store error ' + r.status); }
  return (await r.json()).result;
}
module.exports = { configured, cmd };

};

__m["api/_lib/pricing.js"] = function (module, exports, require) {
'use strict';
const CATALOG = require('./catalog');
/* Prices come from the catalogue on the server, never from the browser. Prices include VAT. */
/* The 15% sale runs to the end of 26 Dec 2026 (Madrid time). Afterwards every price ends in .99 (rounded down). Prices under 1 euro stay as they are. */
const SALE_END = Date.parse('2026-12-26T22:59:59Z');
function saleOver(env, now) { const end = env && env.SALE_END ? Date.parse(env.SALE_END) : SALE_END; return (now == null ? Date.now() : now) > end; }
function price99(base) { return base < 100 ? base : Math.floor(base / 100) * 100 - 1; }
function unitCents(p, size, discount, over) {
  const base = size ? size.cents : p.cents;
  if (p.secret) { return base; }
  if (over) { return price99(base); }
  return p.nosale ? base : Math.round(price99(base) * (100 - discount) / 100 + 1e-9); /* discount % off the regular (.99) price */
}
function computeItems(items, discount, removeVatRate, over) {
  if (!Array.isArray(items) || items.length === 0) { throw new Error('Your cart is empty.'); }
  if (items.length > 30) { throw new Error('Too many different items.'); }
  return items.map((raw) => {
    const p = CATALOG[raw && raw.id];
    if (!p) { throw new Error('Unknown print.'); }
    const qty = raw.qty == null ? 1 : Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) { throw new Error('Quantity must be 1 to 20.'); }
    let size = null, name = p.name;
    if (p.sizes) { size = p.sizes[raw.size || 'large']; if (!size) { throw new Error('Unknown size.'); } name += ' (' + size.label + ')'; }
    const options = (typeof raw.options === 'string' ? raw.options : '').replace(/[^\p{L}\p{N} ,.:()'\n|-]/gu, '').replace(/\n/g, ' | ').slice(0, 400);
    let unit = unitCents(p, size, discount, over);
    if (removeVatRate > 0) { unit = Math.round(unit / (1 + removeVatRate / 100)); } /* export outside the EU VAT area: Spanish VAT does not apply */
    return { id: raw.id, name, options, qty, unitCents: unit };
  });
}
module.exports = { computeItems, unitCents, saleOver, price99 };

};

__m["api/_lib/quote.js"] = function (module, exports, require) {
'use strict';
const { computeItems, saleOver } = require('./pricing');
const { zones } = require('./shipping');
const { inVatArea, customs } = require('./duties');
const COUNTRIES = require('./countries.json');
const settingsLib = require('./settings');
const sendcloud = require('./sendcloud');
const taxLib = require('./tax');

class UserError extends Error {}

function parcelFor(lines, settings) {
  let grams = settings.packagingGrams, length = 0, width = 0, height = 0, dims = true;
  for (const l of lines) {
    const p = settings.products[l.id];
    if (!p) { return null; }
    grams += p.grams * l.qty;
    if (p.length && p.width && p.height) { length = Math.max(length, p.length); width = Math.max(width, p.width); height += p.height * l.qty; } else { dims = false; }
  }
  return dims ? { grams, length, width, height } : { grams, length: 0, width: 0, height: 0 };
}

/* Everything a customer is charged is worked out here from the catalogue and the address. Nothing comes from the browser except ids, quantities, address and the chosen delivery option. */
async function buildQuote(body, env, opts) {
  opts = opts || {};
  const country = String(body.country || '').toUpperCase().trim();
  const postcode = String(body.postcode || '').replace(/[^A-Za-z0-9 -]/g, '').trim().slice(0, 12);
  if (COUNTRIES.indexOf(country) < 0) { throw new UserError('Please choose a country we can deliver to.'); }
  const vatRate = Number(env.VAT_RATE) > 0 ? Number(env.VAT_RATE) : 21;
  const discount = Math.min(90, Math.max(0, Number(env.DISCOUNT_PERCENT == null ? 14.9 : env.DISCOUNT_PERCENT)));
  const vatArea = inVatArea(country, postcode);
  const exportNet = !vatArea && env.EXPORT_REMOVE_VAT !== 'false';
  let lines;
  try { lines = computeItems(body.items, discount, exportNet ? vatRate : 0, saleOver(env)); } catch (e) { throw new UserError(e.message); }
  const subtotalCents = lines.reduce((t, l) => t + l.unitCents * l.qty, 0);
  const settings = opts.settings || await settingsLib.load(env, opts.fetch);
  const notes = [];

  /* Delivery options */
  let options = [], source = 'flat';
  const parcel = parcelFor(lines, settings);
  if (sendcloud.configured(env) && parcel) {
    try {
      const raw = await sendcloud.options(env, settings.origin, { country, postcode }, parcel, opts.fetch);
      const incl = String(env.SENDCLOUD_PRICES_INCLUDE_VAT) === 'true';
      options = raw.map((o) => {
        let c = o.priceCents;
        if (!incl && vatArea) { c = c * (1 + vatRate / 100); }
        c = Math.round(c * (1 + settings.markupPercent / 100) + settings.handlingCents);
        return { code: o.code, name: o.name, carrier: o.carrier, priceCents: c, days: o.days };
      }).filter((o) => o.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents).slice(0, 8);
      if (options.length) { source = 'sendcloud'; } else { notes.push('Sendcloud returned no delivery options; flat price used.'); }
    } catch (e) { console.error('sendcloud failed:', e.message); notes.push('Live delivery prices are unavailable; flat price used.'); }
  } else if (sendcloud.configured(env)) { notes.push('Product weights are not set yet; flat price used.'); }
  if (!options.length) {
    const z = zones(env);
    const cents = country === 'ES' ? settings.flat.ES : (z.EU.countries.indexOf(country) >= 0 ? settings.flat.EU : (country === 'US' ? settings.flat.US : null));
    if (cents == null) { throw new UserError('Sorry, we cannot deliver to that country yet. Please email us.'); }
    options = [{ code: 'flat', name: 'Standard delivery', carrier: '', priceCents: cents, days: null }];
  }
  let selected = options[0];
  if (body.option) { selected = options.find((o) => o.code === body.option); if (!selected) { throw new UserError('That delivery option is no longer available. Please choose again.'); } }
  const shippingCents = selected.priceCents;

  /* VAT */
  let tax;
  if (String(env.STRIPE_TAX_ENABLED) === 'true') {
    try { tax = await taxLib.calculate(lines, shippingCents, country, postcode); }
    catch (e) {
      console.error('stripe tax failed:', e.message);
      if (opts.strict) { throw new Error('The tax service is not available right now. Please try again in a moment.'); }
      const g = subtotalCents + shippingCents; tax = { taxCents: vatArea ? g - Math.round(g / (1 + vatRate / 100)) : 0, source: 'estimate', breakdown: [] };
      notes.push('VAT is an estimate until payment.');
    }
  } else {
    const g = subtotalCents + shippingCents;
    tax = { taxCents: vatArea ? g - Math.round(g / (1 + vatRate / 100)) : 0, source: 'fixed_rate', breakdown: vatArea ? [{ jurisdiction: 'VAT ' + vatRate + '%', cents: g - Math.round(g / (1 + vatRate / 100)) }] : [] };
  }
  return {
    country, postcode, vatArea, exportNet, lines, subtotalCents, options, selected, shippingCents, shippingSource: source,
    taxCents: tax.taxCents, taxSource: tax.source, taxBreakdown: tax.breakdown,
    duties: customs(country, postcode), totalCents: subtotalCents + shippingCents, notes, parcel
  };
}
function publicQuote(q) {
  return {
    country: q.country, postcode: q.postcode, vatArea: q.vatArea, subtotalCents: q.subtotalCents, shippingCents: q.shippingCents,
    options: q.options.map((o) => ({ code: o.code, name: o.name, carrier: o.carrier, priceCents: o.priceCents, days: o.days })), selected: q.selected.code,
    taxCents: q.taxCents, taxSource: q.taxSource, taxBreakdown: q.taxBreakdown, duties: q.duties, totalCents: q.totalCents, notes: q.notes,
    exportNoVat: q.exportNet
  };
}
module.exports = { buildQuote, publicQuote, UserError };

};

__m["api/_lib/sendcloud.js"] = function (module, exports, require) {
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

};

__m["api/_lib/settings.js"] = function (module, exports, require) {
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

};

__m["api/_lib/shipping.js"] = function (module, exports, require) {
'use strict';
/* Delivery price per zone, in euro cents. Change the prices in Vercel > Settings > Environment Variables
   (SHIP_ES_CENTS, SHIP_EU_CENTS, SHIP_US_CENTS) without touching any code. 800 = 8.00 EUR */
/* Western Europe and the UK (Spain has its own zone). Add or remove two-letter country codes here. */
const EU = ['PT', 'FR', 'DE', 'IT', 'NL', 'BE', 'LU', 'AT', 'CH', 'LI', 'MC', 'AD', 'SM', 'VA', 'MT', 'IE', 'GB', 'IS', 'NO', 'SE', 'DK', 'FI'];
function zones(env) {
  const n = (v, d) => { const x = Math.round(Number(v)); return Number.isFinite(x) && x >= 0 ? x : d; };
  return {
    ES: { label: 'Spain', cents: n(env.SHIP_ES_CENTS, 800), countries: ['ES'] },
    EU: { label: 'Western Europe & UK', cents: n(env.SHIP_EU_CENTS, 1500), countries: EU },
    US: { label: 'USA', cents: n(env.SHIP_US_CENTS, 1900), countries: ['US'] }
  };
}
module.exports = { zones };

};

__m["api/_lib/stripeClient.js"] = function (module, exports, require) {
'use strict';
/* One Stripe client for all functions. The secret key only ever lives in an environment variable. */
let client = null;
module.exports = {
  get() { if (!client) { client = require('stripe')(process.env.STRIPE_SECRET_KEY); } return client; },
  set(c) { client = c; }
};

};

__m["api/_lib/tax.js"] = function (module, exports, require) {
'use strict';
const sc = require('./stripeClient');
/* Stripe Tax: asks Stripe what VAT applies to this basket for this address (a calculation only, nothing is charged).
   Needs Stripe Tax switched on and your registrations added in Stripe. Everything here is VAT-inclusive. */
async function calculate(lines, shippingCents, country, postcode) {
  const params = {
    currency: 'eur',
    line_items: lines.map((l, i) => ({ amount: l.unitCents * l.qty, quantity: 1, reference: 'L' + i, tax_behavior: 'inclusive', tax_code: 'txcd_99999999' })),
    customer_details: { address: { country, postal_code: postcode || undefined }, address_source: 'shipping' }
  };
  if (shippingCents > 0) { params.shipping_cost = { amount: shippingCents, tax_behavior: 'inclusive', tax_code: 'txcd_92010001' }; }
  const c = await sc.get().tax.calculations.create(params);
  return { taxCents: c.tax_amount_inclusive || 0, source: 'stripe_tax', breakdown: (c.tax_breakdown || []).map((b) => ({ jurisdiction: (b.tax_rate_details && (b.tax_rate_details.display_name + ' ' + b.tax_rate_details.percentage_decimal + '%')) || 'VAT', cents: b.amount })) };
}
module.exports = { calculate };

};

__m["api/admin/orders.js"] = function (module, exports, require) {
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

};

__m["api/admin/settings.js"] = function (module, exports, require) {
'use strict';
const auth = require('../_lib/auth');
const settings = require('../_lib/settings');
const kv = require('../_lib/kv');
const CATALOG = require('../_lib/catalog');
const sendcloud = require('../_lib/sendcloud');
/* GET = read settings, POST = save settings (admin only). */
module.exports = async (req, res) => {
  const env = process.env;
  if (!auth.ok(req, env)) { return res.status(401).json({ error: 'Wrong or missing admin password.' }); }
  try {
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const saved = await settings.save(body, env);
      return res.status(200).json({ settings: saved, saved: true });
    }
    const s = await settings.load(env);
    const products = Object.keys(CATALOG).map((id) => ({ id, name: CATALOG[id].name }));
    return res.status(200).json({ settings: s, products, status: { settingsDatabase: kv.configured(env), sendcloud: sendcloud.configured(env), stripeTax: String(env.STRIPE_TAX_ENABLED) === 'true', stripe: !!env.STRIPE_SECRET_KEY } });
  } catch (e) { return res.status(/database/i.test(e.message) ? 503 : 500).json({ error: e.message }); }
};

};

__m["api/checkout.js"] = function (module, exports, require) {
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
    const fp = crypto.createHash('sha256').update(JSON.stringify([q.lines.map((l) => [l.id, l.name, l.qty, l.options]), q.country, q.postcode, q.selected.code, String(body.name || '').trim().slice(0, 100), Math.floor(Date.now() / 60000)])).digest('hex');
    const number = 'VX-' + fp.slice(0, 10).toUpperCase();
    const origin = env.BASE_URL || ('https://' + req.headers.host);
    const summary = q.lines.map((l) => l.qty + 'x ' + l.name + (l.options ? ' [' + l.options + ']' : '')).join(' ; ');
    const meta = {
      orderNumber: number, customer_name: String(body.name || '').trim().slice(0, 100), items: summary.slice(0, 480), country: q.country, postcode: q.postcode,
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
      payment_intent_data: { description: 'Pixo order ' + number + ': ' + summary.slice(0, 300), metadata: meta },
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
    return res.status(500).json({ error: 'The payment page could not start. You have not been charged. Please try again. (Reason: ' + String(e && e.message || 'unknown').replace(/sk_[A-Za-z0-9_*]+/g, '***').slice(0, 160) + ')' });
  }
}
handler.setStripe = (s) => sc.set(s);
module.exports = handler;

};

__m["api/quote.js"] = function (module, exports, require) {
'use strict';
const { buildQuote, publicQuote, UserError } = require('./_lib/quote');
/* POST { items, country, postcode, option? } -> prices, delivery options, VAT, customs note and total. Nothing is charged here. */
module.exports = async (req, res) => {
  if (req.method !== 'POST') { return res.status(405).json({ error: 'POST only.' }); }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const q = await buildQuote(body, process.env, {});
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(publicQuote(q));
  } catch (e) {
    if (e instanceof UserError) { return res.status(400).json({ error: e.message }); }
    console.error('quote error:', e.message);
    return res.status(500).json({ error: 'Could not work out your prices. Please try again.' });
  }
};

};

__m["api/zones.js"] = function (module, exports, require) {
'use strict';
const COUNTRIES = require('./_lib/countries.json');
/* The website asks this first: is the payment server there and switched on, and which countries can it quote? */
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ready: !!process.env.STRIPE_SECRET_KEY, quote: true, countries: COUNTRIES, zones: {} });
};

};

function __load(id) {
  if (__c[id]) { return __c[id].exports; }
  const mod = { exports: {} }; __c[id] = mod;
  __m[id](mod, mod.exports, function (p) {
    if (p.charAt(0) !== '.') { return require(p); }
    let t = __path.posix.join(__path.posix.dirname(id), p);
    if (!__m[t]) { t = t + '.js'; }
    if (!__m[t]) { throw new Error('missing module ' + p); }
    return __load(t);
  });
  return mod.exports;
}
const routes = { zones: 'api/zones.js', quote: 'api/quote.js', checkout: 'api/checkout.js', 'admin/orders': 'api/admin/orders.js', 'admin/settings': 'api/admin/settings.js' };
module.exports = function (req, res) {
  let r = req.query && req.query.route; if (Array.isArray(r)) { r = r.join('/'); }
  if (!r) { r = String(req.url || '').split('?')[0].replace(/^\/api\//, '').replace(/\/$/, ''); }
  const id = routes[r];
  if (!id) { return res.status(404).json({ error: 'Not found.' }); }
  return __load(id)(req, res);
};
module.exports.__load = __load;
