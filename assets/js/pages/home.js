import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, storeCard, areaCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, icons } from "../util.js";

mountLayout("home");

$("#heroSearch").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("#heroQ").value.trim();
  location.href = q ? `products.html?q=${encodeURIComponent(q)}` : "products.html";
});

(async function load() {
  try {
    const [cats, areas, stores, featured, offers, all] = await Promise.all([
      db.categories(), db.areas(), db.stores({}), db.products({ limit: 8 }),
      db.products({ offersOnly: true, sort: "discount", limit: 4 }), db.products({})
    ]);

    const imgFor = {};
    all.forEach((p) => { if (!imgFor[p.category_slug]) imgFor[p.category_slug] = p.image_url; });
    $("#catStrip").innerHTML =
      cats.map((c) => `
        <a class="cat-item" href="products.html?cat=${encodeURIComponent(c.slug)}">
          <span class="cat-thumb">${imgFor[c.slug] ? `<img src="${esc(imgFor[c.slug])}" alt="">` : ""}</span>
          <span>${esc(c.name_ar)}</span>
        </a>`).join("") +
      `<a class="cat-item all" href="products.html"><span class="cat-thumb">${icons.filter}</span><span>كل الأقسام</span></a>`;

    $("#featuredGrid").innerHTML = featured.map(productCard).join("") || emptyState("لسه مفيش منتجات");
    bindQuickAdd($("#featuredGrid"), featured);

    if (offers.length) {
      $("#offersSection").style.display = "";
      $("#offersGrid").innerHTML = offers.map(productCard).join("");
      bindQuickAdd($("#offersGrid"), offers);
    }

    $("#areaGrid").innerHTML = areas.slice(0, 6).map(areaCard).join("");
    $("#standGrid").innerHTML = stores.slice(0, 4).map(storeCard).join("");
  } catch (err) {
    console.error(err);
    $("#featuredGrid").innerHTML = emptyState("حصلت مشكلة في تحميل البيانات", err.message || "");
  }
})();
