import { T, isAr } from "../i18n.js";
import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, param, icons, cityLabel, itemsCount } from "../util.js";

mountLayout("stands");

const slug = param("slug");
const grid = $("#grid");
let store = null;
let state = { cat: "", sort: "new" };

async function render() {
  try {
    const list = await db.products({ storeId: store.id, category: state.cat, sort: state.sort });
    $("#count").textContent = itemsCount(list.length);
    grid.innerHTML = list.map(productCard).join("") || emptyState(T("مفيش منتجات في القسم ده", "No products in this category"));
    bindQuickAdd(grid, list);
  } catch (err) {
    grid.innerHTML = emptyState("حصلت مشكلة", err.message || "");
  }
}

(async function init() {
  if (!slug) { location.replace("stands.html"); return; }
  store = await db.storeBySlug(slug);
  if (!store) { $("#storeHead").innerHTML = emptyState(T("الشريك مش موجود", "Stand not found"), T("يمكن اللينك غلط أو الشريك اتشال", "The link may be wrong or the stand was removed")); return; }
  document.title = `${isAr ? store.name : (store.name_en || store.name)} — Stand`;

  const products = await db.products({ storeId: store.id });
  $("#storeHead").innerHTML = `
    <div class="store-hero">
      <img class="store-hero-img" src="${esc(store.cover_url || "assets/img/products/p01.webp")}" alt="${esc(store.name)}">
      <div class="store-hero-body">
        <img class="store-logo" src="${esc(store.logo_url || store.cover_url || "")}" alt="">
        <div class="grow">
          <div class="kicker">${esc(store.name_en || "")}</div>
          <h1>${esc(store.name)}</h1>
          ${store.owner_name ? `<div class="tiny muted" style="margin:2px 0 4px">${T("صاحب الستاند", "Owner")}: ${esc(store.owner_name)}</div>` : ""}
          <div class="city">${icons.pin}<a href="area.html?slug=${encodeURIComponent(store.area_slug || "")}">${esc([isAr ? store.area : (store.area_en || store.area), cityLabel(store.city)].filter(Boolean).join(" · "))}</a></div>
        </div>
        <a class="btn btn-outline btn-sm" href="https://wa.me/${String(store.whatsapp || store.phone || "").replace(/\D/g, "")}" target="_blank" rel="noopener">${icons.whatsapp} ${T("تواصل", "Contact")}</a>
      </div>
      <div class="store-stats">
        <div><b>${products.length}</b><span>${isAr ? "منتج" : (products.length === 1 ? "product" : "products")}</span></div>
        <div><b>${new Set(products.map((p) => p.category_slug)).size}</b><span>${T("قسم", "categories")}</span></div>
        <div><b>COD</b><span>${T("الدفع عند الاستلام", "Cash on delivery")}</span></div>
      </div>
      ${store.description ? `<p class="muted small" style="padding:0 18px 18px">${esc(store.description)}</p>` : ""}
    </div>`;

  const cats = await db.categories();
  const all = [{ slug: "", name_ar: T("الكل", "All") }, ...cats];
  $("#catChips").innerHTML = all.map((c) => `<button class="chip ${state.cat === c.slug ? "active" : ""}" data-cat="${esc(c.slug)}">${esc(isAr ? c.name_ar : (c.name_en || c.name_ar))}</button>`).join("");
  $$("#catChips .chip").forEach((b) => b.addEventListener("click", () => {
    state.cat = b.dataset.cat;
    $$("#catChips .chip").forEach((x) => x.classList.toggle("active", x === b));
    render();
  }));
  $("#sort").addEventListener("change", () => { state.sort = $("#sort").value; render(); });
  render();
})();
