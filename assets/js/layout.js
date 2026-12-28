/* ==========================================================================
   الهيدر والفوتر والشريط السفلي
   ========================================================================== */
import { CFG, icons, cart, $$ } from "./util.js";
import { MODE } from "./db.js";

const NAV = [
  { key: "home", href: "index.html", label: "الرئيسية" },
  { key: "products", href: "products.html", label: "المنتجات" },
  { key: "stands", href: "stands.html", label: "المتاجر" },
  { key: "areas", href: "areas.html", label: "المناطق" },
  { key: "offers", href: "offers.html", label: "العروض" }
];

export function mountLayout(active = "") {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="Stand">
        <img class="mark" src="assets/img/logo-badge.png" alt="Stand">
        <span class="word">Stand<span>.</span></span>
      </a>
      <nav class="nav">
        ${NAV.map((n) => `<a href="${n.href}" data-nav="${n.key}">${n.label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="products.html" aria-label="بحث">${icons.search}</a>
        <a class="icon-btn" href="cart.html" aria-label="السلة">
          ${icons.cart}<span class="cart-count empty" data-cart-count>0</span>
        </a>
        <a class="icon-btn" href="admin.html" aria-label="لوحة التحكم" title="لوحة التحكم">${icons.lock}</a>
      </div>
    </div>`;

  const bottom = document.createElement("nav");
  bottom.className = "bottom-nav";
  bottom.innerHTML = `
    <a href="index.html" data-nav="home">${icons.home}<span>الرئيسية</span></a>
    <a href="stands.html" data-nav="stands">${icons.store}<span>المتاجر</span></a>
    <a href="offers.html" data-nav="offers">${icons.tag}<span>العروض</span></a>
    <a href="cart.html" data-nav="cart">${icons.cart}<span>السلة</span><span class="dot hidden" data-cart-dot></span></a>`;

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap footer-inner">
      <div class="footer-brand">
        <img src="assets/img/logo-wordmark-white.png" alt="Stand">
        <p>ستاند — سوق ستاندات الملابس. اطلب من الستاند اللي بتحبه، والدفع عند الاستلام.</p>
      </div>
      <div>
        <h4>Shop</h4>
        <a href="products.html">كل المنتجات</a>
        <a href="offers.html">العروض والخصومات</a>
        <a href="stands.html">دليل المتاجر</a>
        <a href="areas.html">تسوق بالمنطقة</a>
      </div>
      <div>
        <h4>Help</h4>
        <a href="track.html">تتبع طلبك</a>
        <a href="cart.html">سلة المشتريات</a>
        <a href="https://wa.me/${(CFG.adminWhatsapp || "").replace(/\D/g, "")}" target="_blank" rel="noopener">تواصل معنا</a>
      </div>
      <div>
        <h4>Admin</h4>
        <a href="admin.html">دخول لوحة التحكم</a>
        <a href="SETUP.md">دليل التشغيل</a>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} Stand — جميع الحقوق محفوظة.</span>
      <span>الدفع عند الاستلام · شحن لكل المحافظات</span>
    </div>`;

  document.body.prepend(header);
  document.body.appendChild(bottom);
  document.body.appendChild(footer);
  document.body.classList.add("has-bottom-nav");

  if (MODE === "demo") {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.innerHTML = "نسخة تجريبية — البيانات في المتصفح. لربط الداتابيز شوف <b>SETUP.md</b>.";
    document.body.prepend(bar);
  }

  $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === active));
  refreshCartBadge();
  document.addEventListener("cart:change", refreshCartBadge);
}

export function refreshCartBadge() {
  const n = cart.count();
  $$("[data-cart-count]").forEach((el) => {
    el.textContent = n;
    el.classList.toggle("empty", n === 0);
  });
  $$("[data-cart-dot]").forEach((el) => el.classList.toggle("hidden", n === 0));
}
