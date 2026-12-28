import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { storeCard } from "../cards.js";
import { $, esc, emptyState } from "../util.js";

mountLayout("stores");

const grid = $("#grid");
let timer;

async function render() {
  const q = $("#q").value.trim();
  try {
    const stores = await db.stores({ q });
    grid.innerHTML = stores.map(storeCard).join("") || emptyState("مفيش متاجر بالاسم ده", "جرّب كلمة تانية");
  } catch (err) {
    grid.innerHTML = emptyState("حصلت مشكلة", err.message || "");
  }
}

$("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 250); });
render();
