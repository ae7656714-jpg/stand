/* ==========================================================================
   وضع العرض التجريبي — بيانات محفوظة في متصفحك فقط
   ========================================================================== */

export const CATEGORIES = [
  { slug: "tshirts", name_ar: "تيشيرتات", name_en: "T-Shirts", sort_order: 1 },
  { slug: "shirts", name_ar: "قمصان", name_en: "Shirts", sort_order: 2 },
  { slug: "pants", name_ar: "بناطيل", name_en: "Pants", sort_order: 3 },
  { slug: "jackets", name_ar: "جواكيت", name_en: "Jackets", sort_order: 4 },
  { slug: "dresses", name_ar: "فساتين", name_en: "Dresses", sort_order: 5 },
  { slug: "abayas", name_ar: "عبايات", name_en: "Abayas", sort_order: 6 },
  { slug: "shoes", name_ar: "أحذية", name_en: "Shoes", sort_order: 7 },
  { slug: "bags", name_ar: "شنط", name_en: "Bags", sort_order: 8 },
  { slug: "accessories", name_ar: "إكسسوارات", name_en: "Accessories", sort_order: 9 },
  { slug: "kids", name_ar: "أطفال", name_en: "Kids", sort_order: 10 }
];

/* القسم الأعلى: رجالي / حريمي / إكسسوار */
export const AUDIENCES = [
  { slug: "men", name_ar: "ملابس رجالي", name_en: "For Men", img: "assets/img/products/p11.webp" },
  { slug: "women", name_ar: "ملابس حريمي", name_en: "For Women", img: "assets/img/products/p01.webp" },
  { slug: "accessories", name_ar: "اكسسوار", name_en: "Accessories", img: "assets/img/products/p22.webp" }
];

export const AREAS = [
  { id: "ar-nasr", slug: "nasr-city", name_ar: "مدينة نصر", name_en: "Nasr City", city: "القاهرة", image_url: "assets/img/products/p01.webp", status: "active", sort_order: 1 },
  { id: "ar-qobba", slug: "el-qobba", name_ar: "القبة", name_en: "El-Qobba", city: "القاهرة", image_url: "assets/img/products/p11.webp", status: "active", sort_order: 2 },
  { id: "ar-masaken", slug: "masaken-1000", name_ar: "1000 مساكن", name_en: "1000 Masaken", city: "القاهرة", image_url: "assets/img/products/p13.webp", status: "active", sort_order: 3 },
  { id: "ar-shubra-masr", slug: "shubra-masr", name_ar: "شبرا مصر", name_en: "Shubra Masr", city: "القاهرة", image_url: "assets/img/products/p17.webp", status: "active", sort_order: 4 },
  { id: "ar-shubra-kheima", slug: "shubra-el-kheima", name_ar: "شبرا الخيمة", name_en: "Shubra El Kheima", city: "القاهرة", image_url: "assets/img/products/p06.webp", status: "active", sort_order: 5 },
  { id: "ar-faisal", slug: "faisal", name_ar: "فيصل", name_en: "Faisal", city: "الجيزة", image_url: "assets/img/products/p09.webp", status: "active", sort_order: 6 }
];

const S = (id, name, name_en, slug, area_slug, city, area, desc, cover, logo, phone, owner) => ({
  id, name, name_en, slug, area_slug, city, area, description: desc, owner_name: owner || "",
  cover_url: cover, logo_url: logo, phone, whatsapp: phone,
  is_active: true, sort_order: 0, created_at: new Date().toISOString()
});

const STORES = [
  S("st-street", "ستريت لاب", "STREET LAB", "street-lab", "nasr-city", "القاهرة", "مدينة نصر",
    "ستريت وير محلي — قطع محدودة وتصاميم بتتغير كل أسبوع.", "assets/img/products/p12.webp", "assets/img/products/p14.webp", "01127553859", "محمد عادل"),
  S("st-nour", "ستاند نور", "NOUR STAND", "nour", "nasr-city", "القاهرة", "مدينة نصر",
    "فساتين وسواريهات ومناسبات — قطع محدودة.", "assets/img/products/p01.webp", "assets/img/products/p05.webp", "01127553859", "نور الهدى سامي"),
  S("st-trendz", "تريندز رجالي", "TRENDZ", "trendz", "faisal", "الجيزة", "فيصل",
    "قمصان وتيشيرتات رجالي بأسعار الجملة.", "assets/img/products/p11.webp", "assets/img/products/p13.webp", "01127553859", "أحمد فتحي"),
  S("st-vintage", "ذا فينتاج", "THE VINTAGE", "the-vintage", "el-qobba", "القاهرة", "القبة",
    "قطع فينتاج مختارة — كل قطعة واحدة بس.", "assets/img/products/p10.webp", "assets/img/products/p08.webp", "01127553859", "سارة منير"),
  S("st-safa", "أزياء الصفا", "ELSAFA", "elsafa", "shubra-masr", "القاهرة", "شبرا مصر",
    "فساتين كاجوال وسواريه بأسعار حلوة.", "assets/img/products/p09.webp", "assets/img/products/p05.webp", "01127553859", "هبة صابر"),
  S("st-kids", "كيدز ستاند", "KIDS STAND", "kids-stand", "masaken-1000", "القاهرة", "1000 مساكن",
    "ملابس أطفال من سنة لـ 12 سنة.", "assets/img/products/p06.webp", "assets/img/products/p07.webp", "01127553859", "منى رشاد"),
  S("st-khatwa", "خطوة ستاند", "KHATWA", "khatwa", "shubra-el-kheima", "القاهرة", "شبرا الخيمة",
    "أحذية وشنط ونظارات — ماركات محلية ومستوردة.", "assets/img/products/p17.webp", "assets/img/products/p26.webp", "01127553859", "خالد عبد الله")
];

let n = 0;
const P = (store_id, audience, title, cat, price, compare, sizes, colors, img, desc) => ({
  id: "pr-" + String(++n).padStart(2, "0"),
  store_id, audience, title, category_slug: cat, price, compare_at_price: compare || null,
  sizes, colors, image_url: img, images: [img], description: desc || "",
  is_active: true, stock: 10, created_at: new Date(Date.now() - n * 3600_000).toISOString()
});

const PRODUCTS = [
  /* رجالي — ستريت لاب */
  P("st-street", "men", "تيشيرت أوفرسايز مطبوع", "tshirts", 450, 650, ["S", "M", "L", "XL"], ["أبيض"], "assets/img/products/p12.webp", "قطن ثقيل 240 جرام، قصة أوفرسايز."),
  P("st-street", "men", "قميص بلايد أزرق", "shirts", 620, 900, ["M", "L", "XL"], ["أزرق"], "assets/img/products/p11.webp", "قميص بلايد قطن، مناسب للشغل واللبس اليومي."),
  P("st-street", "men", "قميص هاواي أزرق", "shirts", 480, 620, ["M", "L", "XL"], ["أزرق"], "assets/img/products/p14.webp", "قميص نص كم بطبعات صيفية."),
  /* رجالي — تريندز */
  P("st-trendz", "men", "قميص كلاسيك أزرق", "shirts", 520, 600, ["M", "L", "XL"], ["أزرق"], "assets/img/products/p15.webp", "قميص سادة بقصة slim fit."),
  P("st-trendz", "men", "قميص كاروهات أحمر", "shirts", 610, 720, ["M", "L", "XL"], ["أحمر"], "assets/img/products/p13.webp", "قميص كاروهات بقماش دافئ."),
  /* حريمي — ستاند نور */
  P("st-nour", "women", "فستان سواريه بطبعات", "dresses", 1450, 1800, ["S", "M", "L", "XL"], ["متعدد"], "assets/img/products/p01.webp", "فستان سواريه بقماش ستان ثقيل، مبطّن من الداخل."),
  P("st-nour", "women", "فستان أحمر سواريه", "dresses", 1250, null, ["S", "M", "L"], ["أحمر"], "assets/img/products/p02.webp", "فستان سواريه أحمر بقصة ضيقة."),
  P("st-nour", "women", "فستان أسود كلاسيك", "dresses", 990, 1150, ["S", "M", "L"], ["أسود"], "assets/img/products/p03.webp", "فستان قصير كلاسيك للخروجات المسائية."),
  P("st-nour", "women", "فستان منقط أبيض", "dresses", 780, null, ["M", "L", "XL"], ["أبيض"], "assets/img/products/p04.webp", "فستان صيفي خفيف بمنقط، قماش قطن."),
  /* حريمي — ذا فينتاج */
  P("st-vintage", "women", "فستان ترتان فينتاج", "dresses", 720, 950, ["S", "M"], ["أحمر"], "assets/img/products/p10.webp", "فستان ترتان بقصة واسعة من تحت."),
  P("st-vintage", "women", "فستان بيج سادة", "dresses", 620, null, ["M", "L"], ["بيج"], "assets/img/products/p08.webp", "فستان سادة بقصة مستقيمة ولون هادي."),
  /* حريمي — الصفا */
  P("st-safa", "women", "فستان مينت بفيونكة", "dresses", 690, 850, ["S", "M", "L"], ["أخضر"], "assets/img/products/p09.webp", "فستان مينت بحزام وفيونكة أمامية."),
  P("st-safa", "women", "فستان نبيتي طويل", "dresses", 890, 1100, ["S", "M", "L"], ["نبيتي"], "assets/img/products/p05.webp", "فستان طويل بأكمام، مناسب للزيارات."),
  /* أطفال */
  P("st-kids", "kids", "فستان بناتي صيفي", "kids", 390, 470, ["2-3 سنين", "4-5 سنين", "6-7 سنين"], ["أزرق"], "assets/img/products/p06.webp", "فستان قطن بناتي بأكمام كتف."),
  P("st-kids", "kids", "فستان بناتي مشجر", "kids", 450, null, ["3-4 سنين", "5-6 سنين"], ["أسود"], "assets/img/products/p07.webp", "فستان بناتي بطبعات ورد."),
  /* اكسسوار — أحذية */
  P("st-khatwa", "accessories", "باليرينا سوداء", "shoes", 320, null, ["38", "39", "40", "41"], ["أسود"], "assets/img/products/p16.webp", "باليرينا جلد صناعي، نعل مريح."),
  P("st-khatwa", "accessories", "كعب أسود كلاسيك", "shoes", 690, 850, ["36", "37", "38", "39"], ["أسود"], "assets/img/products/p17.webp", "كعب متوسط الارتفاع مناسب للمناسبات."),
  P("st-khatwa", "accessories", "كعب ذهبي", "shoes", 750, null, ["37", "38", "39"], ["ذهبي"], "assets/img/products/p18.webp", "حذاء سهرة لامع بكعب رفيع."),
  P("st-khatwa", "accessories", "كعب رمادي", "shoes", 560, 640, ["36", "37", "38"], ["رمادي"], "assets/img/products/p19.webp", "كعب كلاسيك بلون رمادي."),
  P("st-khatwa", "accessories", "كعب أحمر", "shoes", 620, 700, ["36", "37", "38"], ["أحمر"], "assets/img/products/p20.webp", "حذاء كلاسيك بلون أحمر."),
  /* اكسسوار — شنط */
  P("st-khatwa", "accessories", "شنطة يد كحلي", "bags", 890, 1050, ["مقاس واحد"], ["كحلي"], "assets/img/products/p21.webp", "شنطة يد بحزام كتف قابل للفك."),
  P("st-khatwa", "accessories", "شنطة جلد بني", "bags", 990, 1150, ["مقاس واحد"], ["بني"], "assets/img/products/p22.webp", "شنطة جلد طبيعي بتفاصيل معدنية."),
  P("st-khatwa", "accessories", "شنطة سماوي", "bags", 850, null, ["مقاس واحد"], ["سماوي"], "assets/img/products/p23.webp", "شنطة كتف صغيرة بلون سماوي."),
  P("st-khatwa", "accessories", "باك باك أبيض", "bags", 640, 780, ["مقاس واحد"], ["أبيض"], "assets/img/products/p24.webp", "باك باك صغير للخروجات."),
  P("st-khatwa", "accessories", "شنطة سوداء كلاسيك", "bags", 720, null, ["مقاس واحد"], ["أسود"], "assets/img/products/p25.webp", "شنطة سوداء بمسكة قصيرة."),
  /* اكسسوار — نظارات */
  P("st-khatwa", "accessories", "نظارة شمس سوداء", "accessories", 380, 450, ["مقاس واحد"], ["أسود"], "assets/img/products/p26.webp", "نظارة شمس بحماية UV400."),
  P("st-khatwa", "accessories", "نظارة أفياتور", "accessories", 420, null, ["مقاس واحد"], ["ذهبي"], "assets/img/products/p27.webp", "نظارة بإطار معدني خفيف."),
  P("st-khatwa", "accessories", "نظارة خضراء", "accessories", 350, 420, ["مقاس واحد"], ["أخضر"], "assets/img/products/p28.webp", "نظارة بعدسات خضراء."),
  P("st-khatwa", "accessories", "نظارة مرايا حمراء", "accessories", 390, null, ["مقاس واحد"], ["أحمر"], "assets/img/products/p29.webp", "نظارة بعدسات مرايا."),
  P("st-khatwa", "accessories", "نظارة شيلد أبيض", "accessories", 450, 520, ["مقاس واحد"], ["أبيض"], "assets/img/products/p30.webp", "نظارة شيلد بإطار عريض.")
];

/* الإنجليزية لكل منتج */
const EN_TITLES = {
  "تيشيرت أوفرسايز مطبوع": "Graphic oversized tee",
  "قميص بلايد أزرق": "Blue plaid shirt",
  "قميص هاواي أزرق": "Blue Hawaiian shirt",
  "قميص كلاسيك أزرق": "Classic blue shirt",
  "قميص كاروهات أحمر": "Red check shirt",
  "فستان سواريه بطبعات": "Printed evening gown",
  "فستان أحمر سواريه": "Red evening dress",
  "فستان أسود كلاسيك": "Black classic dress",
  "فستان منقط أبيض": "White polka-dot dress",
  "فستان ترتان فينتاج": "Vintage tartan dress",
  "فستان بيج سادة": "Beige slip dress",
  "فستان مينت بفيونكة": "Mint bow dress",
  "فستان نبيتي طويل": "Burgundy maxi dress",
  "فستان بناتي صيفي": "Girls summer dress",
  "فستان بناتي مشجر": "Girls floral dress",
  "باليرينا سوداء": "Black flats",
  "كعب أسود كلاسيك": "Black classic heels",
  "كعب ذهبي": "Gold heels",
  "كعب رمادي": "Grey heels",
  "كعب أحمر": "Red heels",
  "شنطة يد كحلي": "Navy handbag",
  "شنطة جلد بني": "Brown leather bag",
  "شنطة سماوي": "Sky blue handbag",
  "باك باك أبيض": "White backpack",
  "شنطة سوداء كلاسيك": "Black classic bag",
  "نظارة شمس سوداء": "Black sunglasses",
  "نظارة أفياتور": "Aviator sunglasses",
  "نظارة خضراء": "Green sunglasses",
  "نظارة مرايا حمراء": "Red mirror sunglasses",
  "نظارة شيلد أبيض": "White shield sunglasses"
};
PRODUCTS.forEach((p) => { p.title_en = EN_TITLES[p.title] || p.title; });

const ORDER_SEED = [
  {
    id: "or-1", order_number: "ST-261227-1001", store_id: "st-nour", store_name: "ستاند نور", store_name_en: "NOUR STAND",
    customer_name: "منة عبد الرحمن", customer_phone: "01098765432", customer_city: "القاهرة",
    customer_address: "12 شارع عباس العقاد، مدينة نصر، الدور 3", notes: "لو مفيش مقاس M هات L",
    payment_method: "cod", subtotal: 1450, shipping: 0, total: 1450, status: "new",
    created_at: new Date(Date.now() - 2 * 3600_000).toISOString(),
    items: [{ title: "فستان سواريه بطبعات", title_en: "Printed evening gown", price: 1450, qty: 1, size: "M", color: "متعدد", image_url: "assets/img/products/p01.webp" }]
  },
  {
    id: "or-2", order_number: "ST-261227-1002", store_id: "st-khatwa", store_name: "خطوة ستاند", store_name_en: "KHATWA",
    customer_name: "كريم مصطفى", customer_phone: "01122334455", customer_city: "الجيزة",
    customer_address: "8 شارع التحرير، الدقي، الدور الأول", notes: "",
    payment_method: "cod", subtotal: 1450, shipping: 0, total: 1450, status: "confirmed",
    created_at: new Date(Date.now() - 26 * 3600_000).toISOString(),
    items: [
      { title: "شنطة جلد بني", title_en: "Brown leather bag", price: 990, qty: 1, size: "مقاس واحد", color: "بني", image_url: "assets/img/products/p22.webp" },
      { title: "نظارة أفياتور", title_en: "Aviator sunglasses", price: 420, qty: 1, size: "مقاس واحد", color: "ذهبي", image_url: "assets/img/products/p27.webp" }
    ]
  },
  {
    id: "or-3", order_number: "ST-261226-1003", store_id: "st-street", store_name: "ستريت لاب", store_name_en: "STREET LAB",
    customer_name: "أحمد سيد", customer_phone: "01233445566", customer_city: "الجيزة",
    customer_address: "شارع 9، الدقي، عمارة 5", notes: "يتصل قبل التوصيل",
    payment_method: "cod", subtotal: 1070, shipping: 0, total: 1070, status: "delivered",
    created_at: new Date(Date.now() - 50 * 3600_000).toISOString(),
    items: [{ title: "تيشيرت أوفرسايز مطبوع", title_en: "Graphic oversized tee", price: 450, qty: 1, size: "L", color: "أبيض", image_url: "assets/img/products/p12.webp" },
            { title: "قميص بلايد أزرق", title_en: "Blue plaid shirt", price: 620, qty: 1, size: "XL", color: "أزرق", image_url: "assets/img/products/p11.webp" }]
  }
];

const OFFERS_SEED = [
  {
    id: "of-1", store_id: "st-nour", title: "خصم 20% على فساتين السواريه", title_en: "20% off evening gowns",
    discount_type: "percent", discount_value: 20, target_type: "category", category_slug: "dresses", product_ids: [],
    is_active: true, sort_order: 1, created_at: new Date(Date.now() - 6 * 3600_000).toISOString()
  },
  {
    id: "of-2", store_id: "st-khatwa", title: "150 ج.م خصم على أي حذاء", title_en: "EGP 150 off any pair of shoes",
    discount_type: "amount", discount_value: 150, target_type: "category", category_slug: "shoes", product_ids: [],
    is_active: true, sort_order: 2, created_at: new Date(Date.now() - 20 * 3600_000).toISOString()
  },
  {
    id: "of-3", store_id: "st-street", title: "10% على أول طلب من ستريت لاب", title_en: "10% off your first Street Lab order",
    discount_type: "percent", discount_value: 10, target_type: "products", category_slug: "", product_ids: ["pr-01", "pr-02"],
    is_active: true, sort_order: 3, created_at: new Date(Date.now() - 30 * 3600_000).toISOString()
  }
];

/* ---------------------------------------------------------------- backend */
const OWNER_KEY = "35c89e36";
const LS_KEY = "stand.demo.v7";
const AUTH_KEY = "stand.demo.auth";

const storeName = (id) => (STORES.find((s) => s.id === id) || {}).name || "";
const areaOf = (slug) => AREAS.find((a) => a.slug === slug) || null;

export class DemoDB {
  constructor() {
    this.mode = "demo";
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { try { this.data = JSON.parse(raw); } catch { this.data = null; } }
    if (!this.data || !this.data.stores || !this.data.areas) {
      this.data = { stores: STORES, products: PRODUCTS, orders: ORDER_SEED, areas: AREAS, offers: OFFERS_SEED, seq: 1004 };
      this.persist();
    }
  }
  persist() { localStorage.setItem(LS_KEY, JSON.stringify(this.data)); }
  reset() { localStorage.removeItem(LS_KEY); localStorage.removeItem(AUTH_KEY); location.reload(); }

  /* --- قراءة --- */
  async categories() { return CATEGORIES.slice().sort((a, b) => a.sort_order - b.sort_order); }

  async areas({ includeComingSoon = true } = {}) {
    const counts = {};
    this.data.stores.forEach((s) => {
      if (s.is_active) counts[s.area_slug] = (counts[s.area_slug] || 0) + 1;
    });
    return this.data.areas
      .filter((a) => includeComingSoon || a.status === "active")
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((a) => ({ ...a, store_count: counts[a.slug] || 0 }));
  }

  async areaBySlug(slug) { return this.data.areas.find((a) => a.slug === slug) || null; }

  async stores({ q = "", includeInactive = false, areaSlug = "" } = {}) {
    const term = q.trim().toLowerCase();
    const areaEn = (slug) => (this.data.areas.find((a) => a.slug === slug) || {}).name_en || "";
    return this.data.stores
      .map((st) => ({ ...st, area_en: areaEn(st.area_slug) }))
      .filter((s) => (includeInactive || s.is_active))
      .filter((s) => !areaSlug || s.area_slug === areaSlug)
      .filter((s) => !term || `${s.name} ${s.name_en || ""} ${s.city} ${s.area}`.toLowerCase().includes(term))
      .map((s) => ({ ...s, product_count: this.data.products.filter((p) => p.store_id === s.id && p.is_active).length }));
  }

  async storeBySlug(slug) { return this.data.stores.find((s) => s.slug === slug) || null; }

  async products(opts = {}) {
    const { storeId, q = "", category = "", sort = "new", limit = 0, includeInactive = false,
      minPrice = null, maxPrice = null, size = "", areaSlug = "", offersOnly = false, audience = "" } = opts;
    const term = q.trim().toLowerCase();
    let list = this.data.products.filter((p) => (includeInactive || p.is_active));
    if (storeId) list = list.filter((p) => p.store_id === storeId);
    if (category) list = list.filter((p) => p.category_slug === category);
    if (term) list = list.filter((p) => (p.title + " " + (p.description || "")).toLowerCase().includes(term));
    if (minPrice != null) list = list.filter((p) => Number(p.price) >= minPrice);
    if (maxPrice != null) list = list.filter((p) => Number(p.price) <= maxPrice);
    if (size) list = list.filter((p) => (p.sizes || []).includes(size));
    if (areaSlug) {
      const ids = this.data.stores.filter((s) => s.area_slug === areaSlug).map((s) => s.id);
      list = list.filter((p) => ids.includes(p.store_id));
    }
    if (audience) list = list.filter((p) => p.audience === audience);
    if (offersOnly) list = list.filter((p) => p.compare_at_price && Number(p.compare_at_price) > Number(p.price));
    const store = (id) => this.data.stores.find((s) => s.id === id) || {};
    list = list.map((p) => ({ ...p, store_name: store(p.store_id).name, store_name_en: store(p.store_id).name_en, store_slug: store(p.store_id).slug, area_slug: store(p.store_id).area_slug }));
    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "discount") list.sort((a, b) => disc(b) - disc(a));
    else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return limit ? list.slice(0, limit) : list;
  }

  async productById(id) {
    const p = this.data.products.find((x) => x.id === id);
    if (!p) return null;
    const store = this.data.stores.find((s) => s.id === p.store_id);
    return { ...p, store_name: store?.name, store_name_en: store?.name_en, store_slug: store?.slug, store_city: store?.city, store_area: store?.area, store_area_en: store?.area_en };
  }

  async featured(limit = 8) { return this.products({ limit }); }

  /* --- طلبات --- */
  async createOrder({ storeId, customer, items, notes = "" }) {
    const store = this.data.stores.find((s) => s.id === storeId);
    if (!store) throw new Error("الشريك غير موجود");
    let subtotal = 0;
    const lines = items.map((it) => {
      const p = this.data.products.find((x) => x.id === it.product_id);
      const price = p ? Number(p.price) : Number(it.price || 0);
      subtotal += price * it.qty;
      return {
        product_id: it.product_id, title: p ? p.title : it.title, title_en: p ? p.title_en : it.title_en, price, qty: it.qty,
        size: it.size || null, color: it.color || null, image_url: p ? p.image_url : it.image_url
      };
    });
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const order = {
      id: "or-" + Date.now(), order_number: `ST-${ymd}-${this.data.seq++}`,
      store_id: storeId, store_name: store.name, store_name_en: store.name_en,
      customer_name: customer.name, customer_phone: customer.phone, customer_city: customer.city,
      customer_address: customer.address, notes, payment_method: "cod",
      subtotal, shipping: 0, total: subtotal, status: "new", created_at: new Date().toISOString(), items: lines
    };
    this.data.orders.unshift(order);
    this.persist();
    return { order_number: order.order_number, total: order.total, store_name: store.name, id: order.id };
  }

  async orderByNumber(number, phone) {
    const digits = (s) => String(s || "").replace(/\D/g, "").slice(-9);
    return this.data.orders.find((o) => o.order_number.toLowerCase() === String(number).trim().toLowerCase() && digits(o.customer_phone) === digits(phone)) || null;
  }

  /* --- إدارة --- */
  async listOrders({ status = "", q = "" } = {}) {
    const term = q.trim().toLowerCase();
    return this.data.orders
      .filter((o) => !status || o.status === status)
      .filter((o) => !term || `${o.order_number} ${o.customer_name} ${o.customer_phone} ${(o.store_name || "")}`.toLowerCase().includes(term))
      .slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }
  async setOrderStatus(id, status) {
    const o = this.data.orders.find((x) => x.id === id);
    if (o) { o.status = status; this.persist(); }
    return o;
  }

  async saveStore(data) {
    if (data.id) Object.assign(this.data.stores.find((x) => x.id === data.id), data);
    else this.data.stores.push({
      ...data, id: "st-" + Date.now(), is_active: data.is_active !== false,
      created_at: new Date().toISOString(), sort_order: this.data.stores.length
    });
    this.persist();
  }
  async deleteStore(id) {
    this.data.stores = this.data.stores.filter((s) => s.id !== id);
    this.data.products = this.data.products.filter((p) => p.store_id !== id);
    this.persist();
  }

  async saveProduct(data) {
    if (data.id) Object.assign(this.data.products.find((x) => x.id === data.id), data);
    else this.data.products.unshift({
      ...data, id: "pr-" + Date.now(), is_active: data.is_active !== false,
      created_at: new Date().toISOString()
    });
    this.persist();
  }
  async deleteProduct(id) {
    this.data.products = this.data.products.filter((p) => p.id !== id);
    this.persist();
  }

  async saveArea(data) {
    if (data.id) Object.assign(this.data.areas.find((x) => x.id === data.id), data);
    else this.data.areas.push({ ...data, id: "ar-" + Date.now(), sort_order: this.data.areas.length + 1 });
    this.persist();
  }
  async deleteArea(id) {
    this.data.areas = this.data.areas.filter((a) => a.id !== id);
    this.persist();
  }

  async stats() {
    const orders = this.data.orders;
    return {
      stores: this.data.stores.length,
      products: this.data.products.length,
      areas: this.data.areas.length,
      orders: orders.length,
      newOrders: orders.filter((o) => o.status === "new").length,
      revenue: orders.filter((o) => o.status === "delivered").reduce((s, o) => s + Number(o.total), 0),
      pendingValue: orders.filter((o) => o.status !== "cancelled" && o.status !== "delivered").reduce((s, o) => s + Number(o.total), 0)
    };
  }

  /* --- عروض --- */
  async offers({ includeInactive = false } = {}) {
    const store = (id) => this.data.stores.find((s) => s.id === id) || {};
    return (this.data.offers || [])
      .filter((o) => includeInactive || o.is_active !== false)
      .slice()
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((o) => ({
        ...o,
        store_name: store(o.store_id).name,
        store_name_en: store(o.store_id).name_en,
        store_slug: store(o.store_id).slug
      }));
  }
  async saveOffer(data) {
    this.data.offers = this.data.offers || [];
    if (data.id) Object.assign(this.data.offers.find((o) => o.id === data.id), data);
    else this.data.offers.push({ ...data, id: "of-" + Date.now(), created_at: new Date().toISOString() });
    this.persist();
  }
  async deleteOffer(id) {
    this.data.offers = (this.data.offers || []).filter((o) => o.id !== id);
    this.persist();
  }

  async uploadImage(file) {
    const dataUrl = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file);
    });
    const img = await new Promise((res, rej) => {
      const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = dataUrl;
    });
    const max = 900;
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  }

  async signIn(email, password) {
    const hash = (str) => {
      let h = 5381;
      for (const ch of str) h = ((h * 33) ^ (ch.codePointAt(0) || 0)) >>> 0;
      return h.toString(16);
    };
    if (hash(String(email).trim().toLowerCase() + ":" + password) !== OWNER_KEY) {
      throw new Error("الإيميل أو الباسورد غلط");
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: "", role: "admin" }));
    return { email: "", role: "admin" };
  }
  async signOut() { localStorage.removeItem(AUTH_KEY); }
  async currentUser() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch { return null; }
  }
}

export const disc = (p) =>
  p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
    ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
    : 0;
