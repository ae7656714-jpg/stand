import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, emptyState, param } from "../util.js";

mountLayout("");

let state = { q: param("q") || "", cat: param("cat") || "", sort: "new" };
const grid = $("#grid");

$("#q").value = state.q;

async function chips() {
  const cats = await db.categories();
  const all = [{ slug: "", name_ar: "الكل" }, ...cats];
  $("#catChips").innerHTML = all
    .map((c) => `<button class="chip ${state.cat === c.slug ? "active" : ""}" data-cat="${esc(c.slug)}">${esc(c.name_ar)}</button>`)
    .join("");
  $$("#catChips .chip").forEach((b) => b.addEventListener("click", () => {
    state.cat = b.dataset.cat;
    $$("#catChips .chip").forEach((x) => x.classList.toggle("active", x === b));
    render();
  }));
}

async function render() {
  grid.innerHTML = Array.from({ length: 8 }).map(() => `<div class="skel" style="aspect-ratio:3/4"></div>`).join("");
  try {
    const list = await db.products({ q: state.q, category: state.cat, sort: state.sort });
    $("#count").textContent = `${list.length} منتج`;
    grid.innerHTML = list.map(productCard).join("") || emptyState("مفيش نتايج", "جرّب تدور بكلمة تانية أو تشيل الفلتر");
    bindQuickAdd(grid, list);
  } catch (err) {
    grid.innerHTML = emptyState("حصلت مشكلة", err.message || "");
  }
}

let timer;
$("#q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { state.q = $("#q").value.trim(); render(); }, 300); });
$("#sort").addEventListener("change", () => { state.sort = $("#sort").value; render(); });

chips();
render();
