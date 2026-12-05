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
