'use strict';
const COUNTRIES = require('./_lib/countries.json');
/* The website asks this first: is the payment server there and switched on, and which countries can it quote? */
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ready: !!process.env.STRIPE_SECRET_KEY, quote: true, countries: COUNTRIES, zones: {} });
};
