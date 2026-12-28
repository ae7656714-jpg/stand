import { db } from "../db.js";
import { mountLayout } from "../layout.js";
import { cart, money, esc, $, toast, icons, CFG } from "../util.js";
import { whatsappOrderLink, sendEmailCopy } from "../notify.js";

mountLayout("");

const form = $("#checkoutForm");
const summary = $("#summary");

function renderSummary() {
  const groups = cart.groups();
  const subtotal = cart.subtotal();
  const shipping = Number(CFG.shippingFlat || 0);
  summary.innerHTML = `
    <div class="card card-pad" style="display:grid;gap:12px">
      <h3>ملخص الطلب</h3>
      ${groups.map((g) => `
        <div style="display:grid;gap:8px">
          <div class="tiny muted">${esc(g.store_name || "متجر")}</div>
          ${g.items.map((i) => `
            <div class="mini-item">
              <img src="${esc(i.image_url || "")}" alt="">
              <div class="t"><div>${esc(i.title)}</div><div class="tiny muted">${esc([i.size, i.color].filter(Boolean).join(" · "))} · ${i.qty} قطعة</div></div>
              <div class="small bold nowrap">${money(i.price * i.qty)}</div>
            </div>`).join("")}
        </div>`).join("")}
      <hr class="divider">
      <div class="summary-row"><span>المنتجات</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>الشحن</span><span>${shipping ? money(shipping) : "مجاني"}</span></div>
      <div class="summary-row total"><span>الإجمالي</span><span>${money(subtotal + shipping)}</span></div>
      <button class="btn btn-lg btn-block" type="submit" id="submitBtn">تأكيد الطلب</button>
      <div class="summary-note">${icons.whatsapp}<span>بعد التأكيد هيتبعت لك/لينا رسالة واتساب فيها تفاصيل الطلب، والطلب بيتسجل في النظام.</span></div>
    </div>`;
}

if (!cart.count()) {
  location.replace("cart.html");
} else {
  renderSummary();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#submitBtn");
  const customer = {
    name: $("#name").value.trim(),
    phone: $("#phone").value.trim(),
    city: $("#city").value,
    area: $("#area").value.trim(),
    address: $("#address").value.trim()
  };
  const notes = $("#notes").value.trim();

  if (!customer.name || !customer.phone || !customer.city || !customer.address) {
    toast("كمّل بيانات التوصيل الأول", "err");
    return;
  }
  if (!/^0?1[0-9]{9}$/.test(customer.phone.replace(/\s/g, ""))) {
    toast("رقم الموبايل مش صحيح", "err");
    return;
  }

  // نفتح تاب واتساب من دلوقتي (قبل أي await) علشان المتصفح ميمنعوش
  const waTab = window.open("", "_blank");

  btn.disabled = true;
  btn.textContent = "بنسجل الطلب…";
  try {
    const groups = cart.groups();
    const created = [];
    for (const g of groups) {
      const res = await db.createOrder({
        storeId: g.store_id,
        customer,
        notes,
        items: g.items.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size, color: i.color, price: i.price, title: i.title, image_url: i.image_url }))
      });
      created.push({
        order_number: res.order_number,
        total: Number(res.total),
        store_name: g.store_name,
        items: g.items.map((i) => ({ title: i.title, price: Number(i.price), qty: i.qty, size: i.size, color: i.color }))
      });
    }

    const payload = {
      customer,
      notes,
      orders: created,
      total: created.reduce((s, o) => s + o.total, 0)
    };

    const link = whatsappOrderLink(payload);
    if (waTab) waTab.location.href = link;
    else window.open(link, "_blank");

    sessionStorage.setItem("stand.lastOrder", JSON.stringify(payload));
    sendEmailCopy(payload); // في الخلفية — مش بنوقف الطلب عليها
    cart.clear();
    location.href = "order.html";
  } catch (err) {
    if (waTab) waTab.close();
    console.error(err);
    toast("حصلت مشكلة في تسجيل الطلب: " + (err.message || ""), "err");
    btn.disabled = false;
    btn.textContent = "تأكيد الطلب";
  }
});
