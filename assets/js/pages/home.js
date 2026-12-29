import { db, AUDIENCES } from "../db.js";
import { mountLayout } from "../layout.js";
import { T, isAr } from "../i18n.js";
import { productCard, storeCard, areaCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, icons, money, errText } from "../util.js";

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
      db.offers(), db.products({})
    ]);

    $("#audGrid").innerHTML = AUDIENCES.map((a) => `
      <a class="aud-card" href="${a.slug}.html">
        <img src="${esc(a.img)}" alt="">
        <div class="in">
          <b>${esc(isAr ? a.name_ar : a.name_en)}</b>
          <span>${T("اتفرج على كل المنتجات", "Browse everything")} ${icons.arrow}</span>
        </div>
      </a>`).join("");

    const imgFor = {};
    all.forEach((p) => { if (!imgFor[p.category_slug]) imgFor[p.category_slug] = p.image_url; });
    $("#catStrip").innerHTML =
      cats.map((c) => `
        <a class="cat-item" href="products.html?cat=${encodeURIComponent(c.slug)}">
          <span class="cat-thumb">${imgFor[c.slug] ? `<img src="${esc(imgFor[c.slug])}" alt="">` : ""}</span>
          <span>${esc(isAr ? c.name_ar : (c.name_en || c.name_ar))}</span>
        </a>`).join("") +
      `<a class="cat-item all" href="products.html"><span class="cat-thumb">${icons.filter}</span><span>${T("كل الأقسام", "All categories")}</span></a>`;

    $("#featuredGrid").innerHTML = featured.map(productCard).join("") || emptyState(T("لسه مفيش منتجات", "No products yet"));
    bindQuickAdd($("#featuredGrid"), featured);

    if (offers.length) {
      $("#offersSection").style.display = "";
      $("#offersGrid").innerHTML = offers.map((o) => {
        const storeName = !isAr && o.store_name_en ? o.store_name_en : (o.store_name || "");
        const title = !isAr && o.title_en ? o.title_en : o.title;
        const cat = (cats.find((c) => c.slug === o.category_slug) || {});
        const applies = o.target_type === "products" && (o.product_ids || []).length
          ? T(`${o.product_ids.length} منتج محدد`, `${o.product_ids.length} selected products`)
          : (cat.slug ? T(cat.name_ar, cat.name_en || cat.name_ar) : T("كل منتجات الشريك", "Everything from this partner"));
        const badge = o.discount_type === "percent" ? `${o.discount_value}%` : `${money(o.discount_value)}`;
        const href = o.target_type === "category" && o.category_slug
          ? `products.html?cat=${encodeURIComponent(o.category_slug)}`
          : `store.html?slug=${encodeURIComponent(o.store_slug || "")}`;
        return `<a class="offer-card" href="${href}">
          <span class="offer-badge">${esc(badge)}</span>
          <span class="offer-store">${esc(storeName)}</span>
          <span class="offer-title">${esc(title)}</span>
          <span class="offer-applies">${esc(applies)}</span>
        </a>`;
      }).join("");
    }

    $("#areaGrid").innerHTML = areas.slice(0, 6).map(areaCard).join("");
    $("#standGrid").innerHTML = stores.slice(0, 4).map(storeCard).join("");
  } catch (err) {
    console.error(err);
    $("#featuredGrid").innerHTML = emptyState(T("حصلت مشكلة في تحميل البيانات", "Could not load data"), errText(err));
  }
})();
