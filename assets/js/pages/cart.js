import { mountLayout } from "../layout.js";
import { cart, money, esc, $, $$, toast, icons, emptyState, CFG } from "../util.js";

mountLayout("cart");

const body = $("#cartBody");

function render() {
  const groups = cart.groups();
  if (!groups.length) {
    body.innerHTML = `<div class="card">${emptyState("السلة فاضية", "لسه مضفتش حاجة — اتفرج على المتاجر واختار اللي يعجبك")}
      <div class="center" style="padding-bottom:24px"><a class="btn" href="stands.html">اتفرج على المتاجر</a></div></div>`;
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
            <a class="cart-store-head" href="stands.html">${icons.store}<span>${esc(g.store_name || "متجر")}</span></a>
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
                    <button class="link-danger" data-remove="${esc(i.key)}">شيل</button>
                  </div>
                </div>
                <div class="line-total">${money(i.price * i.qty)}</div>
              </div>`).join("")}
          </div>
        </div>`).join("")}
      <a class="btn btn-ghost" href="stands.html" style="align-self:flex-start">${icons.arrow} كمل تسوق</a>
    </div>

    <div class="card card-pad summary">
      <h3>ملخص الطلب</h3>
      <div class="summary-row"><span>المنتجات (${cart.count()})</span><span>${money(subtotal)}</span></div>
      <div class="summary-row"><span>الشحن</span><span>${shipping ? money(shipping) : "مجاني"}</span></div>
      <div class="summary-row total"><span>الإجمالي</span><span>${money(total)}</span></div>
      <a class="btn btn-lg btn-block" href="checkout.html">إتمام الطلب</a>
      <div class="summary-note">${icons.check}<span>الدفع عند الاستلام. لو السلة فيها أكتر من متجر، كل متجر بيستلم طلبه لوحده.</span></div>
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
    toast("اتشال من السلة");
    render();
  }));
}

render();
