'use strict';
/* One Stripe client for all functions. The secret key only ever lives in an environment variable. */
let client = null;
module.exports = {
  get() { if (!client) { client = require('stripe')(process.env.STRIPE_SECRET_KEY); } return client; },
  set(c) { client = c; }
};
