/**
 * SHOPPING MALL — Store Configuration
 * ------------------------------------------------------------
 * Fill in your real Shopify store domain below and the entire
 * site will sync live (products, prices, stock, real best sellers).
 *
 * Example: "your-store.myshopify.com"
 * Leave blank ("") to run on the bundled sample catalog only.
 */
window.MALL_CONFIG = {
  STORE_DOMAIN: "", // e.g. "shopping-mall-demo.myshopify.com"

  // How often (ms) to re-sync live data while the tab stays open.
  SYNC_INTERVAL_MS: 5 * 60 * 1000, // 5 minutes

  // Shopify collection handle that YOU curate/sort in the Shopify
  // admin as "Best selling". This is the only honest source of
  // "best sellers" — it reflects real order data from your store,
  // never invented numbers or fabricated regional claims.
  BEST_SELLERS_COLLECTION_HANDLE: "best-sellers",

  CURRENCY: "PKR",
  CURRENCY_LOCALE: "en-PK",
};
