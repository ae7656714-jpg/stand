/* ==========================================================================
   الهيدر والفوتر والشريط السفلي — بيتحقنوا في كل صفحة
   ========================================================================== */
import { CFG, icons, cart, $$ } from "./util.js";
import { MODE } from "./db.js";

const NAV = [
  { key: "home", href: "index.html", label: "الرئيسية" },
  { key: "stores", href: "stores.html", label: "المتاجر" }
];

export function mountLayout(active = "") {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="${CFG.siteName}">
        <span class="brand-mark">س</span>
        <span>${CFG.siteName}<small>STAND · CLOTHING</small></span>
      </a>
      <nav class="nav">
        ${NAV.map((n) => `<a href="${n.href}" data-nav="${n.key}">${n.label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="stores.html" aria-label="بحث">${icons.search}</a>
        <a class="icon-btn" href="cart.html" aria-label="السلة">
          ${icons.cart}
          <span class="cart-count empty" data-cart-count>0</span>
        </a>
        <a class="icon-btn" href="admin.html" aria-label="دخول الإدارة" title="دخول الإدارة">${icons.lock}</a>
      </div>
    </div>`;

  const bottom = document.createElement("nav");
  bottom.className = "bottom-nav";
  bottom.innerHTML = `
    <a href="index.html" data-nav="home">${icons.home}<span>الرئيسية</span></a>
    <a href="stores.html" data-nav="stores">${icons.store}<span>المتاجر</span></a>
    <a href="cart.html" data-nav="cart">${icons.cart}<span>السلة</span><span class="dot hidden" data-cart-dot></span></a>`;

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap footer-inner">
      <div>
        <div class="brand" style="margin-bottom:8px"><span class="brand-mark">س</span><span>${CFG.siteName}</span></div>
        <p class="small muted" style="max-width:34ch">${CFG.tagline} — كل ستاندات الملابس في مكان واحد، اطلب أونلاين والدفع عند الاستلام.</p>
      </div>
      <div>
        <h4>تسوق</h4>
        <a href="index.html">الرئيسية</a>
        <a href="stores.html">كل المتاجر</a>
        <a href="cart.html">سلة المشتريات</a>
        <a href="track.html">تتبع طلب</a>
      </div>
      <div>
        <h4>تواصل</h4>
        <a href="https://wa.me/${(CFG.adminWhatsapp || "").replace(/\D/g, "")}" target="_blank" rel="noopener">واتساب الموقع</a>
        <a href="admin.html">دخول الإدارة</a>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} ${CFG.siteName} — جميع الحقوق محفوظة.</span>
      <span>الدفع عند الاستلام · شحن لكل المحافظات</span>
    </div>`;

  document.body.prepend(header);
  document.body.appendChild(bottom);
  document.body.appendChild(footer);
  document.body.classList.add("has-bottom-nav");

  if (MODE === "demo") {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.innerHTML = "نسخة تجريبية — البيانات محفوظة في المتصفح بس. لربط قاعدة البيانات الحقيقية شوف ملف <b>SETUP.md</b> في الريبو.";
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
