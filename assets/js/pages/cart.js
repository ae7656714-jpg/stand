import { T } from "../i18n.js";
import { mountLayout } from "../layout.js";
import { cart, money, esc, $, $$, toast, icons, emptyState, CFG } from "../util.js";

mountLayout("cart");

const body = $("#cartBody");

function render() {
  const groups = cart.groups();
  if (!groups.length) {
    body.innerHTML = `<div class="card">${emptyState(T("السلة فاضية", "Your cart is empty"), T("لسه مضفتش حاجة — اتفرج على الشركاء واختار اللي يعجبك", "Browse the stands and pick something you like"))}
      <div class="center" style="padding-bottom:24px"><a class="btn" href="stands.html">${T("اتفرج على الشركاء", "Browse stands")}</a></div></div>`;
    return;
  }
  const subtotal = cart.subtotal();
  const shipping = Number(CFG.shippingFlat || 0);
  const total = subtotal + shipping;

  body.innerHTML = `
  <div class="cart-layout">
    <div class="stack">
      ${groups.map((g) => `
        <div class="card">
          <div class="panel-head" style="padding:12px 14px">
            <a class="cart-store-head" href="stands.html">${icons.store}<span>${esc(g.store_name || T("شريك", "Stand"))}</span></a>
          </div>
          <div class="stack" style="gap:0">
            ${g.items.map((i) => `
              <div class="cart-item">
                <img src="${esc(i.image_url || "")}" alt="">
                <div class="grow">
                  <a class="name" href="product.html?id=${encodeURIComponent(i.product_id)}">${esc(i.title)}</a>
                  <div class="variant">${esc([i.size, i.color].filter(Boolean).join(" · ") || "")}</div>
                  <div class="row" style="gap:12px;margin-top:8px">
                    <div class="qty" data-key="${esc(i.key)}">
                      <button type="button" data-step="-1">−</button><span>${i.qty}</span><button type="button" data-step="1">+</button>
                    </div>
                    <button class="link-danger" data-remove="${esc(i.key)}">${T("شيل", "Remove")}</button>
                  </div>
                </div>
                <div class="line-total">${money(i.price * i.qty)}</div>
              </div>`).join("")}
          </div>
        </div>`).join("")}
      <a class="btn btn-ghost" href="stands.html" style="align-self:flex-start">${icons.arrow} ${T("كمل تسوق", "Continue shopping")}</a>
    </div>

    <div class="card card-pad summary">
      <h3>${T("ملخص الطلب", "Order summary")}</h3>
      <div class="summary-row"><span>${T("المنتجات", "Items")} (${cart.count()})</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>${T("الشحن", "Shipping")}</span><span>${shipping ? money(shipping) : T("مجاني", "Free")}</span></div>
      <div class="summary-row total"><span>${T("الإجمالي", "Total")}</span><span>${money(total)}</span></div>
      <a class="btn btn-lg btn-block" href="checkout.html">${T("إتمام الطلب", "Checkout")}</a>
      <div class="summary-note">${icons.check}<span>${T("الدفع عند الاستلام. لو السلة فيها أكتر من شريك، كل شريك بيستلم طلبه لوحده.", "Cash on delivery. A multi-stand cart is split into one order per stand.")}</span></div>
    </div>
  </div>`;

  $$("[data-step]").forEach((b) => b.addEventListener("click", () => {
    const key = b.closest(".qty").dataset.key;
    const item = cart.all().find((x) => x.key === key);
    if (!item) return;
    cart.setQty(key, item.qty + Number(b.dataset.step));
    render();
  }));
  $$("[data-remove]").forEach((b) => b.addEventListener("click", () => {
    cart.remove(b.dataset.remove);
    toast(T("اتشال من السلة", "Removed"));
    render();
  }));
}

render();
