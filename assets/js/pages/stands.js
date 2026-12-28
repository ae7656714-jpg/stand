import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { T } from "../i18n.js";
import { azRow, storeCard } from "../cards.js";
import { $, $$, emptyState } from "../util.js";

mountLayout("stands");

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
let stores = [];
let letter = "";

const letterOf = (s) => {
  const src = (s.name_en || s.name || "").trim();
  const ch = src[0] ? src[0].toUpperCase() : "";
  return /[A-Z]/.test(ch) ? ch : "#";
};

async function render() {
  const term = $("#q").value.trim().toLowerCase();
  let list = stores.filter((s) => !term || `${s.name} ${s.name_en || ""} ${s.area} ${s.city}`.toLowerCase().includes(term));
  if (letter) list = list.filter((s) => letterOf(s) === letter);

  const groups = {};
  list.forEach((s) => { (groups[letterOf(s)] = groups[letterOf(s)] || []).push(s); });
  const keys = Object.keys(groups).sort();

  $("#list").innerHTML = keys.length
    ? keys.map((k) => `<div class="az-group"><h3>${k}</h3>${groups[k].map(azRow).join("")}</div>`).join("")
    : emptyState(T("مفيش متاجر بالحرف ده", "No stands under this letter"), T("جرّب حرف تاني أو امسح البحث", "Try another letter or clear the search"));
  $("#storeGrid").innerHTML = stores.slice(0, 8).map(storeCard).join("");
}

(async function init() {
  stores = await db.stores({});
  const present = new Set(stores.map(letterOf));
  $("#azIndex").innerHTML = LETTERS.map((l) =>
    `<button class="az-letter ${present.has(l) ? "has" : "off"}" data-letter="${l}">${l}</button>`).join("");
  $$("#azIndex .az-letter").forEach((b) => b.addEventListener("click", () => {
    if (!present.has(b.dataset.letter)) return;
    letter = letter === b.dataset.letter ? "" : b.dataset.letter;
    $$("#azIndex .az-letter").forEach((x) => x.classList.toggle("active", x.dataset.letter === letter));
    render();
  }));
  $("#q").addEventListener("input", render);
  render();
})();
