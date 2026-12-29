import { db, MODE } from "../db.js";
import { mountLayout } from "../layout.js";
import { T, isAr } from "../i18n.js";
import { cart, money, esc, $, toast, icons, CFG, itemTitle, sizeLabel, colorLabel, localOrderNumber, errText } from "../util.js";
import { whatsappOrderLink, sendEmailCopy } from "../notify.js";

mountLayout("");

const form = $("#checkoutForm");

/* المحافظات من إعدادات الموقع — مكان واحد */
(function fillCities() {
  const sel = $("#city");
  const cities = (CFG.serviceCities && CFG.serviceCities.length) ? CFG.serviceCities : [{ ar: "القاهرة", en: "Cairo" }];
  sel.innerHTML = `<option value="">${T("اختار", "Select")}</option>` +
    cities.map((c) => `<option value="${isAr ? c.ar : c.en}" data-ar="${c.ar}" data-en="${c.en}">${isAr ? c.ar : c.en}</option>`).join("");
})();
if (MODE === "error") {
  const box = $("#checkoutForm");
  if (box) {
    box.outerHTML = `<div class="card card-pad" style="max-width:560px;margin:0 auto;display:grid;gap:10px">
      <h2 style="font-size:19px">${T("مش قادرين نسجل الطلب دلوقتي", "We can't place the order right now")}</h2>
      <p class="muted small" style="margin:0">${T("في مشكلة في الاتصال بقاعدة البيانات، والطلب مش هيتسجل لو كملت من هنا. ابعتلنا طلبك على واتساب وهنكمله معاك.", "The database connection is down and the order can't be saved from here. Send us your order on WhatsApp and we'll finish it with you.")}</p>
      <a class="btn btn-lg btn-block" href="https://wa.me/${String(CFG.adminWhatsapp || "").replace(/\D/g, "")}" target="_blank" rel="noopener">${icons.whatsapp} ${T("ابعت الطلب على واتساب", "Send the order on WhatsApp")}</a>
      <a class="btn btn-outline btn-block" href="cart.html">${T("رجوع للسلة", "Back to cart")}</a>
    </div>`;
  }
}

const summary = $("#summary");

function renderSummary() {
  const groups = cart.groups();
  const subtotal = cart.subtotal();
  const shipping = Number(CFG.shippingFlat || 0);
  summary.innerHTML = `
    <div class="card card-pad" style="display:grid;gap:12px">
      <h3>${T("ملخص الطلب", "Order summary")}</h3>
      ${groups.map((g) => `
        <div style="display:grid;gap:8px">
          <div class="tiny muted">${esc(g.store_name || T("شريك", "Stand"))}</div>
          ${g.items.map((i) => `
            <div class="mini-item">
              <img src="${esc(i.image_url || "")}" alt="">
              <div class="t"><div>${esc(itemTitle(i))}</div><div class="tiny muted">${esc([sizeLabel(i.size), colorLabel(i.color)].filter(Boolean).join(" · "))} · ${i.qty} ${T("قطعة", "pcs")}</div></div>
              <div class="small bold nowrap">${money(i.price * i.qty)}</div>
            </div>`).join("")}
        </div>`).join("")}
      <hr class="divider">
      <div class="summary-row"><span>${T("المنتجات", "Items")}</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>${T("الشحن", "Shipping")}</span><span>${shipping ? money(shipping) : T("مجاني", "Free")}</span></div>
      <div class="summary-row total"><span>${T("الإجمالي", "Total")}</span><span>${money(subtotal + shipping)}</span></div>
      <button class="btn btn-lg btn-block" type="submit" id="submitBtn">${T("تأكيد الطلب", "Place order")}</button>
      <div class="summary-note">${icons.whatsapp}<span>${T("بعد التأكيد هيتبعت رسالة واتساب فيها تفاصيل الطلب، والطلب بيتسجل في النظام.", "After confirming, the order is saved and sent to us on WhatsApp.")}</span></div>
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
    toast(T("كمّل بيانات التوصيل الأول", "Fill in the delivery details"), "err");
    return;
  }
  if (!/^0?1[0-9]{9}$/.test(customer.phone.replace(/\s/g, ""))) {
    toast(T("رقم الموبايل مش صحيح", "Phone number looks wrong"), "err");
    return;
  }

  // نفتح تاب واتساب من دلوقتي (قبل أي await) علشان المتصفح ميمنعوش
  const waTab = window.open("", "_blank");

  btn.disabled = true;
  btn.textContent = T("بنسجل الطلب…", "Placing order…");
  try {
    const groups = cart.groups();
    const created = [];
    for (const g of groups) {
      const items = g.items.map((i) => ({ title: i.title, price: Number(i.price), qty: i.qty, size: i.size, color: i.color }));
      if (MODE === "live") {
        const res = await db.createOrder({
          storeId: g.store_id,
          customer,
          notes,
          items: g.items.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size, color: i.color, price: i.price, title: i.title, image_url: i.image_url }))
        });
        created.push({ order_number: res.order_number, total: Number(res.total), store_name: g.store_name, items });
      } else {
        /* وضع واتساب بس: مفيش داتابيز — بنجهز الطلب ونبعته على واتساب */
        const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
        created.push({ order_number: localOrderNumber(), total, store_name: g.store_name, items });
      }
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
    toast(T("حصلت مشكلة في تسجيل الطلب", "Could not place the order") + ": " + (errText(err)), "err");
    btn.disabled = false;
    btn.textContent = T("تأكيد الطلب", "Place order");
  }
});
