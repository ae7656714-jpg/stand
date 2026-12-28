/* ==========================================================================
   كروت المتاجر والمنتجات والمناطق
   ========================================================================== */
import { esc, money, cart, toast, icons } from "./util.js";
import { disc } from "./db.js";

export function productCard(p) {
  const off = disc(p);
  const out = p.is_active === false || p.stock === 0;
  const sizes = (p.sizes || []).slice(0, 4);
  return `
  <article class="product-card">
    <a class="product-media" href="product.html?id=${encodeURIComponent(p.id)}">
      <img src="${esc(p.image_url || "assets/img/products/p01.webp")}" alt="${esc(p.title)}" loading="lazy">
      ${off ? `<span class="product-tag">${off}% OFF</span>` : ""}
      ${out ? `<span class="product-tag out">نفد</span>` : ""}
      <button class="quick-add" data-quick="${esc(p.id)}" type="button">${icons.cart} أضف للسلة</button>
    </a>
    <div class="product-info">
      ${p.store_name_en ? `<span class="store">${esc(p.store_name_en)}</span>` : (p.store_name ? `<span class="store">${esc(p.store_name)}</span>` : "")}
      <a class="name" href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a>
      <div class="price-line">
        <span class="price">${money(p.price)}</span>
        ${off ? `<span class="price-old">${money(p.compare_at_price)}</span>` : ""}
      </div>
      ${sizes.length ? `<div class="sizes-inline">${sizes.map((s) => `<span class="size-dot">${esc(s)}</span>`).join("")}</div>` : ""}
    </div>
  </article>`;
}

export function storeCard(s) {
  return `
  <a class="store-card" href="store.html?slug=${encodeURIComponent(s.slug)}">
    <div class="store-cover">
      <img src="${esc(s.cover_url || "assets/img/products/p01.webp")}" alt="${esc(s.name)}" loading="lazy">
      ${s.product_count != null ? `<span class="store-badge">${s.product_count} منتج</span>` : ""}
    </div>
    <div class="store-meta">
      <h3>${esc(s.name)}</h3>
      <span class="city">${icons.pin}<span>${esc([s.area, s.city].filter(Boolean).join(" · "))}</span></span>
    </div>
  </a>`;
}

export function areaCard(a) {
  const soon = a.status === "coming_soon";
  const href = soon ? "javascript:void(0)" : `area.html?slug=${encodeURIComponent(a.slug)}`;
  return `
  <a class="area-card" href="${href}" ${soon ? 'aria-disabled="true"' : ""}>
    <img src="${esc(a.image_url || "assets/img/products/p01.webp")}" alt="${esc(a.name_ar)}" loading="lazy">
    ${soon ? `<span class="soon">قريبًا</span>` : ""}
    <div class="body">
      <b>${esc(a.name_ar)}</b>
      <span>${soon ? "بنضيف ستاندات قريب" : `${a.store_count || 0} ستاند · استكشف`} ${icons.arrow}</span>
    </div>
  </a>`;
}

export function azRow(s) {
  return `
  <a class="az-row" href="store.html?slug=${encodeURIComponent(s.slug)}">
    <img src="${esc(s.logo_url || s.cover_url || "")}" alt="" loading="lazy">
    <div class="t">
      <b>${esc(s.name)}</b>
      <span>${esc([s.area, s.city].filter(Boolean).join(" · "))} · ${s.product_count || 0} منتج</span>
    </div>
    <span class="go">${icons.chevron}</span>
  </a>`;
}

/* إضافة سريعة: لو المنتج ليه أكتر من مقاس بنروح لصفحة المنتج */
export function bindQuickAdd(root, products) {
  root.querySelectorAll("[data-quick]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const p = products.find((x) => String(x.id) === btn.dataset.quick);
      if (!p) return;
      if ((p.sizes || []).length > 1 || (p.colors || []).length > 1) {
        location.href = `product.html?id=${encodeURIComponent(p.id)}`;
        return;
      }
      cart.add({
        product_id: p.id, store_id: p.store_id, store_name: p.store_name,
        title: p.title, price: Number(p.price), qty: 1,
        size: (p.sizes || [])[0] || "", color: (p.colors || [])[0] || "",
        image_url: p.image_url
      });
      toast("تمت الإضافة للسلة", "ok");
    });
  });
}
