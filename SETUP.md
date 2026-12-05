# VEXO: automatic VAT, delivery and customs

## What is in this folder
- index.html: the shop. The cart panel asks for country and postcode, then shows delivery choices, VAT, customs and the total.
- admin.html: your admin page (open yoursite/admin.html). Orders, VAT collected, delivery, customs, country, shipping settings, product weights and sizes.
- api/quote.js: works out prices for the cart (nothing is charged).
- api/checkout.js: rebuilds the whole price again on the server, checks it equals what Stripe will charge, then opens Stripe's payment page.
- api/admin/*: admin data (needs ADMIN_PASSWORD).
- api/_lib/*: catalogue, delivery, VAT and customs rules.
- test/api.test.js: automatic tests (run with: npm test).

## What is tested and what is not
Tested with simulated Stripe, Stripe Tax, Sendcloud and settings-database answers: price rebuilding, flat and Sendcloud delivery, VAT, customs rules, the total check, double-click protection, admin password, saving settings.
NOT tested with the real services (I cannot reach them from where I build): a real Stripe payment, Stripe Tax, Sendcloud prices, the settings database. Do the test steps in the test steps below.

## Accounts and keys
1. Stripe (you have it). Key: STRIPE_SECRET_KEY.
2. Stripe Tax: Stripe > Tax. Add your business address and the places you collect VAT (registrations). Then set STRIPE_TAX_ENABLED=true. Until then, VAT is the Spanish rate carved out of the price.
   Ask your accountant (gestor) about EU One Stop Shop (OSS): below the EU 10,000 EUR cross-border limit Spanish VAT normally applies to EU customers; above it, each customer's country VAT applies and you register for OSS. Stripe Tax follows the registrations you enter.
3. Sendcloud: a business account with carriers connected. Settings > Integrations > create an API integration: public key and secret key. Put them in SENDCLOUD_PUBLIC_KEY and SENDCLOUD_SECRET_KEY, and your postcode in SHIP_FROM_POSTCODE.
4. Settings database: Vercel > Storage > create a Redis (Upstash) store and connect it to the project. It fills KV_REST_API_URL and KV_REST_API_TOKEN for you.
5. ADMIN_PASSWORD: you choose it.
After adding or changing variables: Vercel > Deployments > Redeploy.

## Customs and import duties (important)
- Inside the EU VAT area: no duties. The Canary Islands, Ceuta and Melilla count as outside it.
- Everywhere else: the destination country sets duties and import VAT. VEXO shows clearly they are NOT in the total and the customer pays on delivery. Exact duties need a paid landed-cost service and a customs code per print, which is not built in.
- The USA now charges duties on small parcels too. UK import VAT rules need you to check with your gestor.

## Weights and sizes
Fill in each print in the admin page (Shipping settings). Until every print in a cart has a weight, flat prices are used. Nothing is guessed.

## Test steps (test mode)
1. Put in STRIPE_SECRET_KEY (sk_test_), ADMIN_PASSWORD and the settings database. Redeploy.
2. Open the shop, add a print, choose Spain and a postcode. You should see delivery, VAT and a total.
3. Pay with 4242 4242 4242 4242. Check the payment in Stripe: description has the colour, metadata has the breakdown.
4. Open /admin.html: the order should appear with VAT, delivery and country.
5. Turn on Stripe Tax and test Germany. Then add Sendcloud keys and weights and test again.
6. Only then use live keys.
