'use strict';
const CATALOG = require('./catalog');
/* Prices come from the catalogue on the server, never from the browser. Prices include VAT. */
function unitCents(p, size, discount) {
  const base = size ? size.cents : p.cents;
  return (p.secret || p.nosale) ? base : Math.round(base * (100 - discount) / 100);
}
function computeItems(items, discount, removeVatRate) {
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
    let unit = unitCents(p, size, discount);
    if (removeVatRate > 0) { unit = Math.round(unit / (1 + removeVatRate / 100)); } /* export outside the EU VAT area: Spanish VAT does not apply */
    return { id: raw.id, name, options, qty, unitCents: unit };
  });
}
module.exports = { computeItems, unitCents };
