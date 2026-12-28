import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, emptyState } from "../util.js";

mountLayout("offers");

(async function init() {
  const list = await db.products({ offersOnly: true, sort: "discount" });
  $("#count").textContent = `${list.length} منتج عليه خصم`;
  $("#grid").innerHTML = list.map(productCard).join("") || emptyState("مفيش عروض حاليًا", "شوف كل المنتجات لحد ما ننزل عروض جديدة");
  bindQuickAdd($("#grid"), list);
})();
