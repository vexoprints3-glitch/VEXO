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
