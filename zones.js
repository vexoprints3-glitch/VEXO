'use strict';
const { zones } = require('./_lib/shipping');
/* The website asks this for the delivery prices, so the page and the payment always agree */
module.exports = (req, res) => {
  const z = zones(process.env), out = {};
  Object.keys(z).forEach((k) => { out[k] = { label: z[k].label, cents: z[k].cents }; });
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ zones: out, ready: !!process.env.STRIPE_SECRET_KEY });
};
