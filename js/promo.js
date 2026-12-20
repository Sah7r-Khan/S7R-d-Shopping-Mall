/**
 * SHOPPING MALL — Promo Toolkit
 * ------------------------------------------------------------
 * Generates ready-to-post captions from the live (or fallback)
 * catalog. Rebuilds its product dropdown whenever live-sync.js
 * delivers fresh data, so it never goes stale.
 */
(function () {
  let tone = "warm";

  const templates = {
    warm: (p) =>
      `There's something special about ${p.title.toLowerCase()} — made with care, built to last. ` +
      `Now ${formatPrice(p.price)}${p.compareAt ? ` (was ${formatPrice(p.compareAt)})` : ""}. ` +
      `${p.bestSeller ? "One of our most-loved pieces. " : ""}Find your favorite at the link in bio. 🧡`,
    bold: (p) =>
      `${p.title.toUpperCase()}. ${p.bestSeller ? "A BEST SELLER, FOR GOOD REASON. " : ""}` +
      `${formatPrice(p.price)} — grab yours before it's gone. Link in bio. ⚡`,
    minimal: (p) =>
      `${p.title}\n${formatPrice(p.price)}${p.compareAt ? ` · was ${formatPrice(p.compareAt)}` : ""}\nLink in bio.`,
  };

  function formatPrice(n) {
    return window.MallCart ? window.MallCart.formatPrice(n) : `PKR ${n}`;
  }

  function products() {
    return window.MALL_PRODUCTS || [];
  }

  function populateSelect() {
    const select = document.getElementById("productSelect");
    if (!select) return;
    const current = select.value;
    select.innerHTML = products()
      .map((p) => `<option value="${p.id}">${p.title}${p.bestSeller ? " ★" : ""}</option>`)
      .join("");
    if (current && products().some((p) => p.id === current)) select.value = current;
    render();
  }

  function render() {
    const select = document.getElementById("productSelect");
    const captionBox = document.getElementById("caption");
    const preview = document.getElementById("previewCard");
    if (!select || !captionBox) return;

    const product = products().find((p) => p.id === select.value);
    if (!product) {
      captionBox.value = "";
      if (preview) preview.innerHTML = "";
      return;
    }

    captionBox.value = templates[tone](product);
    if (preview) {
      preview.innerHTML = `
        <img src="${product.image}" alt="${product.title}" />
        <strong>${product.title}</strong>
        <p style="color:#6b6258; font-size:13px; margin-top:6px;">${product.category} · ${formatPrice(product.price)}</p>
      `;
    }
  }

  function bind() {
    document.getElementById("productSelect")?.addEventListener("change", render);

    document.getElementById("toneRow")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-tone]");
      if (!btn) return;
      tone = btn.dataset.tone;
      document.querySelectorAll("#toneRow button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      render();
    });

    document.getElementById("copyBtn")?.addEventListener("click", async () => {
      const box = document.getElementById("caption");
      try {
        await navigator.clipboard.writeText(box.value);
        const btn = document.getElementById("copyBtn");
        const original = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = original), 1500);
      } catch {
        box.select();
      }
    });

    populateSelect();
  }

  window.addEventListener("mall:data-updated", populateSelect);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
