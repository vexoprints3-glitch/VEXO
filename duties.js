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
