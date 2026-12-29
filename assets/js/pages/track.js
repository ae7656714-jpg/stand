import { db, MODE } from "../db.js";
import { mountLayout } from "../layout.js";
import { T } from "../i18n.js";
import { money, esc, $, statusBadge, fmtDate, emptyState, icons, itemTitle, orderStore, errText } from "../util.js";

mountLayout("");

if (MODE !== "live") {
  const box = $("#trackForm") ? $("#trackForm").closest(".card") || $("#trackForm") : null;
  if (box) {
    box.innerHTML = `<div style="display:grid;gap:8px">
      <h2 style="font-size:18px">${T("تتبع الطلبات لسه مش متفعّل", "Order tracking isn't on yet")}</h2>
      <p class="muted small">${T("الطلبات بتيجي على واتساب، ورقم الطلب بيوصلك في رسالة الواتساب. التتبع هنا بيتفعّل لما تتوصل الداتابيز.", "Orders arrive on WhatsApp and your order number is in that message. Tracking here turns on once the database is connected.")}</p>
      <a class="btn btn-sm" href="index.html">${T("رجوع للمنتجات", "Back to products")}</a>
    </div>`;
  }
}

$("#trackForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const num = $("#num").value.trim();
  const phone = $("#phone").value.trim();
  const out = $("#result");
  out.innerHTML = `<div class="skel" style="height:120px"></div>`;
  try {
    const o = await db.orderByNumber(num, phone);
    if (!o) {
      out.innerHTML = `<div class="card" style="max-width:520px;margin:0 auto">${emptyState(T("مفيش طلب بالبيانات دي", "No order with these details"), T("اتأكد من رقم الطلب ورقم الموبايل", "Check the order number and phone"))}</div>`;
      return;
    }
    const items = o.items || [];
    out.innerHTML = `
      <div class="card card-pad" style="max-width:520px;margin:0 auto;display:grid;gap:12px">
        <div class="row-between"><div><div class="tiny muted">${T("رقم الطلب", "Order number")}</div><div class="bold" dir="ltr">${esc(o.order_number)}</div></div>${statusBadge(o.status)}</div>
        <div class="small muted">${esc(orderStore(o))} · ${esc(fmtDate(o.created_at))}</div>
        <div style="display:grid;gap:6px">
          ${items.map((i) => `<div class="row-between small"><span>${esc(itemTitle(i))} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        </div>
        <hr class="divider">
        <div class="row-between bold"><span>${T("الإجمالي", "Total")}</span><span>${money(o.total)}</span></div>
      </div>`;
  } catch (err) {
    out.innerHTML = `<div class="card card-pad" style="max-width:520px;margin:0 auto">${esc(errText(err) || T("حصلت مشكلة", "Something went wrong"))}</div>`;
  }
});
