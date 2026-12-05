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
