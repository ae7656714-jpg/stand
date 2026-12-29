/* ==========================================================================
   طبقة البيانات — Supabase في الوضع الحقيقي، أو بيانات تجريبية في المتصفح
   ========================================================================== */
import { CFG } from "./util.js";
import { DemoDB, CATEGORIES, AUDIENCES } from "./demo.js";

const url = (CFG.supabaseUrl || "").trim();
const key = (CFG.supabaseAnonKey || "").trim();
const wantedMode = String(CFG.mode || "whatsapp").toLowerCase();
const hasCreds = !!(url && key);
const libReady = typeof window !== "undefined" && !!window.supabase;

/* الوضع صريح: "live" لازم يتوصّل فعلًا، وإلا بنعلن خطأ بدل ما نشتغل ديمو في الخفاء */
const RUN_MODE = wantedMode === "live" ? (hasCreds && libReady ? "live" : "error") : "whatsapp";
export const MODE_ERROR = !hasCreds ? "missing_credentials" : (!libReady ? "library_unavailable" : "");

export const disc = (p) =>
  p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
    ? Math.round((1 - Number(p.price) / Number(p.compare_at_price)) * 100)
    : 0;

/* ---------------------------------------------------------------- Supabase */
class SupabaseDB {
  constructor(url, key) {
    this.mode = "live";
    this.sb = window.supabase.createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true }
    });
  }

  async categories() {
    const { data, error } = await this.sb.from("categories").select("*").order("sort_order");
    if (error) throw error;
    return data || [];
  }

  async areas({ includeComingSoon = true } = {}) {
    let q = this.sb.from("areas").select("*").order("sort_order");
    if (!includeComingSoon) q = q.eq("status", "active");
    const { data, error } = await q;
    if (error) throw error;
    const { data: stores } = await this.sb.from("stores").select("area_slug").eq("is_active", true);
    const counts = {};
    (stores || []).forEach((s) => { counts[s.area_slug] = (counts[s.area_slug] || 0) + 1; });
    return (data || []).map((a) => ({ ...a, store_count: counts[a.slug] || 0 }));
  }

  async areaBySlug(slug) {
    const { data, error } = await this.sb.from("areas").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data;
  }

  async stores({ q = "", includeInactive = false, areaSlug = "" } = {}) {
    let query = this.sb.from("stores").select("*").order("sort_order").order("created_at");
    if (!includeInactive) query = query.eq("is_active", true);
    if (areaSlug) query = query.eq("area_slug", areaSlug);
    const { data, error } = await query;
    if (error) throw error;
    const { data: prods } = await this.sb.from("products").select("id, store_id").eq("is_active", true);
    const counts = {};
    (prods || []).forEach((p) => { counts[p.store_id] = (counts[p.store_id] || 0) + 1; });
    const { data: areas } = await this.sb.from("areas").select("slug, name_en");
    const areaEn = {};
    (areas || []).forEach((a) => { areaEn[a.slug] = a.name_en; });
    const term = q.trim().toLowerCase();
    return (data || []).map((st) => ({ ...st, area_en: areaEn[st.area_slug] || "" }))
      .filter((s) => !term || `${s.name} ${s.name_en || ""} ${s.city || ""} ${s.area || ""}`.toLowerCase().includes(term))
      .map((s) => ({ ...s, product_count: counts[s.id] || 0 }));
  }

  async storeBySlug(slug) {
    const { data, error } = await this.sb.from("stores").select("*").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data;
  }

  async products(opts = {}) {
    const { storeId, q = "", category = "", sort = "new", limit = 0, includeInactive = false,
      minPrice = null, maxPrice = null, size = "", areaSlug = "", offersOnly = false, audience = "" } = opts;
    let query = this.sb.from("products").select("*, stores(name, name_en, slug, area_slug)");
    if (!includeInactive) query = query.eq("is_active", true);
    if (storeId) query = query.eq("store_id", storeId);
    if (category) query = query.eq("category_slug", category);
    if (q.trim()) query = query.ilike("title", `%${q.trim()}%`);
    if (minPrice != null) query = query.gte("price", minPrice);
    if (maxPrice != null) query = query.lte("price", maxPrice);
    if (size) query = query.contains("sizes", [size]);
    if (areaSlug) {
      const { data: st } = await this.sb.from("stores").select("id").eq("area_slug", areaSlug);
      const ids = (st || []).map((s) => s.id);
      if (!ids.length) return [];
      query = query.in("store_id", ids);
    }
    if (audience) query = query.eq("audience", audience);
    if (offersOnly) query = query.not("compare_at_price", "is", null).gt("compare_at_price", 0);
    if (sort === "price_asc") query = query.order("price", { ascending: true });
    else if (sort === "price_desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) throw error;
    let list = (data || []).map((p) => ({
      ...p,
      store_name: p.stores?.name,
      store_name_en: p.stores?.name_en,
      store_slug: p.stores?.slug,
      area_slug: p.stores?.area_slug
    }));
    if (offersOnly) list = list.filter((p) => Number(p.compare_at_price) > Number(p.price));
    if (sort === "discount") list.sort((a, b) => disc(b) - disc(a));
    return list;
  }

  async productById(id) {
    const { data, error } = await this.sb.from("products").select("*, stores(name, slug, city)").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return { ...data, store_name: data.stores?.name, store_slug: data.stores?.slug, store_city: data.stores?.city };
  }

  async featured(limit = 8) { return this.products({ limit }); }

  async createOrder({ storeId, customer, items, notes = "" }) {
    const { data, error } = await this.sb.rpc("create_order", {
      p_store_id: storeId,
      p_customer: { name: customer.name, phone: customer.phone, city: customer.city, address: customer.address },
      p_items: items.map((i) => ({ product_id: i.product_id, qty: i.qty, size: i.size, color: i.color })),
      p_notes: notes
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    return { order_number: row.order_number, total: Number(row.total) };
  }

  async orderByNumber(number, phone) {
    const { data, error } = await this.sb.rpc("get_order", { p_number: number.trim(), p_phone: phone.trim() });
    if (error) throw error;
    return data || null;
  }

  async listOrders({ status = "", q = "" } = {}) {
    let query = this.sb.from("orders").select("*, order_items(*), stores(name, name_en)").order("created_at", { ascending: false });
    if (status) query = query.eq("status", status);
    const { data, error } = await query;
    if (error) throw error;
    const term = q.trim().toLowerCase();
    return (data || [])
      .map((o) => ({ ...o, store_name: o.stores?.name, store_name_en: o.stores?.name_en, items: o.order_items || [] }))
      .filter((o) => !term || `${o.order_number} ${o.customer_name} ${o.customer_phone} ${o.store_name || ""}`.toLowerCase().includes(term));
  }

  async setOrderStatus(id, status) {
    const { error } = await this.sb.from("orders").update({ status }).eq("id", id);
    if (error) throw error;
  }

  async saveStore(data) {
    const payload = {
      name: data.name, name_en: data.name_en || null, slug: data.slug,
      city: data.city || null, area: data.area || null, area_slug: data.area_slug || null,
      description: data.description || null, phone: data.phone || null,
      whatsapp: data.whatsapp || data.phone || null,
      logo_url: data.logo_url || null, cover_url: data.cover_url || null,
      is_active: data.is_active !== false
    };
    if (data.id) {
      const { error } = await this.sb.from("stores").update(payload).eq("id", data.id);
      if (error) throw error;
    } else {
      const { error } = await this.sb.from("stores").insert(payload);
      if (error) throw error;
    }
  }

  async deleteStore(id) {
    const { error } = await this.sb.from("stores").delete().eq("id", id);
    if (error) throw error;
  }

  async saveArea(data) {
    const payload = {
      slug: data.slug, name_ar: data.name_ar, name_en: data.name_en || null,
      city: data.city || null, image_url: data.image_url || null,
      status: data.status || "active", sort_order: Number(data.sort_order || 0)
    };
    if (data.id) {
      const { error } = await this.sb.from("areas").update(payload).eq("id", data.id);
      if (error) throw error;
    } else {
      const { error } = await this.sb.from("areas").insert(payload);
      if (error) throw error;
    }
  }

  async deleteArea(id) {
    const { error } = await this.sb.from("areas").delete().eq("id", id);
    if (error) throw error;
  }

  async saveProduct(data) {
    const payload = {
      store_id: data.store_id, title: data.title, description: data.description || null,
      category_slug: data.category_slug || null, price: Number(data.price),
      compare_at_price: data.compare_at_price ? Number(data.compare_at_price) : null,
      sizes: data.sizes || [], colors: data.colors || [],
      image_url: (data.images && data.images[0]) || data.image_url || null,
      images: data.images || [], stock: data.stock ?? null, is_active: data.is_active !== false
    };
    if (data.id) {
      const { error } = await this.sb.from("products").update(payload).eq("id", data.id);
      if (error) throw error;
    } else {
      const { error } = await this.sb.from("products").insert(payload);
      if (error) throw error;
    }
  }

  async deleteProduct(id) {
    const { error } = await this.sb.from("products").delete().eq("id", id);
    if (error) throw error;
  }

  async stats() {
    const [stores, products, orders, areas] = await Promise.all([
      this.sb.from("stores").select("id", { count: "exact", head: true }),
      this.sb.from("products").select("id", { count: "exact", head: true }),
      this.sb.from("orders").select("status, total"),
      this.sb.from("areas").select("id", { count: "exact", head: true })
    ]);
    const rows = orders.data || [];
    return {
      stores: stores.count || 0,
      products: products.count || 0,
      areas: areas.count || 0,
      orders: rows.length,
      newOrders: rows.filter((o) => o.status === "new").length,
      revenue: rows.filter((o) => o.status === "delivered").reduce((s, o) => s + Number(o.total || 0), 0),
      pendingValue: rows.filter((o) => o.status !== "cancelled" && o.status !== "delivered").reduce((s, o) => s + Number(o.total || 0), 0)
    };
  }

  /* --- عروض --- */
  async offers({ includeInactive = false } = {}) {
    let q = this.sb.from("offers").select("*, stores(name, name_en, slug)").order("sort_order");
    if (!includeInactive) q = q.eq("is_active", true);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map((o) => ({
      ...o,
      store_name: o.stores?.name,
      store_name_en: o.stores?.name_en,
      store_slug: o.stores?.slug
    }));
  }
  async saveOffer(data) {
    const payload = {
      store_id: data.store_id, title: data.title, title_en: data.title_en || null,
      discount_type: data.discount_type, discount_value: Number(data.discount_value) || 0,
      target_type: data.target_type || "category", category_slug: data.category_slug || null,
      product_ids: data.product_ids || [], is_active: data.is_active !== false,
      sort_order: Number(data.sort_order) || 0
    };
    if (data.id) {
      const { error } = await this.sb.from("offers").update(payload).eq("id", data.id);
      if (error) throw error;
    } else {
      const { error } = await this.sb.from("offers").insert(payload);
      if (error) throw error;
    }
  }
  async deleteOffer(id) {
    const { error } = await this.sb.from("offers").delete().eq("id", id);
    if (error) throw error;
  }

  async uploadImage(file) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace("jpeg", "jpg");
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await this.sb.storage.from("product-images").upload(path, file, { cacheControl: "31536000", upsert: false });
    if (error) throw error;
    const { data } = this.sb.storage.from("product-images").getPublicUrl(path);
    return data.publicUrl;
  }

  async signIn(email, password) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message === "Invalid login credentials" ? "الإيميل أو الباسورد غلط" : error.message);
    const { data: prof, error: perr } = await this.sb.from("profiles").select("role, email").eq("id", data.user.id).maybeSingle();
    if (perr) throw perr;
    return { email: data.user.email, role: prof?.role || "seller" };
  }

  async signOut() { await this.sb.auth.signOut(); }

  async currentUser() {
    const { data } = await this.sb.auth.getSession();
    const user = data?.session?.user;
    if (!user) return null;
    const { data: prof } = await this.sb.from("profiles").select("role, email").eq("id", user.id).maybeSingle();
    return { email: user.email, role: prof?.role || "seller" };
  }
}

/* ----------------------------------------------------------------- خطأ */
class BrokenDB {
  constructor() { this.mode = "error"; }
  _fail() { throw new Error("DATABASE_UNAVAILABLE"); }
  async categories() { this._fail(); }
  async areas() { this._fail(); }
  async areaBySlug() { this._fail(); }
  async stores() { this._fail(); }
  async storeBySlug() { this._fail(); }
  async products() { this._fail(); }
  async productById() { this._fail(); }
  async featured() { this._fail(); }
  async offers() { this._fail(); }
  async stats() { this._fail(); }
  async listOrders() { this._fail(); }
  async orderByNumber() { this._fail(); }
  async createOrder() { this._fail(); }
  async saveStore() { this._fail(); }
  async deleteStore() { this._fail(); }
  async saveProduct() { this._fail(); }
  async deleteProduct() { this._fail(); }
  async saveArea() { this._fail(); }
  async deleteArea() { this._fail(); }
  async saveOffer() { this._fail(); }
  async deleteOffer() { this._fail(); }
  async uploadImage() { this._fail(); }
  async signIn() { this._fail(); }
  async signOut() { this._fail(); }
  async currentUser() { return null; }
  reset() { /* ممنوع في وضع حقيقي */ }
}

/* ---------------------------------------------------------------- اختيار */
export const db = RUN_MODE === "live" ? new SupabaseDB(url, key) : (RUN_MODE === "whatsapp" ? new DemoDB() : new BrokenDB());
export const MODE = RUN_MODE;
export const DB_ERROR = RUN_MODE === "error" ? MODE_ERROR : "";
export const CATS = CATEGORIES;
export { AUDIENCES };
export const isDemo = MODE === "whatsapp";
