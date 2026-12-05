'use strict';
const { computeItems } = require('./pricing');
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
  const discount = Math.min(90, Math.max(0, Number(env.DISCOUNT_PERCENT == null ? 15 : env.DISCOUNT_PERCENT)));
  const vatArea = inVatArea(country, postcode);
  const exportNet = !vatArea && env.EXPORT_REMOVE_VAT !== 'false';
  let lines;
  try { lines = computeItems(body.items, discount, exportNet ? vatRate : 0); } catch (e) { throw new UserError(e.message); }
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
