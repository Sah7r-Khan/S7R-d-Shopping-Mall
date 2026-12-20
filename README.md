# S7R-d-Shopping-Mall

Modular, no-build Shopify storefront by **S7R-d [Built Different]**: live catalog sync, sales-ranked best sellers, a cart drawer and a secure checkout handoff. Open `index.html` directly, or upload the folder to any static host.

## What's in here

```
index.html               Storefront (hero, best sellers, catalog, cart)
promo-toolkit.html       Caption generator for social posts, uses the catalog
css/style.css            Responsive styles
js/config.js             Set your store domain here
js/products.js           Sample catalog shown until live data loads
js/live-sync.js          Pulls products, prices and stock from Shopify
js/cart.js               Cart drawer and Shopify checkout handoff
js/app.js                Search, filter, sort and rendering
js/promo.js              Promo toolkit logic
assets/logo-option-*.svg Three logo concepts
```

## Going live

1. Open `js/config.js` and set `STORE_DOMAIN: "your-store.myshopify.com"`.
2. On load, the site reads your store's public `/products.json` endpoint and replaces the sample catalog with your real products, prices and stock. It re-syncs every 5 minutes while a tab is open, and the top bar has a manual refresh.

With `STORE_DOMAIN` left empty the site runs on the bundled sample catalog. The sample products are placeholders: they carry no ratings or review counts, and their prices and stock are not real.

## Best sellers

The Best Sellers rail is not invented. It reads the Shopify collection with the handle `best-sellers` (set in `config.js`), which you sort by "Best selling" in the Shopify admin so it follows real order data. If that collection does not exist yet, the rail stays empty instead of showing made-up numbers.

## Checkout

`cart.js` builds a Shopify cart permalink (`/cart/{variantId}:{qty},...`) and redirects there, so customers pay on Shopify's own checkout. No payment details touch this code.

## Features

- Live Shopify catalog sync with a sample-catalog fallback
- Sales-ranked best sellers from a real Shopify collection
- Search, category filter and price sorting
- Cart drawer with quantity controls, kept across page reloads
- Checkout handoff through a Shopify cart permalink
- Promo caption generator that follows the live catalog
- Responsive layout

## Logos

Three concepts live in `assets/`. To switch, change the `src` of the logo `<img>` tags in `index.html` and `promo-toolkit.html`.
