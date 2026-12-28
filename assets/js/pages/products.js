import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { T, isAr } from "../i18n.js";
const catName = (c) => (!c ? "" : (isAr ? c.name_ar : (c.name_en || c.name_ar)));
import { productCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, param, money } from "../util.js";

mountLayout("products");

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "36", "37", "38", "39", "40", "41"];
const state = {
  q: param("q") || "", cat: param("cat") || "", area: param("area") || "",
  store: param("store") || "", size: "", min: null, max: null,
  offers: param("offers") === "1", sort: "new"
};

let cats = [], areas = [], stores = [], results = [];
const grid = $("#grid");

function chips() {
  const all = [{ slug: "", name_ar: T("الكل", "All") }, ...cats];
  $("#catChips").innerHTML = all
    .map((c) => `<button class="chip ${state.cat === c.slug ? "active" : ""}" data-cat="${esc(c.slug)}">${esc(isAr ? c.name_ar : (c.name_en || c.name_ar))}</button>`)
    .join("");
  $$("#catChips .chip").forEach((b) => b.addEventListener("click", () => {
    state.cat = b.dataset.cat; chips(); render();
  }));
}

function activeFilters() {
  const parts = [];
  if (state.q) parts.push(["q", `${T("بحث", "Search")}: ${state.q}`]);
  if (state.cat) parts.push(["cat", catName(cats.find((c) => c.slug === state.cat)) || state.cat]);
  if (state.area) parts.push(["area", (areas.find((a) => a.slug === state.area) || {})[isAr ? "name_ar" : "name_en"] || state.area]);
  if (state.store) parts.push(["store", (stores.find((s) => s.slug === state.store) || {}).name || T("متجر", "Stand")]);
  if (state.size) parts.push(["size", `${T("مقاس", "Size")} ${state.size}`]);
  if (state.min != null) parts.push(["min", `${T("من", "From")} ${money(state.min)}`]);
  if (state.max != null) parts.push(["max", `${T("لـ", "To")} ${money(state.max)}`]);
  if (state.offers) parts.push(["offers", T("عروض بس", "On sale")]);
  $("#activeFilters").innerHTML = parts.length
    ? parts.map(([k, label]) => `<span class="pill">${esc(label)}<button data-clear="${k}">×</button></span>`).join("") +
      `<button class="chip" id="clearAll" style="height:28px;font-size:12px">${T("مسح الكل", "Clear all")}</button>`
    : "";
  $$("#activeFilters [data-clear]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.clear;
    if (k === "min" || k === "max") state[k] = null;
    else if (k === "offers") state.offers = false;
    else state[k] = "";
    syncInputs(); render();
  }));
  const ca = $("#clearAll");
  if (ca) ca.addEventListener("click", () => {
    Object.assign(state, { q: "", cat: "", area: "", store: "", size: "", min: null, max: null, offers: false });
    syncInputs(); render();
  });
}

function syncInputs() {
  $("#q").value = state.q;
  $("#fArea").value = state.area;
  $("#fStore").value = state.store;
  $("#fMin").value = state.min ?? "";
  $("#fMax").value = state.max ?? "";
  $("#fOffers").checked = state.offers;
  $$(".size-filter button").forEach((b) => b.classList.toggle("active", b.dataset.size === state.size));
}

async function render() {
  grid.innerHTML = Array.from({ length: 8 }).map(() => `<div class="skel" style="aspect-ratio:3/4"></div>`).join("");
  try {
    results = await db.products({
      q: state.q, category: state.cat, areaSlug: state.area, size: state.size,
      minPrice: state.min, maxPrice: state.max, offersOnly: state.offers, sort: state.sort
    });
    if (state.store) results = results.filter((p) => p.store_slug === state.store);
    $("#count").textContent = `${results.length} ${T("منتج", "products")}`;
    const sb = $("#showBtn");
    if (sb) sb.textContent = `${T("اعرض النتائج", "Show results")} (${results.length})`;
    grid.innerHTML = results.map(productCard).join("") || emptyState(T("مفيش نتائج", "No results"), T("جرّب تشيل بعض الفلاتر", "Try removing some filters"));
    bindQuickAdd(grid, results);
    activeFilters();
  } catch (err) {
    grid.innerHTML = emptyState(T("حصلت مشكلة", "Something went wrong"), err.message || "");
  }
}

(async function init() {
  const [allCats, allAreas, allStores, allProducts] = await Promise.all([db.categories(), db.areas(), db.stores({}), db.products({})]);
  const present = new Set(allProducts.map((p) => p.category_slug));
  cats = allCats.filter((c) => present.has(c.slug)); areas = allAreas; stores = allStores;
  $("#fArea").innerHTML = `<option value="">${T("كل المناطق", "All areas")}</option>` + areas.map((a) => `<option value="${esc(a.slug)}">${esc(isAr ? a.name_ar : (a.name_en || a.name_ar))}</option>`).join("");
  $("#fStore").innerHTML = `<option value="">${T("كل المتاجر", "All stands")}</option>` + stores.map((s) => `<option value="${esc(s.slug)}">${esc(!isAr && s.name_en ? s.name_en : s.name)}</option>`).join("");
  $("#sizeFilter").innerHTML = SIZES.map((s) => `<button data-size="${s}">${s}</button>`).join("");
  $$("#sizeFilter button").forEach((b) => b.addEventListener("click", () => {
    state.size = state.size === b.dataset.size ? "" : b.dataset.size;
    syncInputs(); render();
  }));
  chips(); syncInputs(); render();

  $("#q").addEventListener("input", () => { clearTimeout(window.__t); window.__t = setTimeout(() => { state.q = $("#q").value.trim(); render(); }, 300); });
  $("#fArea").addEventListener("change", () => { state.area = $("#fArea").value; render(); });
  $("#fStore").addEventListener("change", () => { state.store = $("#fStore").value; render(); });
  $("#fMin").addEventListener("change", () => { state.min = $("#fMin").value === "" ? null : Number($("#fMin").value); render(); });
  $("#fMax").addEventListener("change", () => { state.max = $("#fMax").value === "" ? null : Number($("#fMax").value); render(); });
  $("#fOffers").addEventListener("change", () => { state.offers = $("#fOffers").checked; render(); });
  $("#sort").addEventListener("change", () => { state.sort = $("#sort").value; render(); });

  const panel = $("#filters");
  $("#openFilters").addEventListener("click", () => panel.classList.add("open"));
  $("#closeFilters").addEventListener("click", () => panel.classList.remove("open"));
  $("#showBtn").addEventListener("click", () => panel.classList.remove("open"));
})();
