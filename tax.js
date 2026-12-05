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
