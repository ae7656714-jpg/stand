/* ==========================================================================
   أدوات مشتركة: تنسيق، سلة، تنبيهات، أيقونات
   ========================================================================== */
export const CFG = window.STAND_CONFIG || {};

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const money = (n) => {
  const v = Number(n || 0);
  const s = Number.isInteger(v) ? v.toLocaleString("en-US") : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ar = (localStorage.getItem("stand.lang") || "ar") === "ar";
  return `${s} ${ar ? (CFG.currency || "ج.م") : (CFG.currencyEn || "EGP")}`;
};

export const param = (k) => new URLSearchParams(location.search).get(k);

export const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const loc = isAr ? "ar-EG-u-nu-latn" : "en-GB";
  return d.toLocaleDateString(loc, { day: "numeric", month: isAr ? "long" : "short", year: "numeric" }) +
    " · " + d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
};

export const itemTitle = (i) => (!isAr && i && i.title_en) ? i.title_en : (i ? (i.title || "") : "");
export const orderStore = (o) => (!isAr && o && o.store_name_en) ? o.store_name_en : (o ? (o.store_name || "") : "");

export const fmtDateShort = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString(isAr ? "ar-EG-u-nu-latn" : "en-GB", { day: "2-digit", month: "2-digit" });
};

/* --------------------------------------------------------------- ألوان */
export const COLOR_HEX = {
  "أسود": "#16130F", "أبيض": "#FFFFFF", "بيج": "#E4D3BC", "كريمي": "#F3EAD9",
  "رمادي": "#9A9A9A", "رمادي غامق": "#4A4A4A", "بني": "#7A5230", "كحلي": "#22304A",
  "أزرق": "#3B6EA5", "أزرق فاتح": "#A9C8E0", "أخضر": "#3F6B4F", "زيتي": "#6B6B45",
  "أحمر": "#A32E2E", "نبيتي": "#6B1F2A", "وردي": "#D99AA6", "موف": "#7A5A8A",
  "أصفر": "#D9B23A", "ذهبي": "#C9A227", "فضي": "#C8C8C8", "برتقالي": "#C46A2A",
  "تركواز": "#2E8B8B", "لبني": "#8FB4D9"
};
export const colorHex = (name) => COLOR_HEX[name] || "#D8D2C8";

/* --------------------------------------------------------------- سلة */
const CART_KEY = "stand.cart.v1";

export const cart = {
  all() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { return []; }
  },
  save(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:change"));
  },
  add(item) {
    const items = cart.all();
    const key = `${item.product_id}|${item.size || ""}|${item.color || ""}`;
    const found = items.find((i) => i.key === key);
    if (found) found.qty += item.qty || 1;
    else items.push({ ...item, key, qty: item.qty || 1 });
    cart.save(items);
  },
  setQty(key, qty) {
    let items = cart.all();
    if (qty <= 0) items = items.filter((i) => i.key !== key);
    else items = items.map((i) => (i.key === key ? { ...i, qty } : i));
    cart.save(items);
  },
  remove(key) { cart.save(cart.all().filter((i) => i.key !== key)); },
  clear() { cart.save([]); },
  count() { return cart.all().reduce((s, i) => s + (i.qty || 0), 0); },
  subtotal() { return cart.all().reduce((s, i) => s + Number(i.price || 0) * (i.qty || 0), 0); },
  groups() {
    const map = new Map();
    for (const i of cart.all()) {
      if (!map.has(i.store_id)) map.set(i.store_id, { store_id: i.store_id, store_name: i.store_name, items: [] });
      map.get(i.store_id).items.push(i);
    }
    return Array.from(map.values());
  }
};

/* ------------------------------------------------------------- تنبيهات */
let toastHost;
export const itemsCount = (n) => (isAr ? `${n} منتج` : `${n} ${Number(n) === 1 ? "item" : "items"}`);
export const standsCount = (n) => (isAr
  ? `${n} ${Number(n) === 1 ? "شريك" : Number(n) === 2 ? "شريكين" : Number(n) >= 3 && Number(n) <= 10 ? "شركاء" : "شريك"}`
  : `${n} ${Number(n) === 1 ? "stand" : "stands"}`);

export function toast(msg, type = "") {
  if (!toastHost) {
    toastHost = document.createElement("div");
    toastHost.className = "toast-host";
    document.body.appendChild(toastHost);
  }
  const modalOpen = !!document.querySelector(".modal-backdrop.open");
  toastHost.classList.toggle("above-modal", modalOpen);
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  toastHost.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; }, 2300);
  setTimeout(() => el.remove(), 2700);
}

/* ------------------------------------------------------------- أيقونات */
const svg = (path, extra = "") =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${path}</svg>`;

export const icons = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  cart: svg('<path d="M6 6h15l-1.6 9H7.3L6 6Z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>'),
  home: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'),
  store: svg('<path d="M4 9h16l-1-5H5L4 9Z"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>'),
  close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  minus: svg('<path d="M5 12h14"/>'),
  trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  edit: svg('<path d="M4 20h4L20 8l-4-4L4 16v4Z"/>'),
  check: svg('<path d="m4 12.5 5 5L20 6.5"/>'),
  box: svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  tag: svg('<path d="M20 12.5 12.5 20 3 10.5V3h7.5L20 12.5Z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),
  users: svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M17 6.2A3 3 0 0 1 17 12"/>'),
  whatsapp: svg('<path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.5a8.4 8.4 0 1 1 15.5-4.4Z"/><path d="M8.8 8.4c.2 3 2.2 5 5.2 5.3"/>'),
  arrow: svg('<path d="M14 6l-6 6 6 6"/>'),
  chevron: svg('<path d="m9 6 6 6-6 6"/>'),
  pin: svg('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>'),
  phone: svg('<path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3Z"/>'),
  logout: svg('<path d="M15 4h4v16h-4"/><path d="M11 8 7 12l4 4M7 12h9"/>'),
  lock: svg('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-4 4 3 3-2 4 3"/>'),
  filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>')
};

/* ------------------------------------------------------- عناصر واجهة */
export function setActiveNav(page) {
  $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === page));
}

import { T, isAr } from "./i18n.js";

const CITY_EN = { "القاهرة": "Cairo", "الجيزة": "Giza" };
export const cityLabel = (c) => (isAr ? c : (CITY_EN[c] || c));
const COLOR_EN = { "أبيض": "White", "أسود": "Black", "أحمر": "Red", "أزرق": "Blue", "أخضر": "Green", "أصفر": "Yellow", "بني": "Brown", "بيج": "Beige", "رمادي": "Grey", "رمادي غامق": "Dark grey", "كحلي": "Navy", "نبيتي": "Burgundy", "وردي": "Pink", "ذهبي": "Gold", "فضي": "Silver", "سماوي": "Sky blue", "متعدد": "Multi", "أزرق فاتح": "Light blue", "برتقالي": "Orange", "أرجواني": "Purple" };
export const colorLabel = (x) => (isAr ? x : (COLOR_EN[x] || x));
const SIZE_EN = { "مقاس واحد": "One size", "2-3 سنين": "2–3 yrs", "3-4 سنين": "3–4 yrs", "4-5 سنين": "4–5 yrs", "5-6 سنين": "5–6 yrs", "6-7 سنين": "6–7 yrs" };
export const sizeLabel = (x) => (isAr ? x : (SIZE_EN[x] || x));

export function statusBadge(status) {
  const map = {
    new: [T("جديد", "New"), "badge-new"],
    confirmed: [T("تم التأكيد", "Confirmed"), "badge-confirmed"],
    shipped: [T("تم الشحن", "Shipped"), "badge-shipped"],
    delivered: [T("تم التسليم", "Delivered"), "badge-delivered"],
    cancelled: [T("ملغي", "Cancelled"), "badge-cancelled"]
  };
  const [label, cls] = map[status] || [status, ""];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}
export const STATUS_LABEL = {
  get new() { return T("جديد", "New"); },
  get confirmed() { return T("تم التأكيد", "Confirmed"); },
  get shipped() { return T("تم الشحن", "Shipped"); },
  get delivered() { return T("تم التسليم", "Delivered"); },
  get cancelled() { return T("ملغي", "Cancelled"); }
};

/* رابط واتساب برسالة مجهزة */
export const errText = (err) => {
  const msg = String((err && err.message) || "");
  if (msg.includes("DATABASE_UNAVAILABLE")) {
    return T("مش قادرين نحمّل البيانات دلوقتي — جرّب تحديث الصفحة أو كلمنا على واتساب",
             "We can't load the data right now — refresh the page or contact us on WhatsApp");
  }
  return msg;
};

export function localOrderNumber() {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, "0");
  const day = `${String(d.getFullYear()).slice(2)}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;
  const seq = (Number(localStorage.getItem("stand.orderSeq")) || 0) + 1;
  localStorage.setItem("stand.orderSeq", String(seq));
  return `ST-${day}-${1000 + seq}`;
}

export function waNumber(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "20" + d.slice(1);
  else if (d.length === 10 && d.startsWith("1")) d = "20" + d;
  return d;
}

export function waLink(number, text) {
  const digits = String(number || "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function emptyState(title, sub = "") {
  return `<div class="empty-state"><div class="ic">${icons.box}</div><div><div class="bold">${esc(title)}</div>${sub ? `<div class="small">${esc(sub)}</div>` : ""}</div></div>`;
}
