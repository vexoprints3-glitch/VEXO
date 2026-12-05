'use strict';
/* Delivery price per zone, in euro cents. Change the prices in Vercel > Settings > Environment Variables
   (SHIP_ES_CENTS, SHIP_EU_CENTS, SHIP_US_CENTS) without touching any code. 800 = 8.00 EUR */
/* Western Europe and the UK (Spain has its own zone). Add or remove two-letter country codes here. */
const EU = ['PT', 'FR', 'DE', 'IT', 'NL', 'BE', 'LU', 'AT', 'CH', 'LI', 'MC', 'AD', 'SM', 'VA', 'MT', 'IE', 'GB', 'IS', 'NO', 'SE', 'DK', 'FI'];
function zones(env) {
  const n = (v, d) => { const x = Math.round(Number(v)); return Number.isFinite(x) && x >= 0 ? x : d; };
  return {
    ES: { label: 'Spain', cents: n(env.SHIP_ES_CENTS, 800), countries: ['ES'] },
    EU: { label: 'Western Europe & UK', cents: n(env.SHIP_EU_CENTS, 1500), countries: EU },
    US: { label: 'USA', cents: n(env.SHIP_US_CENTS, 1900), countries: ['US'] }
  };
}
module.exports = { zones };
