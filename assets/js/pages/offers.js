import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { T } from "../i18n.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, emptyState } from "../util.js";

mountLayout("offers");

(async function init() {
  const list = await db.products({ offersOnly: true, sort: "discount" });
  $("#count").textContent = `${list.length} ${T("منتج عليه خصم", "products on sale")}`;
  $("#grid").innerHTML = list.map(productCard).join("") || emptyState(T("مفيش عروض حاليًا", "No offers right now"), T("شوف كل المنتجات لحد ما ننزل عروض جديدة", "Browse all products while we add new offers"));
  bindQuickAdd($("#grid"), list);
})();
