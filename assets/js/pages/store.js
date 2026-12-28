import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, param, icons } from "../util.js";

mountLayout("stores");

const slug = param("slug");
const grid = $("#grid");
let store = null;
let state = { cat: "", sort: "new" };

async function render() {
  try {
    const list = await db.products({ storeId: store.id, category: state.cat, sort: state.sort });
    grid.innerHTML = list.map(productCard).join("") || emptyState("مفيش منتجات في القسم ده");
    bindQuickAdd(grid, list);
  } catch (err) {
    grid.innerHTML = emptyState("حصلت مشكلة", err.message || "");
  }
}

(async function init() {
  if (!slug) { location.replace("stores.html"); return; }
  store = await db.storeBySlug(slug);
  if (!store) {
    $("#storeHead").innerHTML = emptyState("المتجر مش موجود", "يمكن اللينك غلط أو المتجر اتشال");
    return;
  }
  document.title = `${store.name} — ستاند`;
  $("#storeHead").innerHTML = `
    <div class="store-hero">
      <img class="store-hero-img" src="${esc(store.cover_url || "assets/img/products/p01.webp")}" alt="${esc(store.name)}">
      <div class="store-hero-body">
        <img class="store-logo" src="${esc(store.logo_url || store.cover_url || "assets/img/products/p01.webp")}" alt="">
        <div class="grow">
          <h1>${esc(store.name)}</h1>
          <div class="city">${icons.pin}<span>${esc([store.area, store.city].filter(Boolean).join(" · "))}</span></div>
        </div>
      </div>
      ${store.description ? `<p class="muted small" style="padding:0 18px 18px">${esc(store.description)}</p>` : ""}
    </div>`;

  const cats = await db.categories();
  const all = [{ slug: "", name_ar: "الكل" }, ...cats];
  $("#catChips").innerHTML = all.map((c) => `<button class="chip ${state.cat === c.slug ? "active" : ""}" data-cat="${esc(c.slug)}">${esc(c.name_ar)}</button>`).join("");
  $$("#catChips .chip").forEach((b) => b.addEventListener("click", () => {
    state.cat = b.dataset.cat;
    $$("#catChips .chip").forEach((x) => x.classList.toggle("active", x === b));
    render();
  }));
  $("#sort").addEventListener("change", () => { state.sort = $("#sort").value; render(); });
  render();
})();
