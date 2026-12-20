/**
 * SHOPPING MALL — Live Sync
 * ------------------------------------------------------------
 * Pulls live data straight from the Shopify storefront's public,
 * keyless JSON endpoints (CORS-open by design, the same mechanism
 * Shopify's own Buy Buttons and headless storefronts use):
 *
 *   /products.json                          → full live catalog
 *   /collections/<handle>/products.json     → a curated collection
 *
 * Honesty note: the "Best Sellers" rail is ONLY ever populated from
 * the merchant's real "best-sellers" collection (sorted by actual
 * sales in the Shopify admin). This module never invents popularity
 * numbers, sold-counts, or country-specific "trending" claims — if
 * a real collection isn't configured, the rail simply doesn't claim
 * anything beyond the manually-curated fallback flag.
 *
 * Fires `mall:data-updated` on window with { products, bestSellers }
 * whenever new data is available, so app.js can re-render live.
 */
(function () {
  const cfg = window.MALL_CONFIG || {};
  const DOMAIN = (cfg.STORE_DOMAIN || "").trim().replace(/\/$/, "");

  function setSyncStatus(state, detail) {
    const el = document.getElementById("syncStatus");
    if (!el) return;
    el.dataset.state = state; // "live" | "offline" | "syncing"
    el.textContent = detail;
  }

  function normalize(shopifyProduct) {
    const variant = (shopifyProduct.variants && shopifyProduct.variants[0]) || {};
    const image =
      (shopifyProduct.images && shopifyProduct.images[0] && shopifyProduct.images[0].src) ||
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80";
    return {
      id: "shopify-" + shopifyProduct.id,
      title: shopifyProduct.title,
      category: shopifyProduct.product_type || "General",
      price: Math.round(parseFloat(variant.price || "0")),
      compareAt: variant.compare_at_price ? Math.round(parseFloat(variant.compare_at_price)) : null,
      rating: null, // not exposed by storefront JSON — never fabricate this
      reviews: null,
      stock: variant.inventory_quantity ?? null,
      bestSeller: false, // set true only for items present in the real collection
      image,
      tags: (shopifyProduct.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
      handle: shopifyProduct.handle,
      variantId: variant.id || null,
      live: true,
    };
  }

  async function fetchJson(path) {
    const res = await fetch(`https://${DOMAIN}${path}`, { credentials: "omit" });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json();
  }

  async function syncOnce() {
    if (!DOMAIN) {
      setSyncStatus("offline", "Sample catalog · connect a store in config.js for live sync");
      return;
    }

    setSyncStatus("syncing", "Syncing live catalog…");

    try {
      const [catalog, bestSellersRaw] = await Promise.all([
        fetchJson("/products.json?limit=250"),
        fetchJson(
          `/collections/${cfg.BEST_SELLERS_COLLECTION_HANDLE || "best-sellers"}/products.json?limit=20`
        ).catch(() => null), // collection may not exist yet — that's fine, not an error
      ]);

      const products = (catalog.products || []).map(normalize);
      const bestSellerIds = new Set(
        ((bestSellersRaw && bestSellersRaw.products) || []).map((p) => "shopify-" + p.id)
      );
      products.forEach((p) => {
        if (bestSellerIds.has(p.id)) p.bestSeller = true;
      });

      window.MALL_PRODUCTS = products.length ? products : window.MALL_PRODUCTS;

      const stamp = new Date().toLocaleTimeString(cfg.CURRENCY_LOCALE || "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      setSyncStatus("live", `Live · synced ${stamp}`);

      window.dispatchEvent(
        new CustomEvent("mall:data-updated", {
          detail: {
            products: window.MALL_PRODUCTS,
            hasBestSellersCollection: !!bestSellersRaw,
          },
        })
      );
    } catch (err) {
      console.warn("[SHOPPING MALL live-sync] falling back to last-known catalog:", err.message);
      setSyncStatus("offline", "Live sync unavailable · showing last-known catalog");
    }
  }

  function init() {
    syncOnce();
    if (DOMAIN && cfg.SYNC_INTERVAL_MS) {
      setInterval(syncOnce, cfg.SYNC_INTERVAL_MS);
    }
    const refreshBtn = document.getElementById("refreshSync");
    if (refreshBtn) refreshBtn.addEventListener("click", syncOnce);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
