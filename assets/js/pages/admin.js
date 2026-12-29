/* ==========================================================================
   لوحة تحكم الإدارة: الشركاء · المنتجات · الطلبات
   ========================================================================== */
import { db, MODE, CATS } from "../db.js";
import { makeLogoTile } from "../logo.js";
import { T, isAr, initI18n } from "../i18n.js";
import {
  $, $$, esc, money, toast, icons, statusBadge, STATUS_LABEL,
  fmtDate, emptyState, CFG, colorHex, cityLabel, itemTitle, colorLabel, sizeLabel, errText } from "../util.js";

const nm = (o) => (!o ? "" : (!isAr && o.name_en ? o.name_en : (o.name_ar || o.name_en || "")));
const app = $("#app");
const state = { user: null, tab: "overview", stores: [], products: [], orders: [] };

/* ------------------------------------------------------------------ دخول */
function renderLogin() {
  app.innerHTML = `
  <div class="auth-wrap">
    <div class="card auth-card">
      <div class="auth-logo"><span class="brand-mark" style="width:50px;height:50px;border-radius:15px;font-size:23px">س</span></div>
      <div class="center">
        <h1>${T("لوحة تحكم ستاند", "Stand admin")}</h1>
        <p class="muted small">${T("دخول صاحب الموقع فقط", "Owner access only")}</p>
      </div>
      <form id="loginForm" class="stack">
        <div class="field"><label for="email">${T("الإيميل", "Email")}</label><input class="input" id="email" type="email" required autocomplete="username" dir="ltr" style="text-align:left"></div>
        <div class="field"><label for="password">${T("الباسورد", "Password")}</label><input class="input" id="password" type="password" required autocomplete="current-password" dir="ltr" style="text-align:left"></div>
        <button class="btn btn-block btn-lg" type="submit" id="loginBtn">${T("دخول", "Sign in")}</button>
        <div id="loginMsg"></div>
      </form>
      <a class="small muted center" href="index.html">${T("رجوع للموقع", "Back to site")}</a>
    </div>
  </div>`;

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn");
    btn.disabled = true;
    btn.textContent = T("بندخل…", "Signing in…");
    $("#loginMsg").innerHTML = "";
    try {
      const user = await db.signIn($("#email").value, $("#password").value);
      if (user.role !== "admin") {
        $("#loginMsg").innerHTML = `<div class="field-error">${T("الحساب ده مش حساب إدارة. راجع SETUP.md.", "This account is not an admin. See SETUP.md.")}</div>`;
        btn.disabled = false; btn.textContent = T("دخول", "Sign in");
        return;
      }
      state.user = user;
      renderShell();
    } catch (err) {
      $("#loginMsg").innerHTML = `<div class="field-error">${esc(err.message || T("مشكلة في الدخول", "Sign-in failed"))}</div>`;
      btn.disabled = false; btn.textContent = T("دخول", "Sign in");
    }
  });
}

/* ------------------------------------------------------------------ الهيكل */
function renderShell() {
  app.innerHTML = `
  <div class="row-between" style="margin-bottom:16px;flex-wrap:wrap;gap:10px">
    <div>
      <h1 style="font-size:22px">${T("لوحة التحكم", "Dashboard")}</h1>
      <div class="small muted" style="text-align:start">${MODE === "live" && state.user.email ? esc(state.user.email) : T("مدير الموقع", "Site owner")}</div>
      ${MODE === "error" ? `<div class="tiny" style="color:var(--red);margin-top:2px">${T("تعذر الاتصال بالداتابيز — راجع إعدادات الاتصال في config.js", "Database connection failed — check the settings in config.js")}</div>` : MODE !== "live" ? `<div class="tiny" style="color:var(--blue);margin-top:2px">${T("مفيش داتابيز متوصلة — الطلبات بتوصل على واتساب لحد ما تتوصل", "No database connected — orders arrive on WhatsApp until it is")}</div>` : ""}
    </div>
    <div class="row">
      <a class="btn btn-outline btn-sm" href="index.html" target="_blank">${T("فتح الموقع", "Open site")}</a>
      <button class="btn btn-sm" id="logoutBtn">${icons.logout} ${T("خروج", "Sign out")}</button>
    </div>
  </div>
  <div class="admin-shell">
    <aside class="admin-side" id="side">
      <button class="admin-nav-item" data-tab="overview">${icons.home} ${T("نظرة عامة", "Overview")}</button>
      <button class="admin-nav-item" data-tab="stores">${icons.store} ${T("الشركاء", "Stands")}</button>
      <button class="admin-nav-item" data-tab="offers">${icons.tag} ${T("العروض", "Offers")}</button>
      <button class="admin-nav-item" data-tab="areas">${icons.pin} ${T("المناطق", "Areas")}</button>
      <button class="admin-nav-item" data-tab="products">${icons.tag} ${T("المنتجات", "Products")}</button>
      <button class="admin-nav-item" data-tab="orders">${icons.box} ${T("الطلبات", "Orders")} <span class="count" id="newCount"></span></button>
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
    if (tab === "offers") await renderOffers();
    if (tab === "areas") await renderAreas();
    if (tab === "products") await renderProducts();
    if (tab === "orders") await renderOrders();
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="card">${emptyState("حصلت مشكلة", errText(err))}</div>`;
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
      <div class="card stat"><span class="label">${T("الشركاء", "Stands")}</span><span class="value">${s.stores}</span><span class="sub">${T("ستاند مسجل", "registered")}</span></div>
      <div class="card stat"><span class="label">${T("المنتجات", "Products")}</span><span class="value">${s.products}</span><span class="sub">${T("منتج معروض", "listed")}</span></div>
      <div class="card stat"><span class="label">${T("المناطق", "Areas")}</span><span class="value">${s.areas || 0}</span><span class="sub">${T("منطقة نشطة", "active")}</span></div>
      <div class="card stat"><span class="label">${T("الطلبات", "Orders")}</span><span class="value">${MODE === "live" ? s.orders : "—"}</span><span class="sub">${MODE === "live" ? `${s.newOrders} ${T("طلب جديد", "new")}` : T("على واتساب", "on WhatsApp")}</span></div>
      ${MODE === "live" ? `<div class="card stat"><span class="label">${T("إيراد مُسلَّم", "Delivered revenue")}</span><span class="value" style="font-size:20px">${money(s.revenue)}</span><span class="sub">${T("قيد التنفيذ", "Pending")}: ${money(s.pendingValue)}</span></div>` : ""}
    </div>

    <div class="card">
      <div class="panel-head">
        <h2>${T("آخر الطلبات", "Latest orders")}</h2>
        ${MODE === "live" ? `<button class="btn btn-outline btn-sm" data-go="orders">${T("كل الطلبات", "All orders")}</button>` : ""}
      </div>
      ${MODE !== "live" ? `<div class="panel-body"><p class="muted small" style="margin:0">${T("الطلبات بتيجي على واتساب دلوقتي — مش بتتسجل في الموقع. لما تتوصل الداتابيز هتظهر هنا وتقدر تغيّر حالتها.", "Orders arrive on WhatsApp right now and aren't stored on the site. Once the database is connected they appear here with statuses.")}</p></div>` : latest.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>${T("الطلب", "Order")}</th><th>${T("العميل", "Customer")}</th><th>${T("الشريك", "Stand")}</th><th>${T("الإجمالي", "Total")}</th><th>${T("الحالة", "Status")}</th><th>${T("التاريخ", "Date")}</th></tr></thead>
        <tbody>
          ${latest.map((o) => `<tr style="cursor:pointer" data-order="${esc(o.id)}">
            <td class="bold" dir="ltr" style="text-align:start">${esc(o.order_number)}</td>
            <td>${esc(o.customer_name)}<div class="tiny muted" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div></td>
            <td class="small">${esc((!isAr && o.store_name_en) ? o.store_name_en : (o.store_name || ""))}</td>
            <td class="bold nowrap">${money(o.total)}</td>
            <td>${statusBadge(o.status)}</td>
            <td class="small muted nowrap">${esc(fmtDate(o.created_at))}</td>
          </tr>`).join("")}
        </tbody></table></div>` : emptyState(T("لسه مفيش طلبات", "No orders yet"), T("أول طلب هيظهر هنا فورًا", "New orders show up here"))}
    </div>

    <div class="card">
      <div class="panel-head"><h2>${T("اختصارات", "Shortcuts")}</h2></div>
      <div class="panel-body row" style="flex-wrap:wrap;gap:8px">
        <button class="btn btn-sm" data-add-store>${icons.plus} ${T("شريك جديد", "New stand")}</button>
        <button class="btn btn-sm btn-outline" data-add-product>${icons.plus} ${T("منتج جديد", "New product")}</button>
        <button class="btn btn-sm btn-outline" data-add-area>${icons.plus} ${T("منطقة جديدة", "New area")}</button>
        ${MODE === "live" ? `<a class="btn btn-sm btn-outline" href="track.html" target="_blank">${T("صفحة تتبع الطلب", "Tracking page")}</a>` : ""}
        ${MODE !== "live" ? `<button class="btn btn-sm btn-danger" id="resetDemo">${T("إعادة تعيين بيانات الموقع", "Reset site data")}</button>` : ""}
      </div>
    </div>`;

  $$("#main [data-order]").forEach((tr) => tr.addEventListener("click", () => openOrder(tr.dataset.order)));
  $$("#main [data-go]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.go)));
  $$("#main [data-add-store]").forEach((b) => b.addEventListener("click", () => openStoreForm()));
  $$("#main [data-add-product]").forEach((b) => b.addEventListener("click", () => openProductForm()));
  $$("#main [data-add-area]").forEach((b) => b.addEventListener("click", () => openAreaForm()));
  const rd = $("#resetDemo");
  if (rd) rd.addEventListener("click", () => { if (confirm(T("هترجع بيانات الموقع لحالتها الأصلية. تكمل؟", "Reset the site data to its original state?"))) db.reset(); });
}

/* ----------------------------------------------------------------- الشركاء */
async function renderStores() {
  state.stores = await db.stores({ includeInactive: true });
  state.areas = await db.areas();
  const counts = {};
  state.products = await db.products({ includeInactive: true });
  state.products.forEach((p) => { counts[p.store_id] = (counts[p.store_id] || 0) + 1; });

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>${T("الشركاء", "Stands")} (${state.stores.length})</h2>
        <div class="panel-tools">
          <button class="btn btn-sm" data-add-store>${icons.plus} ${T("شريك جديد", "New stand")}</button>
        </div>
      </div>
      ${state.stores.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>${T("الشريك", "Stand")}</th><th>${T("صاحب الستاند", "Owner")}</th><th>${T("المنطقة", "Area")}</th><th>${T("المنتجات", "Products")}</th><th>${T("الحالة", "Status")}</th><th></th></tr></thead>
        <tbody>
        ${state.stores.map((s) => `<tr>
          <td><div class="cell-main"><img src="${esc(s.logo_url || s.cover_url || "")}" alt="">
            <div class="t"><div class="n">${esc(!isAr && s.name_en ? s.name_en : s.name)}</div><div class="s" dir="ltr">/${esc(s.slug)}</div></div></div></td>
          <td class="small">${esc(s.owner_name || "—")}</td>
          <td class="small">${esc([s.area, cityLabel(s.city)].filter(Boolean).join(" · "))}</td>
          <td class="small">${counts[s.id] || 0}</td>
          <td>${s.is_active ? `<span class="badge badge-delivered">${T("ظاهر", "Live")}</span>` : `<span class="badge">${T("مخفي", "Hidden")}</span>`}</td>
          <td><div class="row-actions">
            <button class="icon-btn" style="width:34px;height:34px" title="${T("تعديل", "Edit")}" data-edit-store="${esc(s.id)}">${icons.edit}</button>
            <button class="icon-btn" style="width:34px;height:34px" title="${s.is_active ? T("إخفاء", "Hide") : T("إظهار", "Show")}" data-toggle-store="${esc(s.id)}">${icons.filter}</button>
            <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="${T("حذف", "Delete")}" data-del-store="${esc(s.id)}">${icons.trash}</button>
          </div></td>
        </tr>`).join("")}
        </tbody></table></div>` : emptyState(T("لسه مفيش شركاء", "No stands yet"), T("اضغط «شريك جديد» وابدأ", "Add your first stand"))}
    </div>`;

  $$("#main [data-add-store]").forEach((b) => b.addEventListener("click", () => openStoreForm()));
  $$("#main [data-edit-store]").forEach((b) => b.addEventListener("click", () => openStoreForm(state.stores.find((s) => s.id === b.dataset.editStore))));
  $$("#main [data-toggle-store]").forEach((b) => b.addEventListener("click", async () => {
    const s = state.stores.find((x) => x.id === b.dataset.toggleStore);
    await db.saveStore({ ...s, is_active: !s.is_active });
    toast(s.is_active ? T("الشريك اتخفي", "Stand hidden") : T("الشريك بقى ظاهر", "Stand is live"), "ok");
    renderStores();
  }));
  $$("#main [data-del-store]").forEach((b) => b.addEventListener("click", async () => {
    const s = state.stores.find((x) => x.id === b.dataset.delStore);
    if (!confirm(T(`هتحذف «${s.name}» وكل منتجاته. متأكد؟`, `Delete “${s.name}” and all its products?`))) return;
    await db.deleteStore(s.id);
    toast(T("الشريك اتحذف", "Stand deleted"), "ok");
    renderStores();
  }));
}

function openStoreForm(store) {
  const s = store || { name: "", name_en: "", slug: "", city: "", area: "", area_slug: (state.areas && state.areas[0] && state.areas[0].slug) || "", owner_name: "", phone: "", whatsapp: "", description: "", cover_url: "", logo_url: "", is_active: true };
  const isNew = !store;
  const { close } = openModal({
    title: isNew ? T("شريك جديد", "New stand") : T("تعديل الشريك", "Edit stand"),
    body: `
      <div class="form-grid">
        <div class="field"><label>${T("اسم الشريك *", "Stand name *")}</label><input class="input" id="f_name" value="${esc(s.name)}" placeholder="مثال: شريك 1"></div>
        <div class="field"><label>${T("اسم صاحب الستاند", "Stand owner name")}</label><input class="input" id="f_owner" value="${esc(s.owner_name || "")}" placeholder="مثال: محمد عادل"></div>
        <div class="form-grid two">
          <div class="field"><label>${T("الاسم بالإنجليزي (لدليل A-Z)", "English name (A–Z)")}</label><input class="input" id="f_name_en" value="${esc(s.name_en || "")}" dir="ltr" style="text-align:left" placeholder="PARTNER 1"></div>
          <div class="field"><label>${T("الرابط (slug)", "Slug")}</label><input class="input" id="f_slug" value="${esc(s.slug)}" dir="ltr" style="text-align:left" placeholder="nour"><div class="field-hint">store.html?slug=…</div></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>${T("المنطقة", "Area")}</label><select class="select" id="f_area_slug">${(state.areas || []).map((a) => `<option value="${esc(a.slug)}" ${a.slug === s.area_slug ? "selected" : ""}>${esc(nm(a))} — ${esc(cityLabel(a.city) || a.city || "")}</option>`).join("")}</select></div>
          <div class="field"><label>${T("المحافظة", "Governorate")}</label><input class="input" id="f_city" value="${esc(s.city || "")}" placeholder="القاهرة"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>${T("المنطقة / الحي", "Neighbourhood")}</label><input class="input" id="f_area" value="${esc(s.area || "")}" placeholder="مدينة نصر"></div>
          <div class="field"><label>${T("رقم الموبايل", "Mobile")}</label><input class="input" id="f_phone" value="${esc(s.phone || "")}" dir="ltr" style="text-align:left" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="field"><label>${T("وصف قصير", "Short description")}</label><textarea class="textarea" id="f_desc" placeholder="بيع إيه وليه الناس تشتري منه">${esc(s.description || "")}</textarea></div>
        <div class="field"><label>${T("صورة الغلاف", "Cover image")}</label><input class="input" id="f_cover" value="${esc(s.cover_url || "")}" dir="ltr" style="text-align:left" placeholder="لينك صورة أو ارفع من جهازك">
          <input type="file" accept="image/*" id="f_cover_file" hidden>
          <button type="button" class="btn btn-outline btn-sm" id="pickCover" style="justify-self:start">${icons.image} ${T("ارفع صورة", "Upload image")}</button>
        </div>
        <div class="field"><label>${T("لوجو الشريك", "Partner logo")}</label>
          <div class="row" style="gap:12px;align-items:center;flex-wrap:wrap">
            <img id="f_logo_preview" alt="" src="${esc(s.logo_url || "")}" style="width:64px;height:64px;border-radius:14px;object-fit:cover;background:var(--blue-soft);${s.logo_url ? "" : "display:none"}">
            <input class="input" id="f_logo" value="${esc(s.logo_url || "")}" dir="ltr" style="text-align:left;flex:1;min-width:180px" placeholder="${T("لينك اللوجو أو ارفع/ولّد واحد", "Logo link, upload or generate one")}">
          </div>
          <input type="file" accept="image/*" id="f_logo_file" hidden>
          <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" id="pickLogo">${icons.image} ${T("ارفع لوجو", "Upload logo")}</button>
            <button type="button" class="btn btn-outline btn-sm" id="genLogo">${T("ولّد لوجو بالحروف", "Generate initials logo")}</button>
            <button type="button" class="btn btn-outline btn-sm" id="clearLogo">${T("امسح اللوجو", "Remove logo")}</button>
          </div>
          <div class="field-hint">${T("اللوجو المرفوع بياخد الأولوية. لو الشريك ملوش لوجو، ولّد واحد بالحروف الأولى.", "An uploaded logo always wins. If the partner has none, generate one from the initials.")}</div>
        </div>
        <label class="row small" style="gap:8px"><input type="checkbox" id="f_active" ${s.is_active !== false ? "checked" : ""}> ${T("ظاهر في الموقع", "Visible on site")}</label>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>${T("إلغاء", "Cancel")}</button><button class="btn" id="saveStore">${T("حفظ", "Save")}</button>`
  });

  const slug = $("#f_slug");
  if (isNew) $("#f_name").addEventListener("input", () => { if (!slug.dataset.touched) slug.value = slugify($("#f_name").value); });
  slug.addEventListener("input", () => { slug.dataset.touched = "1"; });

  const uploadTo = (inputId, targetId) => {
    $(inputId).addEventListener("click", () => $(targetId).click());
    $(targetId).addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try { $(inputId === "#pickCover" ? "#f_cover" : "#f_logo").value = await db.uploadImage(f); toast(T("الصورة اترفعت", "Image uploaded"), "ok"); }
      catch (err) { toast(T("فشل رفع الصورة", "Upload failed") + ": " + err.message, "err"); }
    });
  };
  uploadTo("#pickCover", "#f_cover_file");
  uploadTo("#pickLogo", "#f_logo_file");

  /* اللوجو: رفع / توليد / مسح — المرفوع بياخد الأولوية دايمًا */
  let logoUploaded = false;
  const logoInput = $("#f_logo"), logoPreview = $("#f_logo_preview");
  const setLogo = (url, uploaded) => {
    logoInput.value = url || "";
    if (url) { logoPreview.src = url; logoPreview.style.display = "block"; } else { logoPreview.removeAttribute("src"); logoPreview.style.display = "none"; }
    if (uploaded) logoUploaded = true;
  };
  $("#f_logo_file").addEventListener("change", () => { logoUploaded = true; });
  logoInput.addEventListener("input", () => {
    const v = logoInput.value.trim();
    if (v) { logoPreview.src = v; logoPreview.style.display = "block"; } else { logoPreview.style.display = "none"; }
  });
  $("#genLogo").addEventListener("click", () => {
    if (logoUploaded) { toast(T("في لوجو مرفوع — امسحه الأول لو عايز تولّد واحد", "A logo is uploaded — remove it first to generate one"), "err"); return; }
    const owner = $("#f_owner").value.trim(), name = $("#f_name").value.trim();
    setLogo(makeLogoTile(owner || name, owner || name || s.slug));
    toast(T("اللوجو اتولّد — تقدر تحفظ", "Logo generated — save to keep it"), "ok");
  });
  $("#clearLogo").addEventListener("click", () => { logoUploaded = false; setLogo(""); });

  $("[data-cancel]").addEventListener("click", close);
  $("#saveStore").addEventListener("click", async () => {
    const name = $("#f_name").value.trim();
    if (!name) { toast(T("اكتب اسم الشريك", "Enter the stand name"), "err"); return; }
    const data = {
      id: s.id, name, slug: (slug.value.trim() || slugify(name)),
      name_en: $("#f_name_en").value.trim(), city: $("#f_city").value.trim(), area: $("#f_area").value.trim(),
      owner_name: $("#f_owner").value.trim(),
      area_slug: $("#f_area_slug") ? $("#f_area_slug").value : s.area_slug,
      phone: $("#f_phone").value.trim(), whatsapp: $("#f_phone").value.trim(),
      description: $("#f_desc").value.trim(), cover_url: $("#f_cover").value.trim(),
      logo_url: $("#f_logo").value.trim(), is_active: $("#f_active").checked
    };
    try {
      await db.saveStore(data);
      toast(T("الشريك اتحفظ", "Stand saved"), "ok");
      close();
      setTab("stores");
    } catch (err) { toast(T("مشكلة", "Error") + ": " + err.message, "err"); }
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
        <h2>${T("المنتجات", "Products")} (${all.length})</h2>
        <div class="panel-tools">
          <select class="select" id="storeFilter">
            <option value="">${T("كل الشركاء", "All stands")}</option>
            ${state.stores.map((s) => `<option value="${esc(s.id)}">${esc(!isAr && s.name_en ? s.name_en : s.name)}</option>`).join("")}
          </select>
          <div class="search-wrap"><input class="search-field" id="pSearch" placeholder="${T("دور على منتج…", "Search products…")}"></div>
          <button class="btn btn-sm" data-add-product>${icons.plus} ${T("منتج جديد", "New product")}</button>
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
      <thead><tr><th>${T("المنتج", "Product")}</th><th>${T("الشريك", "Stand")}</th><th>${T("القسم", "Category")}</th><th>${T("السعر", "Price")}</th><th>${T("المقاسات", "Sizes")}</th><th>${T("الحالة", "Status")}</th><th></th></tr></thead>
      <tbody>
      ${list.map((p) => `<tr>
        <td><div class="cell-main"><img src="${esc(p.image_url || "")}" alt="">
          <div class="t"><div class="n">${esc(!isAr && p.title_en ? p.title_en : p.title)}</div><div class="s">${esc((p.colors || []).slice(0, 3).map(colorLabel).join(" · "))}</div></div></div></td>
        <td class="small">${esc(!isAr ? (p.store_name_en || (state.stores.find((s) => s.id === p.store_id) || {}).name_en || p.store_name || "") : (p.store_name || (state.stores.find((s) => s.id === p.store_id) || {}).name || ""))}</td>
        <td class="small">${esc(nm(CATS.find((c) => c.slug === p.category_slug)) || "—")}</td>
        <td class="bold nowrap">${money(p.price)}</td>
        <td class="small">${esc((p.sizes || []).map(sizeLabel).join(" · "))}</td>
        <td>${p.is_active === false ? `<span class="badge">${T("مخفي", "Hidden")}</span>` : `<span class="badge badge-delivered">${T("ظاهر", "Live")}</span>`}</td>
        <td><div class="row-actions">
          <button class="icon-btn" style="width:34px;height:34px" title="${T("تعديل", "Edit")}" data-edit-p="${esc(p.id)}">${icons.edit}</button>
          <button class="icon-btn" style="width:34px;height:34px" title="${p.is_active === false ? T("إظهار", "Show") : T("إخفاء", "Hide")}" data-toggle-p="${esc(p.id)}">${icons.filter}</button>
          <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="${T("حذف", "Delete")}" data-del-p="${esc(p.id)}">${icons.trash}</button>
        </div></td>
      </tr>`).join("")}
      </tbody></table></div>` : emptyState(T("مفيش منتجات مطابقة", "No matching products"), T("جرّب تغير الفلتر أو تضيف منتج جديد", "Change the filter or add a product"));

    $$("#pTable [data-edit-p]").forEach((b) => b.addEventListener("click", () => openProductForm(list.find((p) => String(p.id) === b.dataset.editP))));
    $$("#pTable [data-toggle-p]").forEach((b) => b.addEventListener("click", async () => {
      const p = list.find((x) => String(x.id) === b.dataset.toggleP);
      await db.saveProduct({ ...p, is_active: p.is_active === false });
      toast(p.is_active === false ? T("المنتج بقى ظاهر", "Product is live") : T("المنتج اتخفي", "Product hidden"), "ok");
      renderProducts();
    }));
    $$("#pTable [data-del-p]").forEach((b) => b.addEventListener("click", async () => {
      const p = list.find((x) => String(x.id) === b.dataset.delP);
      if (!confirm(T(`هتحذف «${p.title}». متأكد؟`, `Delete “${p.title}”?`))) return;
      await db.deleteProduct(p.id);
      toast(T("المنتج اتحذف", "Product deleted"), "ok");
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
    title: isNew ? T("منتج جديد", "New product") : T("تعديل المنتج", "Edit product"),
    body: `
      <div class="form-grid">
        <div class="form-grid two">
          <div class="field"><label>${T("الشريك *", "Stand *")}</label>
            <select class="select" id="p_store">${state.stores.map((s) => `<option value="${esc(s.id)}" ${s.id === p.store_id ? "selected" : ""}>${esc(!isAr && s.name_en ? s.name_en : s.name)}</option>`).join("")}</select>
          </div>
          <div class="field"><label>${T("القسم", "Category")}</label>
            <select class="select" id="p_cat">${CATS.map((c) => `<option value="${esc(c.slug)}" ${c.slug === p.category_slug ? "selected" : ""}>${esc(nm(c))}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field"><label>${T("اسم المنتج *", "Product name *")}</label><input class="input" id="p_title" value="${esc(p.title)}" placeholder="${T("مثال: فستان سواريه أسود", "e.g. Black satin dress")}"></div>
        <div class="form-grid two">
          <div class="field"><label>${T("السعر", "Price")} (${esc(CFG.currency)}) *</label><input class="input" id="p_price" type="number" min="0" step="1" value="${esc(p.price ?? "")}" placeholder="1450"></div>
          <div class="field"><label>${T("السعر قبل الخصم (اختياري)", "Compare-at price (optional)")}</label><input class="input" id="p_compare" type="number" min="0" step="1" value="${esc(p.compare_at_price ?? "")}" placeholder="1800"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>${T("المقاسات (افصل بفاصلة)", "Sizes (comma separated)")}</label><input class="input" id="p_sizes" value="${esc((p.sizes || []).join(", "))}" placeholder="S, M, L, XL"></div>
          <div class="field"><label>${T("المتاح (اختياري)", "Stock (optional)")}</label><input class="input" id="p_stock" type="number" min="0" value="${esc(p.stock ?? "")}" placeholder="10"></div>
        </div>
        <div class="field"><label>${T("الألوان (افصل بفاصلة)", "Colours (comma separated)")}</label>
          <input class="input" id="p_colors" value="${esc((p.colors || []).join(", "))}" placeholder="أسود, بيج, كحلي">
          <div class="tag-list" id="colorPreview"></div>
        </div>
        <div class="field"><label>${T("الوصف", "Description")}</label><textarea class="textarea" id="p_desc" placeholder="القماش، القصة، نصايح المقاس">${esc(p.description || "")}</textarea></div>
        <div class="field">
          <label>${T("صور المنتج", "Product images")}</label>
          <div class="uploader">
            <div class="upload-previews" id="previews">${previews()}</div>
            <label class="upload-drop" for="p_files">${icons.image} ${T("اضغط لاختيار صور من جهازك — أول صورة هي الرئيسية", "Choose images from your device — the first is the main photo")}</label>
            <input id="p_files" type="file" accept="image/*" multiple hidden>
            <div class="token-input">
              <input class="input" id="p_imgurl" placeholder="${T("أو الصق لينك صورة", "or paste an image URL")}" dir="ltr">
              <button type="button" class="btn btn-outline btn-sm" id="addImgUrl">${T("إضافة", "Add")}</button>
            </div>
          </div>
        </div>
        <label class="row small" style="gap:8px"><input type="checkbox" id="p_active" ${p.is_active !== false ? "checked" : ""}> ${T("ظاهر في الموقع", "Visible on site")}</label>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>${T("إلغاء", "Cancel")}</button><button class="btn" id="saveProduct">${T("حفظ المنتج", "Save product")}</button>`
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
    toast(T("بنرفع الصور…", "Uploading…"));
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
    if (!title) { toast(T("اكتب اسم المنتج", "Enter the product name"), "err"); return; }
    if (!price || price <= 0) { toast(T("اكتب سعر صحيح", "Enter a valid price"), "err"); return; }
    if (!images.length) { toast(T("ضيف صورة واحدة على الأقل", "Add at least one image"), "err"); return; }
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
      toast(T("المنتج اتحفظ", "Product saved"), "ok");
      close();
      setTab("products");
    } catch (err) { toast(T("مشكلة", "Error") + ": " + err.message, "err"); }
  });
}


/* ------------------------------------------------------------------ العروض */
async function renderOffers() {
  if (!state.stores.length) state.stores = await db.stores({ includeInactive: true });
  if (!state.categories) state.categories = await db.categories();
  const offers = await db.offers({ includeInactive: true });
  state.offers = offers;
  const storeName = (id) => {
    const st = state.stores.find((x) => x.id === id) || {};
    return !isAr && st.name_en ? st.name_en : (st.name || "—");
  };
  const targetOf = (o) => {
    if (o.target_type === "products" && (o.product_ids || []).length) return T(`${o.product_ids.length} منتج محدد`, `${o.product_ids.length} selected products`);
    const c = (state.categories || []).find((x) => x.slug === o.category_slug);
    return c ? nm(c) : T("كل منتجات الشريك", "Everything from this partner");
  };
  $("#main").innerHTML = `
    <div class="panel-head">
      <div><h2>${T("العروض", "Offers")} (${offers.length})</h2>
        <p class="muted small">${T("العروض بتظهر في الصفحة الرئيسية بس.", "Offers show on the home page only.")}</p></div>
      <div class="panel-tools"><button class="btn btn-sm" data-add-offer>${icons.plus} ${T("عرض جديد", "New offer")}</button></div>
    </div>
    ${offers.length ? `<div class="table-wrap"><table class="table">
      <thead><tr><th>${T("العرض", "Offer")}</th><th>${T("الشريك", "Stand")}</th><th>${T("الخصم", "Discount")}</th><th>${T("بينطبق على", "Applies to")}</th><th>${T("الحالة", "Status")}</th><th></th></tr></thead>
      <tbody>${offers.map((o) => `<tr>
        <td><div class="t"><div class="n">${esc(!isAr && o.title_en ? o.title_en : o.title)}</div></div></td>
        <td class="small">${esc(storeName(o.store_id))}</td>
        <td class="bold nowrap">${o.discount_type === "percent" ? esc(String(o.discount_value)) + "%" : money(o.discount_value)}</td>
        <td class="small">${esc(targetOf(o))}</td>
        <td>${o.is_active !== false ? `<span class="badge badge-delivered">${T("ظاهر", "Live")}</span>` : `<span class="badge">${T("مخفي", "Hidden")}</span>`}</td>
        <td><div class="row-actions">
          <button class="icon-btn" style="width:34px;height:34px" title="${T("تعديل", "Edit")}" data-edit-offer="${esc(o.id)}">${icons.edit}</button>
          <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="${T("حذف", "Delete")}" data-del-offer="${esc(o.id)}">${icons.trash}</button>
        </div></td>
      </tr>`).join("")}</tbody></table></div>`
      : emptyState(T("لسه مفيش عروض", "No offers yet"), T("اضغط «عرض جديد» وضيف أول عرض", "Add your first offer"))}
  `;
  $$("#main [data-add-offer]").forEach((b) => b.addEventListener("click", () => openOfferForm()));
  $$("#main [data-edit-offer]").forEach((b) => b.addEventListener("click", () => openOfferForm(offers.find((o) => o.id === b.dataset.editOffer))));
  $$("#main [data-del-offer]").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm(T("هتحذف العرض ده؟", "Delete this offer?"))) return;
    await db.deleteOffer(b.dataset.delOffer);
    toast(T("العرض اتحذف", "Offer deleted"), "ok");
    setTab("offers");
  }));
}

async function openOfferForm(offer) {
  if (!state.stores.length) state.stores = await db.stores({ includeInactive: true });
  if (!state.categories) state.categories = await db.categories();
  const allProducts = state.products.length ? state.products : await db.products({ includeInactive: true });
  const o = offer || {
    store_id: (state.stores[0] || {}).id, title: "", title_en: "", discount_type: "percent", discount_value: 10,
    target_type: "category", category_slug: (state.categories[0] || {}).slug, product_ids: [], is_active: true
  };
  const { close } = openModal({
    title: offer ? T("تعديل العرض", "Edit offer") : T("عرض جديد", "New offer"),
    body: `
      <div class="form-grid">
        <div class="field"><label>${T("الشريك *", "Stand *")}</label>
          <select class="select" id="o_store">${state.stores.map((st) => `<option value="${esc(st.id)}" ${st.id === o.store_id ? "selected" : ""}>${esc(!isAr && st.name_en ? st.name_en : st.name)}</option>`).join("")}</select></div>
        <div class="field"><label>${T("نص العرض *", "Offer text *")}</label><input class="input" id="o_title" value="${esc(o.title)}" placeholder="${T("مثال: خصم 20% على الفساتين", "e.g. 20% off dresses")}"></div>
        <div class="field"><label>${T("النص بالإنجليزي", "English text")}</label><input class="input" id="o_title_en" value="${esc(o.title_en || "")}" dir="ltr" style="text-align:left" placeholder="20% off dresses"></div>
        <div class="form-grid two">
          <div class="field"><label>${T("نوع الخصم", "Discount type")}</label>
            <select class="select" id="o_dtype">
              <option value="percent" ${o.discount_type === "percent" ? "selected" : ""}>${T("نسبة %", "Percent %")}</option>
              <option value="amount" ${o.discount_type === "amount" ? "selected" : ""}>${T("مبلغ ثابت", "Fixed amount")}</option>
            </select></div>
          <div class="field"><label>${T("قيمة الخصم *", "Discount value *")}</label><input class="input" id="o_dvalue" type="number" min="0" step="1" value="${esc(String(o.discount_value ?? ""))}" inputmode="numeric"></div>
        </div>
        <div class="field"><label>${T("بينطبق على", "Applies to")}</label>
          <select class="select" id="o_target">
            <option value="category" ${o.target_type !== "products" ? "selected" : ""}>${T("قسم كامل", "A whole category")}</option>
            <option value="products" ${o.target_type === "products" ? "selected" : ""}>${T("منتجات محددة", "Specific products")}</option>
          </select></div>
        <div class="field" id="o_cat_wrap"><label>${T("القسم", "Category")}</label>
          <select class="select" id="o_cat">${state.categories.map((c) => `<option value="${esc(c.slug)}" ${c.slug === o.category_slug ? "selected" : ""}>${esc(nm(c))}</option>`).join("")}</select></div>
        <div class="field" id="o_prod_wrap" style="display:none"><label>${T("المنتجات (اختار واحد أو أكتر)", "Products (pick one or more)")}</label>
          <select class="select" id="o_products" multiple size="6">${allProducts.map((p) => `<option value="${esc(p.id)}" ${(o.product_ids || []).includes(p.id) ? "selected" : ""}>${esc(!isAr && p.title_en ? p.title_en : p.title)}</option>`).join("")}</select></div>
        <label class="row small" style="gap:8px"><input type="checkbox" id="o_active" ${o.is_active !== false ? "checked" : ""}> ${T("ظاهر في الصفحة الرئيسية", "Show on the home page")}</label>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>${T("إلغاء", "Cancel")}</button><button class="btn" id="saveOffer">${T("حفظ", "Save")}</button>`
  });
  const syncTarget = () => {
    const isProd = $("#o_target").value === "products";
    $("#o_cat_wrap").style.display = isProd ? "none" : "";
    $("#o_prod_wrap").style.display = isProd ? "" : "none";
  };
  $("#o_target").addEventListener("change", syncTarget);
  syncTarget();
  $("[data-cancel]").addEventListener("click", close);
  $("#saveOffer").addEventListener("click", async () => {
    const title = $("#o_title").value.trim();
    const value = Number($("#o_dvalue").value);
    if (!title) { toast(T("اكتب نص العرض", "Enter the offer text"), "err"); return; }
    if (!value || value <= 0) { toast(T("اكتب قيمة الخصم", "Enter the discount value"), "err"); return; }
    const target = $("#o_target").value;
    const data = {
      id: o.id, store_id: $("#o_store").value, title, title_en: $("#o_title_en").value.trim(),
      discount_type: $("#o_dtype").value, discount_value: value,
      target_type: target,
      category_slug: target === "category" ? $("#o_cat").value : null,
      product_ids: target === "products" ? [...$("#o_products").selectedOptions].map((x) => x.value) : [],
      is_active: $("#o_active").checked, sort_order: o.sort_order || 0
    };
    try {
      await db.saveOffer(data);
      toast(T("العرض اتحفظ", "Offer saved"), "ok");
      close();
      setTab("offers");
    } catch (err) { toast(T("مشكلة", "Error") + ": " + err.message, "err"); }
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
        <h2>${T("المناطق", "Areas")} (${areas.length})</h2>
        <div class="panel-tools"><button class="btn btn-sm" data-add-area>${icons.plus} ${T("منطقة جديدة", "New area")}</button></div>
      </div>
      ${areas.length ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>${T("المنطقة", "Area")}</th><th>${T("المحافظة", "Governorate")}</th><th>${T("الستاندات", "Stands")}</th><th>${T("الحالة", "Status")}</th><th></th></tr></thead>
        <tbody>${areas.map((a) => `<tr>
          <td><div class="cell-main"><img src="${esc(a.image_url || "")}" alt="">
            <div class="t"><div class="n">${esc(nm(a))}</div><div class="s" dir="ltr">${esc(a.name_en || a.slug)}</div></div></div></td>
          <td class="small">${esc(cityLabel(a.city) || "")}</td>
          <td class="small">${counts[a.slug] || 0}</td>
          <td>${a.status === "active" ? `<span class="badge badge-delivered">${T("متاحة", "Active")}</span>` : `<span class="badge">${T("قريبًا", "Soon")}</span>`}</td>
          <td><div class="row-actions">
            <button class="icon-btn" style="width:34px;height:34px" title="${T("تعديل", "Edit")}" data-edit-area="${esc(a.id)}">${icons.edit}</button>
            <button class="icon-btn" style="width:34px;height:34px;color:var(--red)" title="${T("حذف", "Delete")}" data-del-area="${esc(a.id)}">${icons.trash}</button>
          </div></td>
        </tr>`).join("")}</tbody></table></div>` : emptyState(T("لسه مفيش مناطق", "No areas yet"), T("أضف منطقة زي مدينة نصر أو المعادي", "Add an area like Nasr City or Maadi"))}
    </div>`;

  $$("#main [data-add-area]").forEach((b) => b.addEventListener("click", () => openAreaForm()));
  $$("#main [data-edit-area]").forEach((b) => b.addEventListener("click", () => openAreaForm(areas.find((a) => a.id === b.dataset.editArea))));
  $$("#main [data-del-area]").forEach((b) => b.addEventListener("click", async () => {
    const a = areas.find((x) => x.id === b.dataset.delArea);
    if (!confirm(T(`هتحذف منطقة «${a.name_ar}». الشركاء مش هتتحذف. تكمل؟`, `Delete the area “${a.name_ar}”? Stands stay.`))) return;
    await db.deleteArea(a.id);
    toast(T("المنطقة اتحذفت", "Area deleted"), "ok");
    renderAreas();
  }));
}

function openAreaForm(area) {
  const a = area || { name_ar: "", name_en: "", slug: "", city: "", image_url: "", status: "active", sort_order: (state.areas || []).length + 1 };
  const isNew = !area;
  const { close } = openModal({
    title: isNew ? T("منطقة جديدة", "New area") : T("تعديل المنطقة", "Edit area"),
    body: `
      <div class="form-grid">
        <div class="form-grid two">
          <div class="field"><label>${T("اسم المنطقة *", "Area name *")}</label><input class="input" id="a_name" value="${esc(a.name_ar)}" placeholder="مدينة نصر"></div>
          <div class="field"><label>${T("الاسم بالإنجليزي", "English name")}</label><input class="input" id="a_name_en" value="${esc(a.name_en || "")}" dir="ltr" style="text-align:left" placeholder="Nasr City"></div>
        </div>
        <div class="form-grid two">
          <div class="field"><label>${T("الرابط (slug)", "Slug")}</label><input class="input" id="a_slug" value="${esc(a.slug)}" dir="ltr" style="text-align:left" placeholder="nasr-city"></div>
          <div class="field"><label>${T("المحافظة", "Governorate")}</label><input class="input" id="a_city" value="${esc(a.city || "")}" placeholder="القاهرة"></div>
        </div>
        <div class="field"><label>${T("صورة المنطقة", "Area image")}</label><input class="input" id="a_img" value="${esc(a.image_url || "")}" dir="ltr" style="text-align:left" placeholder="لينك صورة">
          <input type="file" accept="image/*" id="a_file" hidden>
          <button type="button" class="btn btn-outline btn-sm" id="a_pick" style="justify-self:start">${icons.image} ${T("ارفع صورة", "Upload image")}</button>
        </div>
        <div class="form-grid two">
          <div class="field"><label>${T("الحالة", "Status")}</label><select class="select" id="a_status">
            <option value="active" ${a.status === "active" ? "selected" : ""}>${T("متاحة", "Active")}</option>
            <option value="coming_soon" ${a.status === "coming_soon" ? "selected" : ""}>${T("قريبًا", "Coming soon")}</option>
          </select></div>
          <div class="field"><label>${T("الترتيب", "Order")}</label><input class="input" id="a_sort" type="number" value="${esc(a.sort_order || 0)}"></div>
        </div>
      </div>`,
    footer: `<button class="btn btn-outline" data-cancel>${T("إلغاء", "Cancel")}</button><button class="btn" id="saveArea">${T("حفظ", "Save")}</button>`
  });
  $("#a_pick").addEventListener("click", () => $("#a_file").click());
  $("#a_file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { $("#a_img").value = await db.uploadImage(f); toast(T("الصورة اترفعت", "Image uploaded"), "ok"); }
    catch (err) { toast(T("فشل رفع الصورة", "Upload failed") + ": " + err.message, "err"); }
  });
  $("[data-cancel]").addEventListener("click", close);
  $("#saveArea").addEventListener("click", async () => {
    const name = $("#a_name").value.trim();
    if (!name) { toast(T("اكتب اسم المنطقة", "Enter the area name"), "err"); return; }
    const data = {
      id: a.id, name_ar: name, name_en: $("#a_name_en").value.trim(),
      slug: $("#a_slug").value.trim() || slugify($("#a_name_en").value || name),
      city: $("#a_city").value.trim(), image_url: $("#a_img").value.trim(),
      status: $("#a_status").value, sort_order: Number($("#a_sort").value || 0)
    };
    try { await db.saveArea(data); toast(T("المنطقة اتحفظت", "Area saved"), "ok"); close(); setTab("areas"); }
    catch (err) { toast(T("مشكلة", "Error") + ": " + err.message, "err"); }
  });
}

/* ------------------------------------------------------------------ الطلبات */
async function renderOrders() {
  if (MODE !== "live") {
    state.orders = [];
    $("#main").innerHTML = `
      <div class="card card-pad" style="display:grid;gap:8px">
        <h2 style="font-size:18px">${T("الطلبات بتيجي على واتساب", "Orders arrive on WhatsApp")}</h2>
        <p class="muted small" style="margin:0">${T("كل طلب بيتفتح منه رسالة واتساب على رقمك فيها الأصناف والإجمالي والعنوان. مفيش طلبات متسجلة هنا لحد ما تتوصل الداتابيز.", "Every order opens a WhatsApp message to your number with the items, total and address. Nothing is stored here until the database is connected.")}</p>
        <p class="tiny muted" style="margin:0" dir="ltr">${esc(String(CFG.adminWhatsapp || ""))}</p>
      </div>`;
    return;
  }
  const orders = await db.listOrders();
  state.orders = orders;
  const tabs = [["", T("الكل", "All")], ["new", T("جديد", "New")], ["confirmed", T("مؤكد", "Confirmed")], ["shipped", T("متشحن", "Shipped")], ["delivered", T("متسلم", "Delivered")], ["cancelled", T("ملغي", "Cancelled")]];
  const cur = state.orderStatus || "";

  $("#main").innerHTML = `
    <div class="card">
      <div class="panel-head">
        <h2>${T("الطلبات", "Orders")} (${orders.length})</h2>
        <div class="panel-tools"><div class="search-wrap"><input class="search-field" id="oSearch" placeholder="${T("رقم الطلب / اسم / موبايل", "Order number / name / phone")}"></div></div>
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
      <thead><tr><th>${T("رقم الطلب", "Order")}</th><th>${T("العميل", "Customer")}</th><th>${T("الشريك", "Stand")}</th><th>${T("المنتجات", "Items")}</th><th>${T("الإجمالي", "Total")}</th><th>${T("الحالة", "Status")}</th><th></th></tr></thead>
      <tbody>${list.map((o) => `<tr>
        <td class="bold" dir="ltr" style="text-align:start">${esc(o.order_number)}<div class="tiny muted" style="text-align:start">${esc(fmtDate(o.created_at))}</div></td>
        <td>${esc(o.customer_name)}<div class="tiny muted" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div></td>
        <td class="small">${esc((!isAr && o.store_name_en) ? o.store_name_en : (o.store_name || ""))}</td>
        <td class="small">${(o.items || []).length} ${T("قطعة", "pcs")}</td>
        <td class="bold nowrap">${money(o.total)}</td>
        <td>${statusBadge(o.status)}</td>
        <td><div class="row-actions"><button class="btn btn-outline btn-sm" data-open="${esc(o.id)}">${T("تفاصيل", "Details")}</button></div></td>
      </tr>`).join("")}</tbody></table></div>` : emptyState(T("مفيش طلبات في الفلتر ده", "No orders in this filter"));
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
    title: `${T("طلب", "Order")} ${o.order_number}`,
    body: `
      <div class="row-between"><span class="small muted">${esc(fmtDate(o.created_at))}</span>${statusBadge(o.status)}</div>
      <div class="card card-pad" style="background:var(--surface-2);border:0;display:grid;gap:6px">
        <div class="bold">${esc(o.customer_name)}</div>
        <div class="small" dir="ltr" style="text-align:start">${esc(o.customer_phone)}</div>
        <div class="small">${esc([o.customer_city, o.customer_address].filter(Boolean).join(" — "))}</div>
        ${o.notes ? `<div class="small muted">${T("ملاحظات", "Notes")}: ${esc(o.notes)}</div>` : ""}
      </div>
      <div style="display:grid;gap:8px">
        ${(o.items || []).map((i) => `<div class="mini-item">
          <img src="${esc(i.image_url || "")}" alt="">
          <div class="t"><div>${esc(itemTitle(i))}</div><div class="tiny muted">${esc([sizeLabel(i.size), colorLabel(i.color)].filter(Boolean).join(" · "))} · ${i.qty} ${T("قطعة", "pcs")}</div></div>
          <div class="small bold nowrap">${money(i.price * i.qty)}</div>
        </div>`).join("")}
      </div>
      <hr class="divider">
      <div class="row-between bold"><span>${T("الإجمالي", "Total")}</span><span>${money(o.total)}</span></div>
      <div class="tiny muted">${T("طريقة الدفع: عند الاستلام", "Payment: cash on delivery")}</div>
      <div>
        <div class="option-label">${T("تغيير حالة الطلب", "Change order status")}</div>
        <div class="pill-row">
          ${Object.entries(STATUS_LABEL).map(([k, v]) => `<button class="chip ${o.status === k ? "active" : ""}" data-set-status="${k}">${v}</button>`).join("")}
        </div>
      </div>`,
    footer: `<a class="btn btn-outline" href="${esc(wa)}" target="_blank" rel="noopener">${icons.whatsapp} ${T("واتساب العميل", "WhatsApp customer")}</a><button class="btn" data-close2>${T("تم", "Done")}</button>`
  });

  $$("[data-set-status]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await db.setOrderStatus(o.id, b.dataset.setStatus);
      toast(T("حالة الطلب اتحدثت", "Order status updated"), "ok");
      close();
      setTab(state.tab);
    } catch (err) { toast(T("مشكلة", "Error") + ": " + err.message, "err"); }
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
  initI18n();
  try {
    const user = await db.currentUser();
    if (user && user.role === "admin") { state.user = user; renderShell(); return; }
    /* لينك الأدمن الخاص: دخول مباشر في وضع الواتساب بس.
       في وضع live بيتجاهله وبيطلب تسجيل دخول حقيقي من سوبابيز. */
    if (window.STAND_ADMIN_ENTRY === true && MODE === "whatsapp" && typeof db.ownerAutoLogin === "function") {
      state.user = await db.ownerAutoLogin();
      renderShell();
      return;
    }
    renderLogin();
  } catch (err) {
    console.error(err);
    renderLogin();
  }
})();
