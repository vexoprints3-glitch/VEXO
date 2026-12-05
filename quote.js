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
