import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { areaCard } from "../cards.js";
import { $, emptyState } from "../util.js";

mountLayout("areas");

(async function init() {
  const areas = await db.areas();
  $("#grid").innerHTML = areas.map(areaCard).join("") || emptyState("لسه مفيش مناطق");
})();
