/* ==========================================================================
   كروت الشركاء والمنتجات والمناطق
   ========================================================================== */
import { esc, money, cart, toast, icons, cityLabel, sizeLabel } from "./util.js";
import { T } from "./i18n.js";
import { disc } from "./db.js";
import { isAr } from "./i18n.js";
export const pTitle = (p) => (!isAr && p.title_en) ? p.title_en : p.title;
export const pDesc = (p) => (!isAr && p.description_en) ? p.description_en : (p.description || "");
const sName = (s) => (!isAr && s.name_en) ? s.name_en : s.name;

export function productCard(p) {
  const off = disc(p);
  const out = p.is_active === false || p.stock === 0;
  const sizes = (p.sizes || []).slice(0, 4);
  return `
  <article class="product-card">
    <a class="product-media" href="product.html?id=${encodeURIComponent(p.id)}">
      <img src="${esc(p.image_url || "assets/img/products/p01.webp")}" alt="${esc(pTitle(p))}" loading="lazy">
      ${off ? `<span class="product-tag">${off}% OFF</span>` : ""}
      ${out ? `<span class="product-tag out">${T("نفد", "SOLD OUT")}</span>` : ""}
      <button class="quick-add" data-quick="${esc(p.id)}" type="button">${icons.cart} ${T("أضف للسلة", "Add to cart")}</button>
    </a>
    <div class="product-info">
      ${p.store_name ? `<span class="store">${esc(!isAr && p.store_name_en ? p.store_name_en : p.store_name)}</span>` : ""}
      <a class="name" href="product.html?id=${encodeURIComponent(p.id)}">${esc(pTitle(p))}</a>
      <div class="price-line">
        <span class="price">${money(p.price)}</span>
        ${off ? `<span class="price-old">${money(p.compare_at_price)}</span>` : ""}
      </div>
      ${sizes.length ? `<div class="sizes-inline">${sizes.map((s) => `<span class="size-dot">${esc(sizeLabel(s))}</span>`).join("")}</div>` : ""}
    </div>
  </article>`;
}

export function storeCard(s) {
  return `
  <a class="store-card" href="store.html?slug=${encodeURIComponent(s.slug)}">
    <div class="store-cover">
      <img src="${esc(s.cover_url || "assets/img/products/p01.webp")}" alt="${esc(sName(s))}" loading="lazy">
      ${s.product_count != null ? `<span class="store-badge">${s.product_count} ${T("منتج", "items")}</span>` : ""}
    </div>
    <div class="store-meta">
      <h3>${esc(sName(s))}</h3>
      <span class="city">${icons.pin}<span>${esc([!isAr && s.area_en ? s.area_en : s.area, cityLabel(s.city)].filter(Boolean).join(" · "))}</span></span>
    </div>
  </a>`;
}

export function areaCard(a) {
  const soon = a.status === "coming_soon";
  const href = soon ? "javascript:void(0)" : `area.html?slug=${encodeURIComponent(a.slug)}`;
  return `
  <a class="area-card" href="${href}" ${soon ? 'aria-disabled="true"' : ""}>
    <img src="${esc(a.image_url || "assets/img/products/p01.webp")}" alt="${esc(!isAr && a.name_en ? a.name_en : a.name_ar)}" loading="lazy">
    ${soon ? `<span class="soon">${T("قريبًا", "Coming soon")}</span>` : ""}
    <div class="body">
      <b>${esc(!isAr && a.name_en ? a.name_en : a.name_ar)}</b>
      <span>${soon ? T("بنضيف ستاندات قريب", "Stands coming soon") : `${a.store_count || 0} ${isAr ? T("شريك", "شريك") : ((a.store_count || 0) === 1 ? "stand" : "stands")} · ${T("استكشف", "Explore")}`} ${icons.arrow}</span>
    </div>
  </a>`;
}

export function azRow(s) {
  return `
  <a class="az-row" href="store.html?slug=${encodeURIComponent(s.slug)}">
    <img src="${esc(s.logo_url || s.cover_url || "")}" alt="" loading="lazy">
    <div class="t">
      <b>${esc(sName(s))}</b>
      <span>${esc([!isAr && s.area_en ? s.area_en : s.area, cityLabel(s.city)].filter(Boolean).join(" · "))} · ${s.product_count || 0} ${T("منتج", "items")}</span>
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
      toast(T("تمت الإضافة للسلة", "Added to cart"), "ok");
    });
  });
}
