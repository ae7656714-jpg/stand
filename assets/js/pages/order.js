import { mountLayout } from "../layout.js";
import { MODE } from "../db.js";
import { T } from "../i18n.js";
import { money, esc, $, icons, itemTitle, orderStore, CFG } from "../util.js";
import { whatsappOrderLink } from "../notify.js";

const displayPhone = (raw) => {
  const d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("20") && d.length >= 12) return "0" + d.slice(2);
  return d;
};

mountLayout("");

const el = $("#confirm");
let payload = null;
try { payload = JSON.parse(sessionStorage.getItem("stand.lastOrder") || "null"); } catch {}

if (!payload) {
  el.innerHTML = `<div class="card confirm-card">
    <h1 style="font-size:22px">${T("مفيش طلب نعرضه", "No order to show")}</h1>
    <p class="muted small">${MODE === "live" ? T("لو لسه طلبت، هتلاقي رقم الطلب في رسالة الواتساب. تقدر تتابع الطلب برقمه.", "If you just ordered, the order number is in your WhatsApp message. You can track it any time.") : T("لو لسه طلبت، رقم الطلب بيوصلك في رسالة الواتساب.", "If you just ordered, the order number is in your WhatsApp message.")}</p>
    <div class="row" style="justify-content:center;gap:8px">
      <a class="btn" href="index.html">${T("الرئيسية", "Home")}</a>
      ${MODE === "live" ? `<a class="btn btn-outline" href="track.html">${T("تتبع طلب", "Track order")}</a>` : ""}
    </div>
  </div>`;
} else {
  const numbers = payload.orders.map((o) => o.order_number);
  el.innerHTML = `
  <div class="card confirm-card">
    <div class="confirm-icon">${icons.check}</div>
    <h1 style="font-size:24px">${T("تم استلام طلبك ✓", "Order received ✓")}</h1>
    <p class="muted small">${T("هنبعتلك رسالة واتساب على", "We will message you on WhatsApp at")} <b dir="ltr">${esc(payload.customer.phone)}</b> ${T("لتأكيد التفاصيل قبل الشحن.", "to confirm the details before shipping.")}</p>
    <p class="tiny muted">${T("لو الرقم مش صح، كلمنا على", "If that number is wrong, contact us on")} <a href="https://wa.me/${esc(String(CFG.adminWhatsapp || "").replace(/\D/g, ""))}" target="_blank" rel="noopener" dir="ltr">${esc(displayPhone(CFG.adminWhatsapp))}</a></p>
    <div>${numbers.map((n) => `<div class="order-number">${esc(n)}</div>`).join(" ")}</div>
    <div class="card" style="text-align:start;padding:14px;background:var(--surface-2);border:0">
      ${payload.orders.map((o) => `
        <div style="display:grid;gap:6px;margin-bottom:10px">
          <div class="tiny muted">${esc(orderStore(o))}</div>
          ${(o.items || []).map((i) => `<div class="row-between small"><span>${esc(itemTitle(i))} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        </div>`).join("")}
      <hr class="divider">
      <div class="row-between bold" style="margin-top:8px"><span>${T("الإجمالي", "Total")}</span><span>${money(payload.total)}</span></div>
      <div class="tiny muted" style="margin-top:6px">${T("الدفع عند الاستلام", "Cash on delivery")}</div>
    </div>
    <a class="btn btn-lg btn-block" href="${esc(whatsappOrderLink(payload))}" target="_blank" rel="noopener">${icons.whatsapp} ${T("ابعت التفاصيل على واتساب", "Send details on WhatsApp")}</a>
    ${MODE === "live" ? `<a class="btn btn-outline btn-block" href="track.html">${T("تتبع الطلب", "Track order")}</a>` : ""}
    <a class="link small muted" href="index.html">${T("رجوع للرئيسية", "Back to home")}</a>
  </div>`;
}
