import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { T, isAr } from "../i18n.js";
import { productCard, storeCard, bindQuickAdd } from "../cards.js";
import { $, esc, emptyState, param, icons, cityLabel } from "../util.js";

mountLayout("areas");

(async function init() {
  const slug = param("slug");
  if (!slug) { location.replace("areas.html"); return; }
  const area = await db.areaBySlug(slug);
  if (!area) { $("#head").innerHTML = emptyState(T("المنطقة مش موجودة", "Area not found")); return; }
  const areaName = isAr ? area.name_ar : (area.name_en || area.name_ar);
  document.title = `${areaName} — ${isAr ? "ستاند" : "Stand"}`;
  $("#head").innerHTML = `
    <div class="store-hero" style="margin-bottom:22px">
      <img class="store-hero-img" src="${esc(area.image_url || "")}" alt="">
      <div class="store-hero-body" style="margin-top:-56px">
        <div class="grow">
          <div class="kicker" style="color:#fff;opacity:.85">${T("تسوق بالمنطقة", "SHOP BY AREA")}</div>
          <h1 style="color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.45)">${esc(areaName)}</h1>
          <div class="city" style="color:#fff;opacity:.9">${icons.pin}<span>${esc(cityLabel(area.city) || "")}${isAr ? " · " + esc(area.name_en || "") : ""}</span></div>
        </div>
      </div>
    </div>`;

  const [stores, products] = await Promise.all([db.stores({ areaSlug: slug }), db.products({ areaSlug: slug })]);
  $("#stores").innerHTML = stores.map(storeCard).join("") || emptyState(T("مفيش ستاندات في المنطقة دي لسه", "No stands in this area yet"));
  $("#products").innerHTML = products.map(productCard).join("") || emptyState(T("مفيش منتجات", "No products"));
  bindQuickAdd($("#products"), products);
})();
