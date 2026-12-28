/* ==========================================================================
   لوحة تحكم الإدارة: المتاجر · المنتجات · الطلبات
   ========================================================================== */
import { db, MODE, CATS } from "../db.js";
import {
  $, $$, esc, money, toast, icons, statusBadge, STATUS_LABEL,
  fmtDate, emptyState, CFG, colorHex
} from "../util.js";

const app = $("#app");
const state = { user: null, tab: "overview", stores: [], products: [], orders: [] };

/* ------------------------------------------------------------------ دخول */
function renderLogin() {
  app.innerHTML = `
  <div class="auth-wrap">
    <div class="card auth-card">
      <div class="auth-logo"><span class="brand-mark" style="width:50px;height:50px;border-radius:15px;font-size:23px">س</span></div>
      <div class="center">
        <h1>لوحة تحكم ستاند</h1>
        <p class="muted small">دخول صاحب الموقع فقط</p>
      </div>
      <form id="loginForm" class="stack">
        <div class="field"><label for="email">الإيميل</label><input class="input" id="email" type="email" required autocomplete="username" dir="ltr" style="text-align:left"></div>
        <div class="field"><label for="password">الباسورد</label><input class="input" id="password" type="password" required autocomplete="current-password" dir="ltr" style="text-align:left"></div>
        <button class="btn btn-block btn-lg" type="submit" id="loginBtn">دخول</button>
        <div id="loginMsg"></div>
      </form>
      ${MODE === "demo" ? `<p class="small muted center">وضع تجريبي — ادخل بـ <b dir="ltr">admin@stand.demo</b> / <b dir="ltr">123456</b></p>` : ""}
      <a class="small muted center" href="index.html">رجوع للموقع</a>
    </div>
  </div>`;

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn");
    btn.disabled = true;
    btn.textContent = "بندخل…";
    $("#loginMsg").innerHTML = "";
    try {
      const user = await db.signIn($("#email").value, $("#password").value);
      if (user.role !== "admin") {
        $("#loginMsg").innerHTML = `<div class="field-error">الحساب ده مش حساب إدارة. راجع خطوة ترقية الحساب في ملف SETUP.md.</div>`;
        btn.disabled = false; btn.textContent = "دخول";
        return;
      }
      state.user = user;
      renderShell();
    } catch (err) {
      $("#loginMsg").innerHTML = `<div class="field-error">${esc(err.message || "مشكلة في الدخول")}</div>`;
      btn.disabled = false; btn.textContent = "دخول";
    }
  });
}

/* ------------------------------------------------------------------ الهيكل */
function renderShell() {
  app.innerHTML = `
  <div class="row-between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px">
    <div>
      <h1 style="font-size:22px">لوحة التحكم</h1>
      <div class="small muted" dir="ltr" style="text-align:start">${esc(state.user.email || "")}</div>
    </div>
    <div class="row">
      <a class="btn btn-outline btn-sm" href="index.html" target="_blank">فتح الموقع</a>
      <button class="btn btn-sm" id="logoutBtn">${icons.logout} خروج</button>
    </div>
  </div>
  <div class="admin-shell">
    <aside class="admin-side" id="side">
      <button class="admin-nav-item" data-tab="overview">${icons.home} نظرة عامة</button>
      <button class="admin-nav-item" data-tab="stores">${icons.store} المتاجر</button>
      <button class="admin-nav-item" data-tab="areas">${icons.pin} المناطق</button>
      <button class="admin-nav-item" data-tab="products">${icons.tag} المنتجات</button>
      <button class="admin-nav-item" data-tab="orders">${icons.box} الطلبات <span class="count" id="newCount"></span></button>
    </aside>
    <div class="admin-main" id="main"></div>
  </div>`;

  $("#logoutBtn").addEventListener("click", async () => {
    await db.signOut();
    state.user = null;
    renderLogin();
  });
  $$("#side [data-tab]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  setTab("overview");
}

async function setTab(tab) {
  state.tab = tab;
  $$("#side [data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  const main = $("#main");
  main.innerHTML = `<div class="skel" style="height:160px"></div>`;
  try {
    if (tab === "overview") await renderOverview();
    if (tab === "stores") await renderStores();
    if (tab === "areas") await renderAreas();
    if (tab === "products") await renderProducts();
    if (tab === "orders") await renderOrders();
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="card">${emptyState("حصلت مشكلة", err.message || "")}</div>`;
  }
  updateNewCount();
}

async function updateNewCount() {
  try {
    const orders = await db.listOrders();
    const n = orders.filter((o) => o.status === "new").length;
    const el = $("#newCount");
    if (el) { el.textContent = n || ""; el.style.display = n ? "" : "none"; }
  } catch {}
}

/* --------------------------------------------------------------- نظرة عامة */
async function renderOverview() {
  const [s, orders] = await Promise.all([db.stats(), db.listOrders()]);
  const latest = orders.slice(0, 5);
  $("#main").innerHTML = `
    <div class="stats-grid">
      <div class="card stat"><span class="label">المتاجر</span><span class="value">${s.stores}</span><span class="sub">ستاند مسجل</span></div>
      <div class="card stat"><span class="label">المنتجات</span><span class="value">${s.products}</span><span class="sub">منتج معروض</span></div>
      <div class="card stat"><span class="label">المناطق</span><span class="value">${s.areas || 0}</span><span class="sub">منطقة نشطة</span></div>
      <div class="card stat"><span class="label">الطلبات</span><span class="value">${s.orders}</span><span class="sub">${s.newOrders} طلب جديد</span></div>
      <div class="card stat"><span class="label">إيراد مُسلَّم</span><span class="value" style="font-size:20px">${money(s.revenue)}</span><span class="sub">قيد التنفيذ: ${money(s.pendingValue)}</span></div>
    </div>

    <div class="card">
      <div class="panel-head">
        <h2>آخر الطلبات</h2>
        <button class="btn btn-outline btn-sm" data-go="orders">كل الطلبات</button>
      </div>
      ${latest.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>الطلب</th><th>العميل</th><th>المتجر</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th></tr></thead>
        <tbody>
          ${latest.map((o) => `<tr style="cursor:pointer" data-order="${esc(o.id)}">
            <td class="bold" dir="ltr" style="text-align:start">${esc(o.order_number)}</td>
            <td>${esc(o.customer_name)}<div class="tiny muted" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div></td>
            <td class="small">${esc(o.store_name || "")}</td>
            <td class="bold nowrap">${money(o.total)}</td>
            <td>${statusBadge(o.status)}</td>
            <td class="small muted nowrap">${esc(fmtDate(o.created_at))}</td>
          </tr>`).join("")}
        </tbody></table></div>` : emptyState("لسه مفيش طلبات", "أول طلب هيظهر هنا فورًا")}
    </div>

    <div class="card">
      <div class="panel-head"><h2>اختصارات</h2></div>
      <div class="panel-body row" style="flex-wrap:wrap;gap:8px">
        <button class="btn btn-sm" data-add-store>${icons.plus} متجر جديد</button>
        <button class="btn btn-sm btn-outline" data-add-product>${icons.plus} منتج جديد</button>
        <button class="btn btn-sm btn-outline" data-add-area>${icons.plus} منطقة جديدة</button>
        <a class="btn btn-sm btn-outline" href="track.html" target="_blank">صفحة تتبع الطلب</a>
        ${MODE === "demo" ? `<button class="btn btn-sm btn-danger" id="resetDemo">إعادة تعيين البيانات التجريبية</button>` : ""}
      </div>
    </div>`;

  $$("#main [data-order]").forEach((tr) => tr.addEventListener("click", () => openOrder(tr.dataset.order)));
  $$("#main [data-go]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.go)));
  $$("#main [data-add-store]").forEach((b) => b.addEventListener("click", () => openStoreForm()));
  $$("#main [data-add-product]").forEach((b) => b.addEventListener("click", () => openProductForm()));
  $$("#main [data-add-area]").forEach((b) => b.addEventListener("click", () => openAreaForm()));
  const rd = $("#resetDemo");
  if (rd) rd.addEventListener("click", () => { if (confirm("هترجع البيانات التجريبية لحالتها الأصلية. تكمل؟")) db.reset(); });
}

/* ----------------------------------------------------------------- المتاجر */
async function renderStores() {
  state.stores = await db.stores({ includeInactive: true });
  state.areas = await db.areas();
  const counts = {};
  state.products = await db.products({ includeInactive: true });
  state.products.forEach((p) => { counts[p.store_id] = (counts[p.store_id] || 0) + 1; });

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>المتاجر (${state.stores.length})</h2>
        <div class="panel-tools">
          <button class="btn btn-sm" data-add-store>${icons.plus} متجر جديد</button>
        </div>
      </div>
      ${state.stores.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>المتجر</th><th>المدينة</th><th>المنتجات</th><th>الحالة</th><th></th></tr></thead>
        <tbody>
        ${state.stores.map((s) => `<tr>
          <td><div class="cell-main"><img src="${esc(s.logo_url || s.cover_url || "")}" alt="">
            <div class="t"><div class="n">${esc(s.name)}</div><div class="s" dir="ltr">/${esc(s.slug)}</div></div></div></td>
          <td class="small">${esc([s.area, s.city].filter(Boolean).join(" · "))}</td>
          <td class="small">${counts[s.id] || 0}</td>
          <td>${s.is_active ? `<span class="badge badge-delivered">ظاهر</span>` : `<span class="badge">مخفي</span>`}</td>
          <td><div class="row-actions">
            <button class="icon-btn" style="width:34px;height:34px" title="تعديل" data-edit-store="${esc(s.id)}">${icons.edit}</button>
            <button class="icon-btn" style="width:34px;height:34px" title="${s.is_active ? "إخفاء" : "إظهار"}" data-toggle-store="${esc(s.id)}">${icons.filter}</button>
            <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="حذف" data-del-store="${esc(s.id)}">${icons.trash}</button>
          </div></td>
        </tr>`).join("")}
        </tbody></table></div>` : emptyState("لسه مفيش متاجر", "اضغط «متجر جديد» وابدأ")}
    </div>`;

  $$("#main [data-add-store]").forEach((b) => b.addEventListener("click", () => openStoreForm()));
  $$("#main [data-edit-store]").forEach((b) => b.addEventListener("click", () => openStoreForm(state.stores.find((s) => s.id === b.dataset.editStore))));
  $$("#main [data-toggle-store]").forEach((b) => b.addEventListener("click", async () => {
    const s = state.stores.find((x) => x.id === b.dataset.toggleStore);
    await db.saveStore({ ...s, is_active: !s.is_active });
    toast(s.is_active ? "المتجر اتخفي" : "المتجر بقى ظاهر", "ok");
    renderStores();
  }));
  $$("#main [data-del-store]").forEach((b) => b.addEventListener("click", async () => {
    const s = state.stores.find((x) => x.id === b.dataset.delStore);
    if (!confirm(`هتحذف «${s.name}» وكل منتجاته. متأكد؟`)) return;
    await db.deleteStore(s.id);
    toast("المتجر اتحذف", "ok");
    renderStores();
  }));
}

function openStoreForm(store) {
  const s = store || { name: "", name_en: "", slug: "", city: "", area: "", area_slug: (state.areas && state.areas[0] && state.areas[0].slug) || "", phone: "", whatsapp: "", description: "", cover_url: "", logo_url: "", is_active: true };
  const isNew = !store;
  const { close } = openModal({
    title: isNew ? "متجر جديد" : "تعديل المتجر",
    body: `
      <div class="form-grid">
        <div class="field"><label>اسم المتجر *</label><input class="input" id="f_name" value="${esc(s.name)}" placeholder="مثال: ستاند نور"></div>
        <div class="form-grid two">
          <div class="field"><label>الاسم بالإنجليزي (لدليل A-Z)</label><input class="input" id="f_name_en" value="${esc(s.name_en || "")}" dir="ltr" style="text-align:left" placeholder="NOUR STAND"></div>
          <div class="field"><label>الرابط (slug)</label><input class="input" id="f_slug" value="${esc(s.slug)}" dir="ltr" style="text-align:left" placeholder="nour"><div class="field-hint">store.html?slug=…</div></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>المنطقة</label><select class="select" id="f_area_slug">${(state.areas || []).map((a) => `<option value="${esc(a.slug)}" ${a.slug === s.area_slug ? "selected" : ""}>${esc(a.name_ar)} — ${esc(a.city || "")}</option>`).join("")}</select></div>
          <div class="field"><label>المحافظة</label><input class="input" id="f_city" value="${esc(s.city || "")}" placeholder="القاهرة"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>المنطقة / الحي</label><input class="input" id="f_area" value="${esc(s.area || "")}" placeholder="مدينة نصر"></div>
          <div class="field"><label>رقم الموبايل</label><input class="input" id="f_phone" value="${esc(s.phone || "")}" dir="ltr" style="text-align:left" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="field"><label>وصف قصير</label><textarea class="textarea" id="f_desc" placeholder="بيع إيه وليه الناس تشتري منه">${esc(s.description || "")}</textarea></div>
        <div class="field"><label>صورة الغلاف</label><input class="input" id="f_cover" value="${esc(s.cover_url || "")}" dir="ltr" style="text-align:left" placeholder="لينك صورة أو ارفع من جهازك">
          <input type="file" accept="image/*" id="f_cover_file" hidden>
          <button type="button" class="btn btn-outline btn-sm" id="pickCover" style="justify-self:start">${icons.image} ارفع صورة</button>
        </div>
        <div class="field"><label>اللوجو</label><input class="input" id="f_logo" value="${esc(s.logo_url || "")}" dir="ltr" style="text-align:left" placeholder="لينك صورة اللوجو">
          <input type="file" accept="image/*" id="f_logo_file" hidden>
          <button type="button" class="btn btn-outline btn-sm" id="pickLogo" style="justify-self:start">${icons.image} ارفع لوجو</button>
        </div>
        <label class="row small" style="gap:8px"><input type="checkbox" id="f_active" ${s.is_active !== false ? "checked" : ""}> ظاهر في الموقع</label>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>إلغاء</button><button class="btn" id="saveStore">حفظ</button>`
  });

  const slug = $("#f_slug");
  if (isNew) $("#f_name").addEventListener("input", () => { if (!slug.dataset.touched) slug.value = slugify($("#f_name").value); });
  slug.addEventListener("input", () => { slug.dataset.touched = "1"; });

  const uploadTo = (inputId, targetId) => {
    $(inputId).addEventListener("click", () => $(targetId).click());
    $(targetId).addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try { $(inputId === "#pickCover" ? "#f_cover" : "#f_logo").value = await db.uploadImage(f); toast("الصورة اترفعت", "ok"); }
      catch (err) { toast("فشل رفع الصورة: " + err.message, "err"); }
    });
  };
  uploadTo("#pickCover", "#f_cover_file");
  uploadTo("#pickLogo", "#f_logo_file");

  $("[data-cancel]").addEventListener("click", close);
  $("#saveStore").addEventListener("click", async () => {
    const name = $("#f_name").value.trim();
    if (!name) { toast("اكتب اسم المتجر", "err"); return; }
    const data = {
      id: s.id, name, slug: (slug.value.trim() || slugify(name)),
      name_en: $("#f_name_en").value.trim(), city: $("#f_city").value.trim(), area: $("#f_area").value.trim(),
      area_slug: $("#f_area_slug") ? $("#f_area_slug").value : s.area_slug,
      phone: $("#f_phone").value.trim(), whatsapp: $("#f_phone").value.trim(),
      description: $("#f_desc").value.trim(), cover_url: $("#f_cover").value.trim(),
      logo_url: $("#f_logo").value.trim(), is_active: $("#f_active").checked
    };
    try {
      await db.saveStore(data);
      toast("المتجر اتحفظ ✓", "ok");
      close();
      setTab("stores");
    } catch (err) { toast("مشكلة: " + err.message, "err"); }
  });
}

const slugify = (s) =>
  String(s || "").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "store-" + Date.now().toString(36);

/* ---------------------------------------------------------------- المنتجات */
async function renderProducts() {
  if (!state.stores.length) state.stores = await db.stores({ includeInactive: true });
  const all = await db.products({ includeInactive: true });
  state.products = all;

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>المنتجات (${all.length})</h2>
        <div class="panel-tools">
          <select class="select" id="storeFilter">
            <option value="">كل المتاجر</option>
            ${state.stores.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("")}
          </select>
          <div class="search-wrap"><input class="search-field" id="pSearch" placeholder="دور على منتج…"></div>
          <button class="btn btn-sm" data-add-product>${icons.plus} منتج جديد</button>
        </div>
      </div>
      <div id="pTable"></div>
    </div>`;

  const draw = () => {
    const storeId = $("#storeFilter").value;
    const term = $("#pSearch").value.trim().toLowerCase();
    const list = all
      .filter((p) => !storeId || p.store_id === storeId)
      .filter((p) => !term || p.title.toLowerCase().includes(term));
    $("#pTable").innerHTML = list.length ? `<div class="table-wrap"><table class="table">
      <thead><tr><th>المنتج</th><th>المتجر</th><th>القسم</th><th>السعر</th><th>المقاسات</th><th>الحالة</th><th></th></tr></thead>
      <tbody>
      ${list.map((p) => `<tr>
        <td><div class="cell-main"><img src="${esc(p.image_url || "")}" alt="">
          <div class="t"><div class="n">${esc(p.title)}</div><div class="s">${(p.colors || []).slice(0, 3).join(" · ")}</div></div></div></td>
        <td class="small">${esc(p.store_name || (state.stores.find((s) => s.id === p.store_id) || {}).name || "")}</td>
        <td class="small">${esc((CATS.find((c) => c.slug === p.category_slug) || {}).name_ar || "—")}</td>
        <td class="bold nowrap">${money(p.price)}</td>
        <td class="small">${esc((p.sizes || []).join(" · "))}</td>
        <td>${p.is_active === false ? `<span class="badge">مخفي</span>` : `<span class="badge badge-delivered">ظاهر</span>`}</td>
        <td><div class="row-actions">
          <button class="icon-btn" style="width:34px;height:34px" title="تعديل" data-edit-p="${esc(p.id)}">${icons.edit}</button>
          <button class="icon-btn" style="width:34px;height:34px" title="${p.is_active === false ? "إظهار" : "إخفاء"}" data-toggle-p="${esc(p.id)}">${icons.filter}</button>
          <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="حذف" data-del-p="${esc(p.id)}">${icons.trash}</button>
        </div></td>
      </tr>`).join("")}
      </tbody></table></div>` : emptyState("مفيش منتجات مطابقة", "جرّب تغير الفلتر أو تضيف منتج جديد");

    $$("#pTable [data-edit-p]").forEach((b) => b.addEventListener("click", () => openProductForm(list.find((p) => String(p.id) === b.dataset.editP))));
    $$("#pTable [data-toggle-p]").forEach((b) => b.addEventListener("click", async () => {
      const p = list.find((x) => String(x.id) === b.dataset.toggleP);
      await db.saveProduct({ ...p, is_active: p.is_active === false });
      toast(p.is_active === false ? "المنتج بقى ظاهر" : "المنتج اتخفي", "ok");
      renderProducts();
    }));
    $$("#pTable [data-del-p]").forEach((b) => b.addEventListener("click", async () => {
      const p = list.find((x) => String(x.id) === b.dataset.delP);
      if (!confirm(`هتحذف «${p.title}». متأكد؟`)) return;
      await db.deleteProduct(p.id);
      toast("المنتج اتحذف", "ok");
      renderProducts();
    }));
  };

  $("#storeFilter").addEventListener("change", draw);
  $("#pSearch").addEventListener("input", draw);
  $$("#main [data-add-product]").forEach((b) => b.addEventListener("click", () => openProductForm()));
  $$("#main [data-add-area]").forEach((b) => b.addEventListener("click", () => openAreaForm()));
  draw();
}

function openProductForm(product) {
  const p = product || {
    store_id: state.stores[0]?.id || "", title: "", category_slug: "dresses", price: "",
    compare_at_price: "", sizes: [], colors: [], images: [], description: "", stock: "", is_active: true
  };
  const isNew = !product;
  let images = (p.images && p.images.length ? p.images : (p.image_url ? [p.image_url] : [])).slice();

  const previews = () => images.map((src, i) => `
    <div class="thumb ${i === 0 ? "main" : ""}"><img src="${esc(src)}" alt=""><button type="button" data-del-img="${i}">×</button></div>`).join("");

  const { close } = openModal({
    title: isNew ? "منتج جديد" : "تعديل المنتج",
    body: `
      <div class="form-grid">
        <div class="form-grid two">
          <div class="field"><label>المتجر *</label>
            <select class="select" id="p_store">${state.stores.map((s) => `<option value="${esc(s.id)}" ${s.id === p.store_id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
          </div>
          <div class="field"><label>القسم</label>
            <select class="select" id="p_cat">${CATS.map((c) => `<option value="${esc(c.slug)}" ${c.slug === p.category_slug ? "selected" : ""}>${esc(c.name_ar)}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field"><label>اسم المنتج *</label><input class="input" id="p_title" value="${esc(p.title)}" placeholder="مثال: فستان سواريه أسود"></div>
        <div class="form-grid two">
          <div class="field"><label>السعر (${esc(CFG.currency)}) *</label><input class="input" id="p_price" type="number" min="0" step="1" value="${esc(p.price ?? "")}" placeholder="1450"></div>
          <div class="field"><label>السعر قبل الخصم (اختياري)</label><input class="input" id="p_compare" type="number" min="0" step="1" value="${esc(p.compare_at_price ?? "")}" placeholder="1800"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>المقاسات (افصل بفاصلة)</label><input class="input" id="p_sizes" value="${esc((p.sizes || []).join(", "))}" placeholder="S, M, L, XL"></div>
          <div class="field"><label>المتاح (اختياري)</label><input class="input" id="p_stock" type="number" min="0" value="${esc(p.stock ?? "")}" placeholder="10"></div>
        </div>
        <div class="field"><label>الألوان (افصل بفاصلة)</label>
          <input class="input" id="p_colors" value="${esc((p.colors || []).join(", "))}" placeholder="أسود, بيج, كحلي">
          <div class="tag-list" id="colorPreview"></div>
        </div>
        <div class="field"><label>الوصف</label><textarea class="textarea" id="p_desc" placeholder="القماش، القصة، نصايح المقاس">${esc(p.description || "")}</textarea></div>
        <div class="field">
          <label>صور المنتج</label>
          <div class="uploader">
            <div class="upload-previews" id="previews">${previews()}</div>
            <label class="upload-drop" for="p_files">${icons.image} اضغط لاختيار صور من جهازك — أول صورة هي الرئيسية</label>
            <input id="p_files" type="file" accept="image/*" multiple hidden>
            <div class="token-input">
              <input class="input" id="p_imgurl" placeholder="أو الصق لينك صورة" dir="ltr">
              <button type="button" class="btn btn-outline btn-sm" id="addImgUrl">إضافة</button>
            </div>
          </div>
        </div>
        <label class="row small" style="gap:8px"><input type="checkbox" id="p_active" ${p.is_active !== false ? "checked" : ""}> ظاهر في الموقع</label>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>إلغاء</button><button class="btn" id="saveProduct">حفظ المنتج</button>`
  });

  const drawPreviews = () => {
    $("#previews").innerHTML = previews();
    $$("#previews [data-del-img]").forEach((b) => b.addEventListener("click", () => {
      images.splice(Number(b.dataset.delImg), 1);
      drawPreviews();
    }));
  };
  drawPreviews();

  const drawColorPreview = () => {
    const cols = $("#p_colors").value.split(",").map((c) => c.trim()).filter(Boolean);
    $("#colorPreview").innerHTML = cols.map((c) => `<span class="tag"><span class="swatch" style="width:12px;height:12px;border-radius:50%;background:${colorHex(c)};display:inline-block"></span>${esc(c)}</span>`).join("");
  };
  $("#p_colors").addEventListener("input", drawColorPreview);
  drawColorPreview();

  $("#p_files").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    toast("بنرفع الصور…");
    for (const f of files) {
      try { images.push(await db.uploadImage(f)); drawPreviews(); }
      catch (err) { toast("فشل رفع صورة: " + err.message, "err"); }
    }
    e.target.value = "";
  });
  $("#addImgUrl").addEventListener("click", () => {
    const u = $("#p_imgurl").value.trim();
    if (!u) return;
    images.push(u);
    $("#p_imgurl").value = "";
    drawPreviews();
  });

  $("[data-cancel]").addEventListener("click", close);
  $("#saveProduct").addEventListener("click", async () => {
    const title = $("#p_title").value.trim();
    const price = Number($("#p_price").value);
    if (!title) { toast("اكتب اسم المنتج", "err"); return; }
    if (!price || price <= 0) { toast("اكتب سعر صحيح", "err"); return; }
    if (!images.length) { toast("ضيف صورة واحدة على الأقل", "err"); return; }
    const data = {
      id: p.id, store_id: $("#p_store").value, category_slug: $("#p_cat").value,
      title, price, compare_at_price: $("#p_compare").value ? Number($("#p_compare").value) : null,
      sizes: $("#p_sizes").value.split(",").map((s) => s.trim()).filter(Boolean),
      colors: $("#p_colors").value.split(",").map((s) => s.trim()).filter(Boolean),
      description: $("#p_desc").value.trim(),
      stock: $("#p_stock").value === "" ? null : Number($("#p_stock").value),
      images, image_url: images[0], is_active: $("#p_active").checked
    };
    try {
      await db.saveProduct(data);
      toast("المنتج اتحفظ ✓", "ok");
      close();
      setTab("products");
    } catch (err) { toast("مشكلة: " + err.message, "err"); }
  });
}


/* ----------------------------------------------------------------- المناطق */
async function renderAreas() {
  const [areas, stores] = await Promise.all([db.areas(), db.stores({ includeInactive: true })]);
  state.areas = areas;
  const counts = {};
  stores.forEach((s) => { counts[s.area_slug] = (counts[s.area_slug] || 0) + 1; });

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>المناطق (${areas.length})</h2>
        <div class="panel-tools"><button class="btn btn-sm" data-add-area>${icons.plus} منطقة جديدة</button></div>
      </div>
      ${areas.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>المنطقة</th><th>المحافظة</th><th>الستاندات</th><th>الحالة</th><th></th></tr></thead>
        <tbody>${areas.map((a) => `<tr>
          <td><div class="cell-main"><img src="${esc(a.image_url || "")}" alt="">
            <div class="t"><div class="n">${esc(a.name_ar)}</div><div class="s" dir="ltr">${esc(a.name_en || a.slug)}</div></div></div></td>
          <td class="small">${esc(a.city || "")}</td>
          <td class="small">${counts[a.slug] || 0}</td>
          <td>${a.status === "active" ? `<span class="badge badge-delivered">متاحة</span>` : `<span class="badge">قريبًا</span>`}</td>
          <td><div class="row-actions">
            <button class="icon-btn" style="width:34px;height:34px" title="تعديل" data-edit-area="${esc(a.id)}">${icons.edit}</button>
            <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="حذف" data-del-area="${esc(a.id)}">${icons.trash}</button>
          </div></td>
        </tr>`).join("")}</tbody></table></div>` : emptyState("لسه مفيش مناطق", "أضف منطقة زي مدينة نصر أو المعادي")}
    </div>`;

  $$("#main [data-add-area]").forEach((b) => b.addEventListener("click", () => openAreaForm()));
  $$("#main [data-edit-area]").forEach((b) => b.addEventListener("click", () => openAreaForm(areas.find((a) => a.id === b.dataset.editArea))));
  $$("#main [data-del-area]").forEach((b) => b.addEventListener("click", async () => {
    const a = areas.find((x) => x.id === b.dataset.delArea);
    if (!confirm(`هتحذف منطقة «${a.name_ar}». المتاجر مش هتتحذف. تكمل؟`)) return;
    await db.deleteArea(a.id);
    toast("المنطقة اتحذفت", "ok");
    renderAreas();
  }));
}

function openAreaForm(area) {
  const a = area || { name_ar: "", name_en: "", slug: "", city: "", image_url: "", status: "active", sort_order: (state.areas || []).length + 1 };
  const isNew = !area;
  const { close } = openModal({
    title: isNew ? "منطقة جديدة" : "تعديل المنطقة",
    body: `
      <div class="form-grid">
        <div class="form-grid two">
          <div class="field"><label>اسم المنطقة *</label><input class="input" id="a_name" value="${esc(a.name_ar)}" placeholder="مدينة نصر"></div>
          <div class="field"><label>الاسم بالإنجليزي</label><input class="input" id="a_name_en" value="${esc(a.name_en || "")}" dir="ltr" style="text-align:left" placeholder="Nasr City"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>الرابط (slug)</label><input class="input" id="a_slug" value="${esc(a.slug)}" dir="ltr" style="text-align:left" placeholder="nasr-city"></div>
          <div class="field"><label>المحافظة</label><input class="input" id="a_city" value="${esc(a.city || "")}" placeholder="القاهرة"></div>
        </div>
        <div class="field"><label>صورة المنطقة</label><input class="input" id="a_img" value="${esc(a.image_url || "")}" dir="ltr" style="text-align:left" placeholder="لينك صورة">
          <input type="file" accept="image/*" id="a_file" hidden>
          <button type="button" class="btn btn-outline btn-sm" id="a_pick" style="justify-self:start">${icons.image} ارفع صورة</button>
        </div>
        <div class="form-grid two">
          <div class="field"><label>الحالة</label><select class="select" id="a_status">
            <option value="active" ${a.status === "active" ? "selected" : ""}>متاحة</option>
            <option value="coming_soon" ${a.status === "coming_soon" ? "selected" : ""}>قريبًا</option>
          </select></div>
          <div class="field"><label>الترتيب</label><input class="input" id="a_sort" type="number" value="${esc(a.sort_order || 0)}"></div>
        </div>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>إلغاء</button><button class="btn" id="saveArea">حفظ</button>`
  });
  $("#a_pick").addEventListener("click", () => $("#a_file").click());
  $("#a_file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { $("#a_img").value = await db.uploadImage(f); toast("الصورة اترفعت", "ok"); }
    catch (err) { toast("فشل رفع الصورة: " + err.message, "err"); }
  });
  $("[data-cancel]").addEventListener("click", close);
  $("#saveArea").addEventListener("click", async () => {
    const name = $("#a_name").value.trim();
    if (!name) { toast("اكتب اسم المنطقة", "err"); return; }
    const data = {
      id: a.id, name_ar: name, name_en: $("#a_name_en").value.trim(),
      slug: $("#a_slug").value.trim() || slugify($("#a_name_en").value || name),
      city: $("#a_city").value.trim(), image_url: $("#a_img").value.trim(),
      status: $("#a_status").value, sort_order: Number($("#a_sort").value || 0)
    };
    try { await db.saveArea(data); toast("المنطقة اتحفظت", "ok"); close(); setTab("areas"); }
    catch (err) { toast("مشكلة: " + err.message, "err"); }
  });
}

/* ------------------------------------------------------------------ الطلبات */
async function renderOrders() {
  const orders = await db.listOrders();
  state.orders = orders;
  const tabs = [["", "الكل"], ["new", "جديد"], ["confirmed", "مؤكد"], ["shipped", "متشحن"], ["delivered", "متسلم"], ["cancelled", "ملغي"]];
  const cur = state.orderStatus || "";

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>الطلبات (${orders.length})</h2>
        <div class="panel-tools"><div class="search-wrap"><input class="search-field" id="oSearch" placeholder="رقم الطلب / اسم / موبايل"></div></div>
      </div>
      <div class="panel-body" style="padding-bottom:0">
        <div class="chips" id="statusChips">
          ${tabs.map(([v, l]) => `<button class="chip ${cur === v ? "active" : ""}" data-status="${v}">${l}${v === "new" ? ` (${orders.filter((o) => o.status === "new").length})` : ""}</button>`).join("")}
        </div>
      </div>
      <div id="oTable"></div>
    </div>`;

  const draw = () => {
    const term = $("#oSearch").value.trim().toLowerCase();
    const list = orders
      .filter((o) => !cur || o.status === cur)
      .filter((o) => !term || `${o.order_number} ${o.customer_name} ${o.customer_phone}`.toLowerCase().includes(term));
    $("#oTable").innerHTML = list.length ? `<div class="table-wrap"><table class="table">
      <thead><tr><th>رقم الطلب</th><th>العميل</th><th>المتجر</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead>
      <tbody>${list.map((o) => `<tr>
        <td class="bold" dir="ltr" style="text-align:start">${esc(o.order_number)}<div class="tiny muted" style="text-align:start">${esc(fmtDate(o.created_at))}</div></td>
        <td>${esc(o.customer_name)}<div class="tiny muted" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div></td>
        <td class="small">${esc(o.store_name || "")}</td>
        <td class="small">${(o.items || []).length} قطعة</td>
        <td class="bold nowrap">${money(o.total)}</td>
        <td>${statusBadge(o.status)}</td>
        <td><div class="row-actions"><button class="btn btn-outline btn-sm" data-open="${esc(o.id)}">تفاصيل</button></div></td>
      </tr>`).join("")}</tbody></table></div>` : emptyState("مفيش طلبات في الفلتر ده");
    $$("#oTable [data-open]").forEach((b) => b.addEventListener("click", () => openOrder(b.dataset.open)));
  };

  $("#oSearch").addEventListener("input", draw);
  $$("#statusChips [data-status]").forEach((b) => b.addEventListener("click", () => {
    state.orderStatus = b.dataset.status;
    renderOrders();
  }));
  draw();
}

function openOrder(id) {
  const o = state.orders.find((x) => String(x.id) === String(id));
  if (!o) return;
  const wa = `https://wa.me/${String(o.customer_phone || "").replace(/\D/g, "").replace(/^0/, "20")}`;
  const { close } = openModal({
    title: `طلب ${o.order_number}`,
    body: `
      <div class="row-between"><span class="small muted">${esc(fmtDate(o.created_at))}</span>${statusBadge(o.status)}</div>
      <div class="card card-pad" style="background:var(--surface-2);border:0;display:grid;gap:6px">
        <div class="bold">${esc(o.customer_name)}</div>
        <div class="small" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div>
        <div class="small">${esc([o.customer_city, o.customer_address].filter(Boolean).join(" — "))}</div>
        ${o.notes ? `<div class="small muted">ملاحظات: ${esc(o.notes)}</div>` : ""}
      </div>
      <div style="display:grid;gap:8px">
        ${(o.items || []).map((i) => `<div class="mini-item">
          <img src="${esc(i.image_url || "")}" alt="">
          <div class="t"><div>${esc(i.title)}</div><div class="tiny muted">${esc([i.size, i.color].filter(Boolean).join(" · "))} · ${i.qty} قطعة</div></div>
          <div class="small bold nowrap">${money(i.price * i.qty)}</div>
        </div>`).join("")}
      </div>
      <hr class="divider">
      <div class="row-between bold"><span>الإجمالي</span><span>${money(o.total)}</span></div>
      <div class="tiny muted">طريقة الدفع: عند الاستلام</div>
      <div>
        <div class="option-label">تغيير حالة الطلب</div>
        <div class="pill-row">
          ${Object.entries(STATUS_LABEL).map(([k, v]) => `<button class="chip ${o.status === k ? "active" : ""}" data-set-status="${k}">${v}</button>`).join("")}
        </div>
      </div>`,
    footer: `<a class="btn btn-outline" href="${esc(wa)}" target="_blank" rel="noopener">${icons.whatsapp} واتساب العميل</a><button class="btn" data-close2>تم</button>`
  });

  $$("[data-set-status]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await db.setOrderStatus(o.id, b.dataset.setStatus);
      toast("حالة الطلب اتحدثت ✓", "ok");
      close();
      setTab(state.tab);
    } catch (err) { toast("مشكلة: " + err.message, "err"); }
  }));
  $("[data-close2]").addEventListener("click", close);
}

/* ------------------------------------------------------------------ مودال */
function openModal({ title, body, footer }) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close>${icons.close}</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">${footer || ""}</div>
    </div>`;
  document.body.appendChild(backdrop);
  requestAnimationFrame(() => backdrop.classList.add("open"));
  const close = () => { backdrop.classList.remove("open"); setTimeout(() => backdrop.remove(), 220); };
  backdrop.querySelector("[data-close]").addEventListener("click", close);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
  document.addEventListener("keydown", function onEsc(e) {
    if (e.key === "Escape") { close(); document.removeEventListener("keydown", onEsc); }
  });
  return { close, el: backdrop };
}

/* ------------------------------------------------------------------ بداية */
(async function init() {
  try {
    const user = await db.currentUser();
    if (user && user.role === "admin") { state.user = user; renderShell(); }
    else renderLogin();
  } catch (err) {
    console.error(err);
    renderLogin();
  }
})();
