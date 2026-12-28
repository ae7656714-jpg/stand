/* ==========================================================================
   اللغة: عربي (افتراضي) + إنجليزي — نفس الصفحة، اتجاه وكل النصوص
   ========================================================================== */
export const LANG = localStorage.getItem("stand.lang") || "ar";
export const isAr = LANG === "ar";
export const T = (ar, en) => (isAr ? ar : (en === undefined ? ar : en));

export function setLang(l) {
  if (l === LANG) return;
  localStorage.setItem("stand.lang", l);
  location.reload();
}

/* يترجم العناصر الثابتة في الـ HTML: <span data-ar="..." data-en="..."> */
export function initI18n() {
  const html = document.documentElement;
  html.lang = LANG;
  html.dir = isAr ? "rtl" : "ltr";
  html.classList.toggle("lang-en", !isAr);
  document.querySelectorAll("[data-ar]").forEach((el) => {
    const v = isAr ? el.dataset.ar : (el.dataset.en ?? el.dataset.ar);
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      if (el.dataset.arPh || el.dataset.enPh) el.placeholder = isAr ? el.dataset.arPh : (el.dataset.enPh || el.dataset.arPh);
      else el.value = v;
    } else if (v && v.includes("|")) {
      el.innerHTML = v.split("|").map((x) => x.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))).join("<br>");
    } else {
      el.textContent = v;
    }
  });
  document.querySelectorAll("[data-aria-ar]").forEach((el) => {
    el.setAttribute("aria-label", isAr ? el.dataset.ariaAr : (el.dataset.ariaEn || el.dataset.ariaAr));
  });
  const titleEl = document.querySelector("title[data-ar]");
  if (titleEl) document.title = isAr ? titleEl.dataset.ar : (titleEl.dataset.en || titleEl.dataset.ar);
  document.querySelectorAll("[data-ar-ph]").forEach((el) => {
    el.placeholder = isAr ? el.dataset.arPh : (el.dataset.enPh || el.dataset.arPh);
  });
}

export const langSwitchHtml = () => `
  <div class="lang-switch" role="group" aria-label="Language">
    <button data-lang="ar" class="${isAr ? "active" : ""}">ع</button>
    <button data-lang="en" class="${isAr ? "" : "active"}">EN</button>
  </div>`;

export function bindLangSwitch(root = document) {
  root.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
}

/* أسماء البيانات: بنستخدم الاسم الإنجليزي لو متاح واللغة إنجليزي */
export const nameOf = (obj, arKey = "name", enKey = "name_en") =>
  (!isAr && obj && obj[enKey]) ? obj[enKey] : (obj ? obj[arKey] : "");
