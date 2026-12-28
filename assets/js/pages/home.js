import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, storeCard, bindQuickAdd } from "../cards.js";
import { $, esc, emptyState } from "../util.js";

mountLayout("home");

const grid = $("#productGrid");
grid.innerHTML = Array.from({ length: 8 }).map(() => `<div class="skel" style="aspect-ratio:3/4"></div>`).join("");

$("#heroSearch").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("#heroQ").value.trim();
  location.href = q ? `products.html?q=${encodeURIComponent(q)}` : "products.html";
});

(async function load() {
  try {
    const [cats, stores, products] = await Promise.all([db.categories(), db.stores({}), db.featured(8)]);
    $("#catChips").innerHTML = cats
      .map((c) => `<a class="chip" href="products.html?cat=${encodeURIComponent(c.slug)}">${esc(c.name_ar)}</a>`)
      .join("");
    $("#storeGrid").innerHTML = stores.slice(0, 8).map(storeCard).join("") ||
      emptyState("لسه مفيش متاجر", "أول ما تضيف متجر من لوحة التحكم هيظهر هنا");
    grid.innerHTML = products.map(productCard).join("") || emptyState("لسه مفيش منتجات");
    bindQuickAdd(grid, products);
  } catch (err) {
    console.error(err);
    grid.innerHTML = emptyState("حصلت مشكلة في تحميل البيانات", err.message || "");
  }
})();
