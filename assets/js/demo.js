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
  { id: "ar-heliopolis", slug: "heliopolis", name_ar: "مصر الجديدة", name_en: "Heliopolis", city: "القاهرة", image_url: "assets/img/products/p02.webp", status: "active", sort_order: 2 },
  { id: "ar-downtown", slug: "downtown", name_ar: "وسط البلد", name_en: "Downtown", city: "القاهرة", image_url: "assets/img/products/p11.webp", status: "active", sort_order: 3 },
  { id: "ar-maadi", slug: "maadi", name_ar: "المعادي", name_en: "Maadi", city: "القاهرة", image_url: "assets/img/products/p13.webp", status: "active", sort_order: 4 },
  { id: "ar-mohandessin", slug: "mohandessin", name_ar: "المهندسين", name_en: "Mohandessin", city: "الجيزة", image_url: "assets/img/products/p17.webp", status: "active", sort_order: 5 },
  { id: "ar-dokki", slug: "dokki", name_ar: "الدقي", name_en: "Dokki", city: "الجيزة", image_url: "assets/img/products/p07.webp", status: "active", sort_order: 6 },
  { id: "ar-zamalek", slug: "zamalek", name_ar: "الزمالك", name_en: "Zamalek", city: "القاهرة", image_url: "assets/img/products/p06.webp", status: "active", sort_order: 7 },
  { id: "ar-tagamoa", slug: "tagamoa", name_ar: "التجمع الخامس", name_en: "Fifth Settlement", city: "القاهرة", image_url: "assets/img/products/p10.webp", status: "coming_soon", sort_order: 8 }
];

const S = (id, name, name_en, slug, area_slug, city, area, desc, cover, logo, phone) => ({
  id, name, name_en, slug, area_slug, city, area, description: desc,
  cover_url: cover, logo_url: logo, phone, whatsapp: phone,
  is_active: true, sort_order: 0, created_at: new Date().toISOString()
});

const STORES = [
  S("st-street", "ستريت لاب", "STREET LAB", "street-lab", "downtown", "القاهرة", "وسط البلد",
    "ستريت وير محلي — قطع محدودة وتصاميم بتتغير كل أسبوع.", "assets/img/products/p12.webp", "assets/img/products/p14.webp", "01001112223"),
  S("st-nour", "ستاند نور", "NOUR STAND", "nour", "nasr-city", "القاهرة", "مدينة نصر",
    "فساتين وسواريهات ومناسبات — قطع محدودة.", "assets/img/products/p01.webp", "assets/img/products/p05.webp", "01001234567"),
  S("st-abaya", "بيت العبايات", "ABAYA HOUSE", "abaya-house", "heliopolis", "القاهرة", "مصر الجديدة",
    "عبايات خليجي وسادة وشغل يد — من S لـ 3XL.", "assets/img/products/p02.webp", "assets/img/products/p03.webp", "01112345678"),
  S("st-trendz", "تريندز رجالي", "TRENDZ", "trendz", "maadi", "القاهرة", "المعادي",
    "قمصان وتيشيرتات رجالي بأسعار الجملة.", "assets/img/products/p11.webp", "assets/img/products/p13.webp", "01223456789"),
  S("st-vintage", "ذا فينتاج", "THE VINTAGE", "the-vintage", "heliopolis", "القاهرة", "مصر الجديدة",
    "قطع فينتاج مختارة — كل قطعة واحدة بس.", "assets/img/products/p15.webp", "assets/img/products/p09.webp", "01099887766"),
  S("st-safa", "أزياء الصفا", "ELSAFA", "elsafa", "maadi", "القاهرة", "المعادي",
    "كاجوال بناتي — توبات وفساتين صيفي.", "assets/img/products/p04.webp", "assets/img/products/p08.webp", "01034567890"),
  S("st-kids", "كيدز ستاند", "KIDS STAND", "kids-stand", "dokki", "الجيزة", "الدقي",
    "ملابس أطفال من سنة لـ 12 سنة.", "assets/img/products/p07.webp", "assets/img/products/p09.webp", "01145678901"),
  S("st-khatwa", "خطوة ستاند", "KHATWA", "khatwa", "mohandessin", "القاهرة", "المهندسين",
    "أحذية وشنط ونظارات — ماركات محلية ومستوردة.", "assets/img/products/p17.webp", "assets/img/products/p22.webp", "01256789012")
];

let n = 0;
const P = (store_id, title, cat, price, compare, sizes, colors, img, desc) => ({
  id: "pr-" + String(++n).padStart(2, "0"),
  store_id, title, category_slug: cat, price, compare_at_price: compare || null,
  sizes, colors, image_url: img, images: [img], description: desc || "",
  is_active: true, stock: 10, created_at: new Date(Date.now() - n * 3600_000).toISOString()
});

const PRODUCTS = [
  /* ستريت لاب — ستريت وير */
  P("st-street", "تيشيرت أوفرسايز أسود", "tshirts", 450, 650, ["S", "M", "L", "XL"], ["أسود", "أبيض"], "assets/img/products/p12.webp", "قطن ثقيل 240 جرام، قصة أوفرسايز."),
  P("st-street", "هودي رمادي", "jackets", 620, 900, ["M", "L", "XL"], ["رمادي", "أسود"], "assets/img/products/p09.webp", "هودي بجيب كنجارو وقماش دافئ."),
  P("st-street", "جاكيت كاروهات", "jackets", 850, 1100, ["M", "L", "XL"], ["أحمر", "كحلي"], "assets/img/products/p11.webp", "جاكيت شتوي بقماش بلايد."),
  P("st-street", "تيشيرت أبيض بيسك", "tshirts", 320, null, ["S", "M", "L", "XL"], ["أبيض", "أسود"], "assets/img/products/p14.webp", "تيشيرت بيسك قطن 100%."),
  P("st-street", "قميص رجالي كاجوال", "shirts", 480, 620, ["M", "L", "XL"], ["أزرق فاتح", "أبيض"], "assets/img/products/p15.webp", "قميص نص كم كتان."),
  /* ستاند نور */
  P("st-nour", "فستان سواريه بطبعات", "dresses", 1450, 1800, ["S", "M", "L", "XL"], ["أسود", "نبيتي"], "assets/img/products/p01.webp", "فستان سواريه بقماش ستان ثقيل، مبطّن من الداخل."),
  P("st-nour", "فستان كورسيه أسود", "dresses", 1250, null, ["S", "M", "L"], ["أسود", "بني"], "assets/img/products/p02.webp", "كورسيه بتفاصيل جلد وشكير منفصل."),
  P("st-nour", "فستان قصير أسود", "dresses", 990, 1150, ["S", "M", "L"], ["أسود"], "assets/img/products/p03.webp", "فستان قصير كلاسيك للخروجات المسائية."),
  P("st-nour", "فستان منقط أبيض", "dresses", 780, null, ["M", "L", "XL"], ["أبيض", "بيج"], "assets/img/products/p04.webp", "فستان صيفي خفيف بمنقط، قماش قطن."),
  /* بيت العبايات */
  P("st-abaya", "عباية سادة سوداء", "abayas", 950, 1200, ["S", "M", "L", "XL", "2XL"], ["أسود"], "assets/img/products/p02.webp", "عباية سادة بقماش كريب ياباني، واسعة ومريحة."),
  P("st-abaya", "عباية كلوش مطرزة", "abayas", 1350, null, ["M", "L", "XL"], ["أسود", "كحلي"], "assets/img/products/p01.webp", "عباية كلوش بتطريز على الأكمام."),
  P("st-abaya", "عباية كم واسع", "abayas", 1100, 1290, ["S", "M", "L"], ["أسود", "رمادي غامق"], "assets/img/products/p03.webp", "عباية بكم واسع وقصة عصرية."),
  /* تريندز */
  P("st-trendz", "قميص كاروهات أزرق", "shirts", 540, 650, ["M", "L", "XL", "2XL"], ["أزرق", "كحلي"], "assets/img/products/p11.webp", "قميص كاروهات قطن، مناسب للشغل واللبس اليومي."),
  P("st-trendz", "تيشيرت أسود مطبوع", "tshirts", 290, null, ["M", "L", "XL"], ["أسود"], "assets/img/products/p12.webp", "تيشيرت قطن 100% بطبعة أمامية."),
  P("st-trendz", "قميص بلايد رجالي", "shirts", 610, 720, ["M", "L", "XL"], ["أحمر", "رمادي"], "assets/img/products/p13.webp", "قميص بلايد بقماش دافئ."),
  P("st-trendz", "قميص شيك رجالي", "shirts", 520, 600, ["M", "L", "XL"], ["أبيض", "كحلي"], "assets/img/products/p15.webp", "قميص سادة بقصة slim fit."),
  P("st-trendz", "بنطلون قماش كحلي", "pants", 580, 700, ["30", "32", "34", "36"], ["كحلي", "أسود"], "assets/img/products/p13.webp", "بنطلون قماش بقصة مستقيمة."),
  /* ذا فينتاج */
  P("st-vintage", "جاكيت فينتاج جلد", "jackets", 1200, 1600, ["M", "L"], ["بني", "أسود"], "assets/img/products/p05.webp", "جاكيت جلد فينتاج — قطعة واحدة."),
  P("st-vintage", "فستان فينتاج ترتان", "dresses", 720, 950, ["S", "M"], ["أحمر", "أخضر"], "assets/img/products/p10.webp", "فستان ترتان بقصة واسعة من تحت."),
  P("st-vintage", "قميص فينتاج مطبوع", "shirts", 390, null, ["M", "L"], ["أزرق", "أبيض"], "assets/img/products/p06.webp", "قميص مطبوع من التسعينات."),
  /* الصفا */
  P("st-safa", "بلوزة فروك أزرق", "tshirts", 450, 550, ["S", "M", "L"], ["أزرق", "أبيض"], "assets/img/products/p06.webp", "بلوزة فروك بأكمام قصيرة، قماش مطرز."),
  P("st-safa", "فستان رمادي كلاسيك", "dresses", 620, null, ["M", "L"], ["رمادي", "أسود"], "assets/img/products/p08.webp", "فستان بقصة مستقيمة ولون هادي."),
  P("st-safa", "توب قصير", "tshirts", 340, 420, ["S", "M", "L"], ["أبيض", "وردي"], "assets/img/products/p09.webp", "توب قطني قصير، يصلح تحت الجاكيت."),
  P("st-safa", "بنطلون جينز واسع", "pants", 690, 850, ["26", "28", "30", "32"], ["أزرق", "أسود"], "assets/img/products/p08.webp", "جينز بقصة واسعة (baggy)."),
  /* كيدز */
  P("st-kids", "فستان بناتي صيفي", "kids", 390, 470, ["2-3 سنين", "4-5 سنين", "6-7 سنين"], ["وردي", "أبيض"], "assets/img/products/p07.webp", "فستان قطن بناتي بأكمام كتف."),
  P("st-kids", "طقم بناتي كاجوال", "kids", 450, null, ["3-4 سنين", "5-6 سنين"], ["أزرق فاتح", "وردي"], "assets/img/products/p06.webp", "طقم قطعتين قطن."),
  P("st-kids", "تيشيرت أطفال مطبوع", "kids", 220, 290, ["2-3 سنين", "4-5 سنين"], ["أبيض", "أزرق"], "assets/img/products/p12.webp", "تيشيرت قطن بألوان ثابتة."),
  /* خطوة */
  P("st-khatwa", "شيبشيب بني", "shoes", 320, null, ["38", "39", "40", "41"], ["بني", "أسود"], "assets/img/products/p16.webp", "شيبشيب جلد صناعي، نعل مريح."),
  P("st-khatwa", "كعب كلاسيك", "shoes", 690, 850, ["36", "37", "38", "39"], ["أسود", "بيج"], "assets/img/products/p17.webp", "كعب متوسط الارتفاع مناسب للمناسبات."),
  P("st-khatwa", "حذاء ذهبي", "shoes", 750, null, ["37", "38", "39"], ["ذهبي"], "assets/img/products/p18.webp", "حذاء سهرة لامع بكعب رفيع."),
  P("st-khatwa", "حذاء أحمر", "shoes", 560, 640, ["36", "37", "38"], ["أحمر"], "assets/img/products/p20.webp", "حذاء كلاسيك بلون أحمر."),
  P("st-khatwa", "حذاء بامبي", "shoes", 430, 500, ["37", "38", "39", "40"], ["بيج"], "assets/img/products/p19.webp", "حذاء مسطح مريح للاستخدام اليومي."),
  P("st-khatwa", "شنطة جلد كلاسيك", "bags", 990, 1150, ["مقاس واحد"], ["بني", "أسود"], "assets/img/products/p22.webp", "شنطة جلد طبيعي بتفاصيل معدنية."),
  P("st-khatwa", "شنطة يد أزرق", "bags", 850, null, ["مقاس واحد"], ["أزرق"], "assets/img/products/p21.webp", "شنطة يد بحزام كتف قابل للفك."),
  P("st-khatwa", "باك باك أبيض", "bags", 640, 780, ["مقاس واحد"], ["أبيض"], "assets/img/products/p24.webp", "باك باك صغير للخروجات."),
  P("st-khatwa", "نظارة شمس سوداء", "accessories", 380, 450, ["مقاس واحد"], ["أسود"], "assets/img/products/p26.webp", "نظارة شمس بحماية UV400."),
  P("st-khatwa", "نظارة كلاسيك", "accessories", 420, null, ["مقاس واحد"], ["بني", "أسود"], "assets/img/products/p27.webp", "نظارة بإطار معدني خفيف.")
];

/* الإنجليزية + القسم الأعلى لكل منتج */
const EN_TITLES = {
  "تيشيرت أوفرسايز أسود": "Oversized black tee",
  "هودي رمادي": "Grey hoodie",
  "جاكيت كاروهات": "Check overshirt",
  "تيشيرت أبيض بيسك": "Essential white tee",
  "قميص رجالي كاجوال": "Casual shirt",
  "فستان سواريه بطبعات": "Printed evening gown",
  "فستان كورسيه أسود": "Black corset dress",
  "فستان قصير أسود": "Short black dress",
  "فستان منقط أبيض": "Polka-dot dress",
  "عباية سادة سوداء": "Plain black abaya",
  "عباية كلوش مطرزة": "Embroidered flared abaya",
  "عباية كم واسع": "Wide-sleeve abaya",
  "قميص كاروهات أزرق": "Blue check shirt",
  "تيشيرت أسود مطبوع": "Graphic black tee",
  "قميص بلايد رجالي": "Plaid shirt",
  "قميص شيك رجالي": "Slim-fit shirt",
  "بنطلون قماش كحلي": "Navy trousers",
  "جاكيت فينتاج جلد": "Vintage leather jacket",
  "فستان فينتاج ترتان": "Vintage tartan dress",
  "قميص فينتاج مطبوع": "Vintage printed shirt",
  "بلوزة فروك أزرق": "Blue smock top",
  "فستان رمادي كلاسيك": "Classic grey dress",
  "توب قصير": "Cropped top",
  "بنطلون جينز واسع": "Baggy jeans",
  "فستان بناتي صيفي": "Girls summer dress",
  "طقم بناتي كاجوال": "Girls casual set",
  "تيشيرت أطفال مطبوع": "Kids graphic tee",
  "شيبشيب بني": "Brown slippers",
  "كعب كلاسيك": "Classic heels",
  "حذاء ذهبي": "Gold heels",
  "حذاء أحمر": "Red heels",
  "حذاء بامبي": "Flat shoes",
  "شنطة جلد كلاسيك": "Classic leather bag",
  "شنطة يد أزرق": "Blue handbag",
  "باك باك أبيض": "White backpack",
  "نظارة شمس سوداء": "Black sunglasses",
  "نظارة كلاسيك": "Classic sunglasses"
};
const AUD_BY_STORE = { "st-street": "men", "st-trendz": "men", "st-nour": "women", "st-abaya": "women", "st-safa": "women", "st-vintage": "women", "st-kids": "kids", "st-khatwa": "accessories" };
PRODUCTS.forEach((p) => {
  p.title_en = EN_TITLES[p.title] || p.title;
  p.audience = p.category_slug === "accessories" ? "accessories" : (AUD_BY_STORE[p.store_id] || "women");
});

const ORDER_SEED = [
  {
    id: "or-1", order_number: "ST-261227-1001", store_id: "st-nour", store_name: "ستاند نور",
    customer_name: "منة عبد الرحمن", customer_phone: "01098765432", customer_city: "القاهرة",
    customer_address: "12 شارع عباس العقاد، مدينة نصر، الدور 3", notes: "لو مفيش مقاس M هات L",
    payment_method: "cod", subtotal: 1450, shipping: 0, total: 1450, status: "new",
    created_at: new Date(Date.now() - 2 * 3600_000).toISOString(),
    items: [{ title: "فستان سواريه بطبعات", price: 1450, qty: 1, size: "M", color: "أسود", image_url: "assets/img/products/p01.webp" }]
  },
  {
    id: "or-2", order_number: "ST-261227-1002", store_id: "st-khatwa", store_name: "خطوة ستاند",
    customer_name: "كريم مصطفى", customer_phone: "01122334455", customer_city: "الجيزة",
    customer_address: "8 شارع التحرير، الدقي، الدور الأول", notes: "",
    payment_method: "cod", subtotal: 1310, shipping: 0, total: 1310, status: "confirmed",
    created_at: new Date(Date.now() - 26 * 3600_000).toISOString(),
    items: [
      { title: "شنطة جلد كلاسيك", price: 990, qty: 1, size: "مقاس واحد", color: "بني", image_url: "assets/img/products/p22.webp" },
      { title: "شيبشيب بني", price: 320, qty: 1, size: "41", color: "بني", image_url: "assets/img/products/p16.webp" }
    ]
  },
  {
    id: "or-3", order_number: "ST-261226-1003", store_id: "st-street", store_name: "ستريت لاب",
    customer_name: "أحمد سيد", customer_phone: "01233445566", customer_city: "الإسكندرية",
    customer_address: "شارع 9، المعادي، عمارة 5", notes: "يتصل قبل التوصيل",
    payment_method: "cod", subtotal: 1070, shipping: 0, total: 1070, status: "delivered",
    created_at: new Date(Date.now() - 50 * 3600_000).toISOString(),
    items: [{ title: "تيشيرت أوفرسايز أسود", price: 450, qty: 1, size: "L", color: "أسود", image_url: "assets/img/products/p12.webp" },
            { title: "هودي رمادي", price: 620, qty: 1, size: "XL", color: "رمادي", image_url: "assets/img/products/p09.webp" }]
  }
];

/* ---------------------------------------------------------------- backend */
const LS_KEY = "stand.demo.v4";
const AUTH_KEY = "stand.demo.auth";

const storeName = (id) => (STORES.find((s) => s.id === id) || {}).name || "";
const areaOf = (slug) => AREAS.find((a) => a.slug === slug) || null;

export class DemoDB {
  constructor() {
    this.mode = "demo";
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { try { this.data = JSON.parse(raw); } catch { this.data = null; } }
    if (!this.data || !this.data.stores || !this.data.areas) {
      this.data = { stores: STORES, products: PRODUCTS, orders: ORDER_SEED, areas: AREAS, seq: 1004 };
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
    return { ...p, store_name: store?.name, store_slug: store?.slug, store_city: store?.city };
  }

  async featured(limit = 8) { return this.products({ limit }); }

  /* --- طلبات --- */
  async createOrder({ storeId, customer, items, notes = "" }) {
    const store = this.data.stores.find((s) => s.id === storeId);
    if (!store) throw new Error("المتجر غير موجود");
    let subtotal = 0;
    const lines = items.map((it) => {
      const p = this.data.products.find((x) => x.id === it.product_id);
      const price = p ? Number(p.price) : Number(it.price || 0);
      subtotal += price * it.qty;
      return {
        product_id: it.product_id, title: p ? p.title : it.title, price, qty: it.qty,
        size: it.size || null, color: it.color || null, image_url: p ? p.image_url : it.image_url
      };
    });
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const order = {
      id: "or-" + Date.now(), order_number: `ST-${ymd}-${this.data.seq++}`,
      store_id: storeId, store_name: store.name,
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
    if (String(email).trim().toLowerCase() !== "admin@stand.demo" || password !== "123456") {
      throw new Error("بيانات الدخول التجريبية: admin@stand.demo / 123456");
    }
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: "admin@stand.demo", role: "admin" }));
    return { email: "admin@stand.demo", role: "admin" };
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
