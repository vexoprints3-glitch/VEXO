# VEXO website: card payments with delivery by country

Files
- index.html  the shop (what customers see)
- api/checkout.js  makes the secure Stripe payment page (prices and delivery are worked out here, not in the browser)
- api/zones.js  tells the shop the delivery prices
- api/_lib/catalog.js  the list of prints and prices (keep in step with the shop)
- package.json  tells Vercel to install Stripe

Settings in Vercel (Project > Settings > Environment Variables)
- STRIPE_SECRET_KEY  your Stripe secret key (sk_test_... first, later sk_live_...)
- SHIP_ES_CENTS  delivery to Spain in cents (800 = 8 euro)
- SHIP_EU_CENTS  delivery to the rest of Europe (1500 = 15 euro)
- SHIP_US_CENTS  delivery to the USA (1900 = 19 euro)
- DISCOUNT_PERCENT  Christmas sale, 15. Set 0 when the sale ends
After changing a setting, press Redeploy in Vercel.
