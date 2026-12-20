/**
 * SHOPPING MALL — Cart
 * ------------------------------------------------------------
 * Lightweight client-side cart. When connected to a real Shopify
 * store (config.js STORE_DOMAIN set), "Checkout" hands off to
 * Shopify's real cart permalink (/cart/{variantId}:{qty},...),
 * which lands the shopper on Shopify's actual secure checkout —
 * no payment handling happens on this site, by design.
 */
window.MallCart = (function () {
  const STORAGE_KEY = "mall_cart_v1";
  let items = load();

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    render();
    window.dispatchEvent(new CustomEvent("mall:cart-updated", { detail: { items } }));
  }

  function add(product, qty = 1) {
    const existing = items.find((i) => i.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        variantId: product.variantId || null,
        qty,
      });
    }
    persist();
    openDrawer();
  }

  function setQty(id, qty) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    item.qty = Math.max(1, qty);
    persist();
  }

  function remove(id) {
    items = items.filter((i) => i.id !== id);
    persist();
  }

  function clear() {
    items = [];
    persist();
  }

  function total() {
    return items.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function count() {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function formatPrice(n) {
    const cfg = window.MALL_CONFIG || {};
    try {
      return new Intl.NumberFormat(cfg.CURRENCY_LOCALE || "en-US", {
        style: "currency",
        currency: cfg.CURRENCY || "USD",
        maximumFractionDigits: 0,
      }).format(n);
    } catch {
      return `${cfg.CURRENCY || ""} ${n}`;
    }
  }

  function render() {
    const list = document.getElementById("cartItems");
    const totalEl = document.getElementById("cartTotal");
    const countEl = document.getElementById("cartCount");
    const emptyEl = document.getElementById("cartEmpty");
    if (!list) return;

    countEl && (countEl.textContent = count());
    totalEl && (totalEl.textContent = formatPrice(total()));
    if (emptyEl) emptyEl.style.display = items.length ? "none" : "block";

    list.innerHTML = items
      .map(
        (i) => `
        <li class="cart-item" data-id="${i.id}">
          <img src="${i.image}" alt="" class="cart-item-img" loading="lazy" />
          <div class="cart-item-info">
            <p class="cart-item-title">${i.title}</p>
            <p class="cart-item-price">${formatPrice(i.price)}</p>
            <div class="qty-stepper">
              <button class="qty-btn" data-action="dec" aria-label="Decrease quantity">−</button>
              <span>${i.qty}</span>
              <button class="qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="cart-item-remove" data-action="remove" aria-label="Remove item">✕</button>
        </li>`
      )
      .join("");
  }

  function openDrawer() {
    document.getElementById("cartDrawer")?.classList.add("open");
    document.getElementById("cartOverlay")?.classList.add("open");
  }

  function closeDrawer() {
    document.getElementById("cartDrawer")?.classList.remove("open");
    document.getElementById("cartOverlay")?.classList.remove("open");
  }

  function checkout() {
    const cfg = window.MALL_CONFIG || {};
    const domain = (cfg.STORE_DOMAIN || "").trim();
    const hasVariantIds = items.length && items.every((i) => i.variantId);

    if (domain && hasVariantIds) {
      const path = items.map((i) => `${i.variantId}:${i.qty}`).join(",");
      window.location.href = `https://${domain}/cart/${path}`;
      return;
    }
    // Sample-catalog mode — no real store connected yet.
    alert(
      "This is running on the sample catalog. Connect a real Shopify store in js/config.js to enable real checkout."
    );
  }

  function bindUI() {
    document.getElementById("cartToggle")?.addEventListener("click", openDrawer);
    document.getElementById("cartClose")?.addEventListener("click", closeDrawer);
    document.getElementById("cartOverlay")?.addEventListener("click", closeDrawer);
    document.getElementById("checkoutBtn")?.addEventListener("click", checkout);

    document.getElementById("cartItems")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const li = e.target.closest(".cart-item");
      const id = li?.dataset.id;
      const item = items.find((i) => i.id === id);
      if (!item) return;

      if (btn.dataset.action === "inc") setQty(id, item.qty + 1);
      if (btn.dataset.action === "dec") setQty(id, item.qty - 1);
      if (btn.dataset.action === "remove") remove(id);
    });

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindUI);
  } else {
    bindUI();
  }

  return { add, remove, setQty, clear, total, count, openDrawer, closeDrawer, formatPrice };
})();
