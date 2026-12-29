import { T, isAr } from "../i18n.js";
import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd, pTitle, pDesc } from "../cards.js";
import { $, $$, esc, money, cart, toast, param, emptyState, colorHex, icons, sizeLabel, colorLabel, errText } from "../util.js";

mountLayout("");

const id = param("id");
const wrap = $("#pdp");
let chosen = { size: "", color: "", qty: 1 };

function renderPdp(p) {
  const images = (p.images && p.images.length ? p.images : [p.image_url]).filter(Boolean);
  const sale = p.compare_at_price && Number(p.compare_at_price) > Number(p.price);
  const off = sale ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
  document.title = `${pTitle(p)} — Stand`;

  wrap.innerHTML = `
  <div class="product-layout">
    <div class="gallery">
      <div class="gallery-main"><img id="mainImg" src="${esc(images[0])}" alt="${esc(pTitle(p))}"></div>
      ${images.length > 1 ? `<div class="gallery-thumbs">${images.map((im, i) => `<img src="${esc(im)}" data-i="${i}" class="${i === 0 ? "active" : ""}" alt="">`).join("")}</div>` : ""}
    </div>
    <div class="pdp">
      <div>
        <a class="small muted" href="store.html?slug=${encodeURIComponent(p.store_slug || "")}">${esc(!isAr && p.store_name_en ? p.store_name_en : (p.store_name || ""))}</a>
        <h1 style="margin-top:4px">${esc(pTitle(p))}</h1>
      </div>
      <div class="price-line">
        <span class="price">${money(p.price)}</span>
        ${sale ? `<span class="price-old">${money(p.compare_at_price)}</span><span class="badge badge-plain" style="background:var(--accent-soft);color:var(--accent)">خصم ${off}%</span>` : ""}
      </div>
      ${(p.sizes || []).length ? `
      <div>
        <div class="option-label"><span>${T("المقاس", "Size")}</span><span class="muted" id="sizeHint">${T("اختار مقاسك", "Pick your size")}</span></div>
        <div class="size-picker" id="sizePicker">
          ${p.sizes.map((s) => `<button class="size-opt" data-size="${esc(s)}" type="button">${esc(sizeLabel(s))}</button>`).join("")}
        </div>
      </div>` : ""}
      ${(p.colors || []).length ? `
      <div>
        <div class="option-label"><span>${T("اللون", "Colour")}</span><span class="muted" id="colorHint">${esc(colorLabel(p.colors[0]))}</span></div>
        <div class="color-picker" id="colorPicker">
          ${p.colors.map((c, i) => `<button class="color-opt ${i === 0 ? "active" : ""}" data-color="${esc(c)}" type="button"><span class="swatch" style="background:${colorHex(c)}"></span>${esc(colorLabel(c))}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="row">
        <div class="qty">
          <button type="button" data-q="-1">−</button><span id="qtyVal">1</span><button type="button" data-q="1">+</button>
        </div>
        <span class="small muted">${p.stock != null ? `${p.stock} ${T("قطعة متاحة", "in stock")}` : T("متاح", "Available")}</span>
      </div>
      <div class="pdp-actions">
        <button class="btn btn-lg" id="addBtn" type="button">${icons.cart} ${T("أضف للسلة", "Add to cart")}</button>
      </div>
      <div class="pdp-notes">
        <li>${icons.check}<span>${T("الدفع عند الاستلام — تشوف القطعة قبل ما تدفع.", "Cash on delivery — inspect before you pay.")}</span></li>
        <li>${icons.check}<span>${T("الشحن ٢–٤ أيام عمل لكل المحافظات.", "Delivery in 2–4 working days, nationwide.")}</span></li>
        <li>${icons.check}<span>${T("للاستفسار: بنكلمك على واتساب بعد الطلب.", "We confirm every order on WhatsApp.")}</span></li>
      </div>
      ${p.description ? `<div class="card card-pad"><h3 style="font-size:15px;margin-bottom:6px">${T("التفاصيل", "Details")}</h3><p class="small muted" style="line-height:1.8">${esc(pDesc(p))}</p></div>` : ""}
    </div>
  </div>`;

  chosen.size = (p.sizes || []).length === 1 ? p.sizes[0] : "";
  chosen.color = (p.colors || [])[0] || "";

  $$("#sizePicker .size-opt").forEach((b) => b.addEventListener("click", () => {
    chosen.size = b.dataset.size;
    $$("#sizePicker .size-opt").forEach((x) => x.classList.toggle("active", x === b));
    $("#sizeHint").textContent = chosen.size;
  }));
  $$("#colorPicker .color-opt").forEach((b) => b.addEventListener("click", () => {
    chosen.color = b.dataset.color;
    $$("#colorPicker .color-opt").forEach((x) => x.classList.toggle("active", x === b));
    $("#colorHint").textContent = colorLabel(chosen.color);
  }));
  $$("[data-q]").forEach((b) => b.addEventListener("click", () => {
    chosen.qty = Math.max(1, chosen.qty + Number(b.dataset.q));
    $("#qtyVal").textContent = chosen.qty;
  }));
  $$(".gallery-thumbs img").forEach((t) => t.addEventListener("click", () => {
    $("#mainImg").src = t.src;
    $$(".gallery-thumbs img").forEach((x) => x.classList.toggle("active", x === t));
  }));

  $("#addBtn").addEventListener("click", () => {
    if ((p.sizes || []).length > 1 && !chosen.size) { toast(T("اختار المقاس الأول", "Pick a size first"), "err"); return; }
    cart.add({
      product_id: p.id, store_id: p.store_id, store_name: p.store_name,
      title: pTitle(p), price: Number(p.price), qty: chosen.qty,
      size: chosen.size, color: chosen.color, image_url: images[0]
    });
    toast("تمت الإضافة للسلة ✓", "ok");
  });
}

(async function init() {
  if (!id) { wrap.innerHTML = emptyState(T("المنتج مش موجود", "Product not found")); return; }
  try {
    const p = await db.productById(id);
    if (!p) { wrap.innerHTML = emptyState(T("المنتج مش موجود", "Product not found"), T("يمكن اتشال أو اللينك غلط", "It may have been removed")); return; }
    renderPdp(p);
    const related = (await db.products({ storeId: p.store_id, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);
    if (related.length) {
      $("#similarSection").style.display = "";
      $("#similar").innerHTML = related.map(productCard).join("");
      bindQuickAdd($("#similar"), related);
    }
  } catch (err) {
    wrap.innerHTML = emptyState(T("حصلت مشكلة", "Something went wrong"), errText(err));
  }
})();
