/**
 * SHOPPING MALL — App
 * ------------------------------------------------------------
 * Renders the catalog grid + best-sellers rail, and wires up
 * search, category filter, and sort. Re-renders automatically
 * whenever live-sync.js delivers fresh data, with no page reload.
 */
(function () {
  const state = {
    query: "",
    category: "all",
    sort: "featured",
  };

  function getProducts() {
    return window.MALL_PRODUCTS || [];
  }

  function applyFilters(products) {
    let out = products;

    if (state.query.trim()) {
      const q = state.query.toLowerCase();
      out = out.filter(
        (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }

    if (state.category !== "all") {
      out = out.filter((p) => p.category === state.category);
    }

    switch (state.sort) {
      case "price-asc":
        out = [...out].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        out = [...out].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        out = [...out].sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break; // "featured" = catalog order
    }

    return out;
  }

  function priceTag(p) {
    const price = window.MallCart.formatPrice(p.price);
    if (!p.compareAt) return `<span class="price">${price}</span>`;
    const compare = window.MallCart.formatPrice(p.compareAt);
    const off = Math.round(100 - (p.price / p.compareAt) * 100);
    return `
      <span class="price">${price}</span>
      <span class="price-compare">${compare}</span>
      <span class="price-off">−${off}%</span>`;
  }

  function ratingTag(p) {
    if (!p.rating) return `<span class="rating rating--unrated">New listing</span>`;
    return `<span class="rating">★ ${p.rating.toFixed(1)} <span class="rating-count">(${p.reviews})</span></span>`;
  }

  function card(p) {
    const lowStock = p.stock !== null && p.stock !== undefined && p.stock <= 5;
    return `
      <article class="card" data-id="${p.id}">
        <div class="card-media">
          ${p.bestSeller ? '<span class="badge badge--best">Best Seller</span>' : ""}
          ${p.tags?.includes("new") ? '<span class="badge badge--new">New</span>' : ""}
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <button class="card-add" data-action="add" aria-label="Add ${p.title} to cart">+ Add</button>
        </div>
        <div class="card-body">
          <p class="card-category">${p.category}</p>
          <h3 class="card-title">${p.title}</h3>
          ${ratingTag(p)}
          <div class="card-price-row">${priceTag(p)}</div>
          ${lowStock ? `<p class="stock-warning">Only ${p.stock} left</p>` : ""}
        </div>
      </article>`;
  }

  function renderGrid() {
    const grid = document.getElementById("productGrid");
    const countEl = document.getElementById("resultCount");
    if (!grid) return;
    const filtered = applyFilters(getProducts());
    countEl && (countEl.textContent = `${filtered.length} item${filtered.length === 1 ? "" : "s"}`);
    grid.innerHTML = filtered.length
      ? filtered.map(card).join("")
      : `<p class="empty-state">No products match your search. Try a different term or filter.</p>`;
  }

  function renderBestSellers() {
    const rail = document.getElementById("bestSellerRail");
    if (!rail) return;
    const sellers = getProducts().filter((p) => p.bestSeller);
    rail.innerHTML = sellers.length
      ? sellers.map(card).join("")
      : `<p class="empty-state">Mark products as best sellers in your Shopify "Best Sellers" collection to populate this rail with real sales data.</p>`;
    document.getElementById("bestSellerSection")?.classList.toggle("is-empty", !sellers.length);
  }

  function renderCategoryOptions() {
    const select = document.getElementById("categoryFilter");
    if (!select) return;
    const categories = Array.from(new Set(getProducts().map((p) => p.category))).sort();
    select.innerHTML =
      `<option value="all">All categories</option>` +
      categories.map((c) => `<option value="${c}">${c}</option>`).join("");
    select.value = state.category;
  }

  function renderAll() {
    renderCategoryOptions();
    renderGrid();
    renderBestSellers();
  }

  function bindUI() {
    document.getElementById("searchInput")?.addEventListener("input", (e) => {
      state.query = e.target.value;
      renderGrid();
    });

    document.getElementById("categoryFilter")?.addEventListener("change", (e) => {
      state.category = e.target.value;
      renderGrid();
    });

    document.getElementById("sortSelect")?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderGrid();
    });

    document.body.addEventListener("click", (e) => {
      const btn = e.target.closest('[data-action="add"]');
      if (!btn) return;
      const id = btn.closest(".card")?.dataset.id;
      const product = getProducts().find((p) => p.id === id);
      if (product) window.MallCart.add(product, 1);
    });

    document.getElementById("year") &&
      (document.getElementById("year").textContent = new Date().getFullYear());
  }

  function init() {
    bindUI();
    renderAll();
  }

  window.addEventListener("mall:data-updated", renderAll);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
