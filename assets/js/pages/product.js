import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { productCard, bindQuickAdd } from "../cards.js";
import { $, $$, esc, money, cart, toast, param, emptyState, colorHex, icons } from "../util.js";

mountLayout("");

const id = param("id");
const wrap = $("#pdp");
let chosen = { size: "", color: "", qty: 1 };

function renderPdp(p) {
  const images = (p.images && p.images.length ? p.images : [p.image_url]).filter(Boolean);
  const sale = p.compare_at_price && Number(p.compare_at_price) > Number(p.price);
  const off = sale ? Math.round((1 - p.price / p.compare_at_price) * 100) : 0;
  document.title = `${p.title} — ستاند`;

  wrap.innerHTML = `
  <div class="product-layout">
    <div class="gallery">
      <div class="gallery-main"><img id="mainImg" src="${esc(images[0])}" alt="${esc(p.title)}"></div>
      ${images.length > 1 ? `<div class="gallery-thumbs">${images.map((im, i) => `<img src="${esc(im)}" data-i="${i}" class="${i === 0 ? "active" : ""}" alt="">`).join("")}</div>` : ""}
    </div>
    <div class="pdp">
      <div>
        <a class="small muted" href="store.html?slug=${encodeURIComponent(p.store_slug || "")}">${esc(p.store_name || "")}</a>
        <h1 style="margin-top:4px">${esc(p.title)}</h1>
      </div>
      <div class="price-line">
        <span class="price">${money(p.price)}</span>
        ${sale ? `<span class="price-old">${money(p.compare_at_price)}</span><span class="badge badge-plain" style="background:var(--accent-soft);color:var(--accent)">خصم ${off}%</span>` : ""}
      </div>
      ${(p.sizes || []).length ? `
      <div>
        <div class="option-label"><span>المقاس</span><span class="muted" id="sizeHint">اختار مقاسك</span></div>
        <div class="size-picker" id="sizePicker">
          ${p.sizes.map((s) => `<button class="size-opt" data-size="${esc(s)}" type="button">${esc(s)}</button>`).join("")}
        </div>
      </div>` : ""}
      ${(p.colors || []).length ? `
      <div>
        <div class="option-label"><span>اللون</span><span class="muted" id="colorHint">${esc(p.colors[0])}</span></div>
        <div class="color-picker" id="colorPicker">
          ${p.colors.map((c, i) => `<button class="color-opt ${i === 0 ? "active" : ""}" data-color="${esc(c)}" type="button"><span class="swatch" style="background:${colorHex(c)}"></span>${esc(c)}</button>`).join("")}
        </div>
      </div>` : ""}
      <div class="row">
        <div class="qty">
          <button type="button" data-q="-1">−</button><span id="qtyVal">1</span><button type="button" data-q="1">+</button>
        </div>
        <span class="small muted">${p.stock != null ? `${p.stock} قطعة متاحة` : "متاح"}</span>
      </div>
      <div class="pdp-actions">
        <button class="btn btn-lg" id="addBtn" type="button">${icons.cart} أضف للسلة</button>
      </div>
      <div class="pdp-notes">
        <li>${icons.check}<span>الدفع عند الاستلام — تشوف القطعة قبل ما تدفع.</span></li>
        <li>${icons.check}<span>الشحن ٢–٤ أيام عمل لكل المحافظات.</span></li>
        <li>${icons.check}<span>للاستفسار: بنكلمك على واتساب بعد الطلب.</span></li>
      </div>
      ${p.description ? `<div class="card card-pad"><h3 style="font-size:15px;margin-bottom:6px">التفاصيل</h3><p class="small muted" style="line-height:1.8">${esc(p.description)}</p></div>` : ""}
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
    $("#colorHint").textContent = chosen.color;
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
    if ((p.sizes || []).length > 1 && !chosen.size) { toast("اختار المقاس الأول", "err"); return; }
    cart.add({
      product_id: p.id, store_id: p.store_id, store_name: p.store_name,
      title: p.title, price: Number(p.price), qty: chosen.qty,
      size: chosen.size, color: chosen.color, image_url: images[0]
    });
    toast("تمت الإضافة للسلة ✓", "ok");
  });
}

(async function init() {
  if (!id) { wrap.innerHTML = emptyState("المنتج مش موجود"); return; }
  try {
    const p = await db.productById(id);
    if (!p) { wrap.innerHTML = emptyState("المنتج مش موجود", "يمكن اتشال أو اللينك غلط"); return; }
    renderPdp(p);
    const related = (await db.products({ storeId: p.store_id, limit: 5 })).filter((x) => x.id !== p.id).slice(0, 4);
    if (related.length) {
      $("#similarSection").style.display = "";
      $("#similar").innerHTML = related.map(productCard).join("");
      bindQuickAdd($("#similar"), related);
    }
  } catch (err) {
    wrap.innerHTML = emptyState("حصلت مشكلة", err.message || "");
  }
})();
