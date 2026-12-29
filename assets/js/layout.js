/* ==========================================================================
   الهيدر والفوتر والشريط السفلي
   ========================================================================== */
import { CFG, icons, cart, $$ } from "./util.js";
import { MODE } from "./db.js";
import { T, langSwitchHtml, bindLangSwitch, initI18n } from "./i18n.js";

const NAV = [
  { key: "home", href: "index.html", ar: "الرئيسية", en: "Home" },
  { key: "products", href: "products.html", ar: "المنتجات", en: "Products", sub: [
      { href: "men.html", ar: "ملابس رجالي", en: "For Men" },
      { href: "women.html", ar: "ملابس حريمي", en: "For Women" },
      { href: "accessories.html", ar: "اكسسوار", en: "Accessories" }
    ] },
  { key: "stands", href: "stands.html", ar: "الشركاء", en: "Stands" },
  { key: "areas", href: "areas.html", ar: "المناطق", en: "Areas" },
];

export function mountLayout(active = "") {
  initI18n();
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="Stand">
        <img class="mark" src="assets/img/logo-badge.png" alt="Stand">
        <span class="word">Stand<span>.</span></span>
      </a>
      <nav class="nav">
        ${NAV.map((n) => n.sub ? `
          <div class="nav-item ${active === n.key ? "active" : ""}" data-nav-item="${n.key}">
            <a href="${n.href}" data-nav="${n.key}">${T(n.ar, n.en)} ${icons.chevron.replace('width="20" height="20"', 'width="13" height="13" class="caret"')}</a>
            <div class="submenu">
              ${n.sub.map((x) => `<a href="${x.href}">${T(x.ar, x.en)}</a>`).join("")}
            </div>
          </div>` : `<a href="${n.href}" data-nav="${n.key}">${T(n.ar, n.en)}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="products.html" aria-label="${T("بحث", "Search")}">${icons.search}</a>
        <a class="icon-btn" href="cart.html" aria-label="${T("السلة", "Cart")}">
          ${icons.cart}<span class="cart-count empty" data-cart-count>0</span>
        </a>
        ${langSwitchHtml()}
        <a class="icon-btn" href="admin.html" aria-label="${T("لوحة التحكم", "Admin")}" title="${T("لوحة التحكم", "Admin")}">${icons.lock}</a>
      </div>
    </div>`;

  const bottom = document.createElement("nav");
  bottom.className = "bottom-nav";
  bottom.innerHTML = `
    <a href="index.html" data-nav="home">${icons.home}<span>${T("الرئيسية", "Home")}</span></a>
    <a href="stands.html" data-nav="stands">${icons.store}<span>${T("الشركاء", "Stands")}</span></a>
    <a href="cart.html" data-nav="cart">${icons.cart}<span>${T("السلة", "Cart")}</span><span class="dot hidden" data-cart-dot></span></a>`;

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap footer-inner">
      <div class="footer-brand">
        <img src="assets/img/logo-wordmark-white.png" alt="Stand">
        <p>${T("ستاند — سوق ستاندات الملابس. اطلب من الستاند اللي بتحبه، والدفع عند الاستلام.", "Stand — the marketplace for local clothing stands. Order online, pay cash on delivery.")}</p>
      </div>
      <div>
        <h4>Shop</h4>
        <a href="products.html">${T("كل المنتجات", "All products")}</a>
        <a href="stands.html">${T("دليل الشركاء", "Stands A–Z")}</a>
        <a href="areas.html">${T("تسوق بالمنطقة", "Shop by area")}</a>
      </div>
      <div>
        <h4>Help</h4>
        <a href="track.html">${T("تتبع طلبك", "Track your order")}</a>
        <a href="cart.html">${T("سلة المشتريات", "Cart")}</a>
        <a href="https://wa.me/${(CFG.adminWhatsapp || "").replace(/\D/g, "")}" target="_blank" rel="noopener">${T("تواصل معنا", "Contact us")}</a>
      </div>
      <div>
        <h4>Admin</h4>
        <a href="admin.html">${T("دخول لوحة التحكم", "Admin login")}</a>
        <a href="SETUP.md">${T("دليل التشغيل", "Setup guide")}</a>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} Stand — ${T("جميع الحقوق محفوظة.", "All rights reserved.")}</span>
      <span>${T("الدفع عند الاستلام · شحن لكل المحافظات", "Cash on delivery · Shipping nationwide")}</span>
    </div>`;

  document.body.prepend(header);
  document.body.appendChild(bottom);
  document.body.appendChild(footer);
  document.body.classList.add("has-bottom-nav");

  if (MODE === "error") {
    const bar = document.createElement("div");
    bar.className = "demo-bar";
    bar.style.background = "var(--red)";
    bar.innerHTML = T(
      "مش قادرين نوصل بالداتابيز دلوقتي — الطلبات مش هتتسجل. كلمنا على واتساب.",
      "We can't reach the database right now — orders can't be saved. Please contact us on WhatsApp."
    ) + ` <a href="https://wa.me/${String(CFG.adminWhatsapp || "").replace(/\D/g, "")}" target="_blank" rel="noopener" style="text-decoration:underline">${T("واتساب", "WhatsApp")}</a>`;
    header.insertAdjacentElement("afterend", bar);
  }

  bindLangSwitch(header);
  header.querySelectorAll(".nav-item").forEach((it) => {
    it.querySelector("a").addEventListener("click", (e) => {
      if (window.matchMedia("(hover: none)").matches) {
        e.preventDefault();
        it.classList.toggle("open");
      }
    });
  });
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
