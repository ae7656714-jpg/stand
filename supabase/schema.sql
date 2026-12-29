-- ============================================================================
--  ستاند | Stand — مخطط قاعدة البيانات على Supabase
--  شغّل الملف ده كامل مرة واحدة من: Supabase Dashboard → SQL Editor → New query
--  الملف آمن للتشغيل أكتر من مرة (بيستخدم if not exists / drop policy if exists)
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1) الأقسام
-- ============================================================================
create table if not exists public.categories (
  slug        text primary key,
  name_ar     text not null,
  name_en     text,
  sort_order  int  not null default 0
);

insert into public.categories (slug, name_ar, name_en, sort_order) values
  ('tshirts',     'تيشيرتات',  'T-Shirts',    1),
  ('shirts',      'قمصان',     'Shirts',      2),
  ('pants',       'بناطيل',    'Pants',       3),
  ('jackets',     'جواكيت',    'Jackets',     4),
  ('dresses',     'فساتين',    'Dresses',     5),
  ('abayas',      'عبايات',    'Abayas',      6),
  ('shoes',       'أحذية',     'Shoes',       7),
  ('bags',        'شنط',       'Bags',        8),
  ('accessories', 'إكسسوارات', 'Accessories', 9),
  ('kids',        'أطفال',     'Kids',       10)
on conflict (slug) do update set name_ar = excluded.name_ar, sort_order = excluded.sort_order;

-- ============================================================================
-- 2) حسابات الدخول (أدمن الموقع)
--    أول حساب يتعمل بيبقى أدمن تلقائيًا، وأي حساب بعده بيبقى seller عادي (مش بيدخل حاجة)
-- ============================================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'seller' check (role in ('admin', 'seller')),
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_first_admin boolean;
begin
  select not exists (select 1 from public.profiles where role = 'admin') into v_first_admin;
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''),
          case when v_first_admin then 'admin' else 'seller' end)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;


-- ============================================================================
-- 3) المناطق (Shop by area)
-- ============================================================================
create table if not exists public.areas (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name_ar     text not null,
  name_en     text,
  city        text,
  image_url   text,
  status      text not null default 'active' check (status in ('active', 'coming_soon')),
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

insert into public.areas (slug, name_ar, name_en, city, image_url, status, sort_order) values
  ('nasr-city',        'مدينة نصر',   'Nasr City',        'القاهرة', 'assets/img/products/p01.webp', 'active', 1),
  ('el-qobba',         'القبة',       'El-Qobba',         'القاهرة', 'assets/img/products/p11.webp', 'active', 2),
  ('masaken-1000',     '1000 مساكن',  '1000 Masaken',     'القاهرة', 'assets/img/products/p13.webp', 'active', 3),
  ('shubra-masr',      'شبرا مصر',    'Shubra Masr',      'القاهرة', 'assets/img/products/p17.webp', 'active', 4),
  ('shubra-el-kheima', 'شبرا الخيمة', 'Shubra El Kheima', 'القاهرة', 'assets/img/products/p06.webp', 'active', 5),
  ('faisal',           'فيصل',        'Faisal',           'الجيزة',  'assets/img/products/p09.webp', 'active', 6)
on conflict (slug) do nothing;

-- ============================================================================
-- 4) المتاجر / الستاندات
-- ============================================================================
create table if not exists public.stores (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid references auth.users(id) on delete set null,   -- فاضي = متجر تابع للإدارة
  name        text not null,
  name_en     text,
  owner_name  text,
  slug        text not null unique,
  city        text,
  area        text,
  area_slug   text references public.areas(slug) on update cascade on delete set null,
  description text,
  phone       text,
  whatsapp    text,
  logo_url    text,
  cover_url   text,
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================================
-- 4) المنتجات
-- ============================================================================
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  store_id          uuid not null references public.stores(id) on delete cascade,
  title             text not null,
  title_en          text,
  description       text,
  description_en    text,
  audience          text not null default 'women' check (audience in ('men','women','accessories','kids')),
  category_slug     text references public.categories(slug) on update cascade on delete set null,
  price             numeric(10,2) not null check (price >= 0),
  compare_at_price  numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  sizes             text[] not null default '{}',
  colors            text[] not null default '{}',
  image_url         text,
  images            text[] not null default '{}',
  stock             int,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists products_store_idx    on public.products (store_id);
create index if not exists products_category_idx on public.products (category_slug);
create index if not exists products_audience_idx on public.products (audience);
create index if not exists products_active_idx   on public.products (is_active, created_at desc);

-- ============================================================================
-- 5) الطلبات
-- ============================================================================
create sequence if not exists public.order_seq start 1001;

create or replace function public.next_order_number()
returns text
language plpgsql
as $$
begin
  return 'ST-' || to_char(now(), 'YYMMDD') || '-' || lpad(nextval('public.order_seq')::text, 4, '0');
end;
$$;

create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique default public.next_order_number(),
  store_id         uuid not null references public.stores(id) on delete restrict,
  customer_name    text not null,
  customer_phone   text not null,
  customer_city    text,
  customer_address text,
  notes            text,
  payment_method   text not null default 'cod' check (payment_method in ('cod')),
  subtotal         numeric(10,2) not null default 0,
  shipping         numeric(10,2) not null default 0,
  total            numeric(10,2) not null default 0,
  status           text not null default 'new' check (status in ('new','confirmed','shipped','delivered','cancelled')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists orders_store_idx   on public.orders (store_id);
create index if not exists orders_status_idx  on public.orders (status, created_at desc);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  title       text not null,
  price       numeric(10,2) not null default 0,
  qty         int not null default 1 check (qty > 0),
  size        text,
  color       text,
  image_url   text,
  title_en    text
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- تحديث updated_at تلقائيًا
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists stores_touch on public.stores;
create trigger stores_touch before update on public.stores for each row execute function public.touch_updated_at();
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- ============================================================================
-- 6) إنشاء الطلب (زائر بدون حساب) — بيحسب السعر من الداتابيز نفسها
-- ============================================================================
create or replace function public.create_order(
  p_store_id uuid,
  p_customer jsonb,
  p_items    jsonb,
  p_notes    text default null
)
returns table (order_number text, total numeric)
language plpgsql
security definer set search_path = public
as $$
declare
  v_order_id  uuid;
  v_number    text;
  v_subtotal  numeric := 0;
  v_item      jsonb;
  v_product   public.products;
  v_qty       int;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_ORDER';
  end if;
  if coalesce(p_customer->>'name', '') = '' or coalesce(p_customer->>'phone', '') = '' then
    raise exception 'CUSTOMER_REQUIRED';
  end if;
  if not exists (select 1 from public.stores s where s.id = p_store_id and s.is_active) then
    raise exception 'STORE_NOT_FOUND';
  end if;

  insert into public.orders (store_id, customer_name, customer_phone, customer_city, customer_address, notes, payment_method)
  values (
    p_store_id,
    p_customer->>'name',
    p_customer->>'phone',
    p_customer->>'city',
    p_customer->>'address',
    p_notes,
    'cod'
  )
  returning id into v_order_id;

  select o.order_number into v_number from public.orders o where o.id = v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and is_active;

    if v_product.id is null then
      continue;
    end if;

    v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));

    insert into public.order_items (order_id, product_id, title, title_en, price, qty, size, color, image_url)
    values (v_order_id, v_product.id, v_product.title, v_product.title_en, v_product.price, v_qty,
            v_item->>'size', v_item->>'color',
            coalesce(v_product.image_url, (v_product.images)[1]));

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  if v_subtotal = 0 then
    raise exception 'EMPTY_ORDER';
  end if;

  update public.orders set subtotal = v_subtotal, total = v_subtotal where id = v_order_id;

  return query select v_number, v_subtotal;
end;
$$;

grant execute on function public.create_order(uuid, jsonb, jsonb, text) to anon, authenticated;

-- ============================================================================
-- 7) تتبع الطلب (برقم الطلب + رقم الموبايل)
-- ============================================================================
create or replace function public.get_order(p_number text, p_phone text)
returns jsonb
language sql
security definer set search_path = public
as $$
  select jsonb_build_object(
    'order_number', o.order_number,
    'status',       o.status,
    'created_at',   o.created_at,
    'total',        o.total,
    'customer_name', o.customer_name,
    'store_name',   s.name,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', i.title, 'qty', i.qty, 'price', i.price,
        'size', i.size, 'color', i.color, 'image_url', i.image_url))
      from public.order_items i where i.order_id = o.id), '[]'::jsonb)
  )
  from public.orders o
  join public.stores s on s.id = o.store_id
  where o.order_number = trim(p_number)
    and right(regexp_replace(coalesce(o.customer_phone,''), '\D', '', 'g'), 9)
      = right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 9)
  limit 1;
$$;

grant execute on function public.get_order(text, text) to anon, authenticated;

-- ============================================================================
-- 8) صلاحيات الوصول (Row Level Security)
-- ============================================================================
alter table public.categories  enable row level security;
alter table public.areas       enable row level security;
alter table public.profiles    enable row level security;
alter table public.stores      enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- الأقسام: قراءة للكل، تعديل للإدارة فقط
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- المناطق: قراءة للكل، تعديل للإدارة
drop policy if exists areas_read on public.areas;
create policy areas_read on public.areas for select using (true);
drop policy if exists areas_admin on public.areas;
create policy areas_admin on public.areas for all using (public.is_admin()) with check (public.is_admin());

-- الحسابات: كل واحد يشوف حسابه، والإدارة تشوف الكل
drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- منع أي حد من تغيير دوره بنفسه
revoke update on table public.profiles from anon, authenticated;
grant update (full_name) on table public.profiles to authenticated;

-- المتاجر: الظاهر للكل، والباقي للإدارة (أو صاحب المتجر لو اتفعل وضع البائعين بعدين)
drop policy if exists stores_read on public.stores;
create policy stores_read on public.stores for select using (is_active or public.is_admin() or owner_id = auth.uid());
drop policy if exists stores_admin on public.stores;
create policy stores_admin on public.stores for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists stores_owner_write on public.stores;
create policy stores_owner_write on public.stores for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- المنتجات: الظاهر والتابع لمتجر ظاهر للكل، والتعديل للإدارة (أو صاحب المتجر)
drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (
  public.is_admin()
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
  or (is_active and exists (select 1 from public.stores s where s.id = store_id and s.is_active))
);
drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists products_owner_write on public.products;
create policy products_owner_write on public.products for all
  using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- الطلبات: مفيش قراءة للزائر — الإنشاء بيتم من دالة create_order الآمنة
drop policy if exists orders_admin_read on public.orders;
create policy orders_admin_read on public.orders for select using (
  public.is_admin()
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
);
drop policy if exists orders_admin_write on public.orders;
create policy orders_admin_write on public.orders for update using (
  public.is_admin()
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
) with check (
  public.is_admin()
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid())
);

drop policy if exists order_items_admin_read on public.order_items;
create policy order_items_admin_read on public.order_items for select using (
  public.is_admin()
  or exists (
    select 1 from public.orders o join public.stores s on s.id = o.store_id
    where o.id = order_id and s.owner_id = auth.uid())
);


-- ============================================================================
-- 8.5) حدود مفتاح anon (المفتاح العام اللي بيوصل في الموقع)
--   مسموح لـ anon: قراءة الشركاء/المنتجات/المناطق/الأقسام/العروض الظاهرة بس،
--                  وإنشاء طلب من خلال create_order فقط، وتتبع طلب برقمه وموبايله.
--   ممنوع تمامًا: أي insert/update/delete مباشر على الجداول، أو قراءة طلبات
--                 أو بيانات عملاء تانيين (مفيش policy للقراءة العامة على orders).
-- ============================================================================
revoke all on table public.categories, public.areas, public.stores, public.products,
  public.offers, public.orders, public.order_items, public.profiles from anon;
grant select on table public.categories, public.areas, public.stores, public.products, public.offers to anon;
grant execute on function public.create_order(uuid, jsonb, jsonb, text) to anon;
grant execute on function public.get_order(text, text) to anon;

-- نفس الحدود لحسابات الشركاء (authenticated) على مستوى الجداول:
-- القراءة زي anon، والكتابة بتمر على الـ policies اللي فوق (أدمن أو صاحب الشريك بس)
revoke all on table public.orders, public.order_items from authenticated;
grant select on table public.orders, public.order_items to authenticated;
grant update on table public.orders to authenticated;

-- ============================================================================
-- 9) تخزين صور المنتجات
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg','image/png','image/webp','image/avif','image/gif'])
on conflict (id) do update set public = true;

drop policy if exists "product images read" on storage.objects;
create policy "product images read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product images admin insert" on storage.objects;
create policy "product images admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin update" on storage.objects;
create policy "product images admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product images admin delete" on storage.objects;
create policy "product images admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());

-- ============================================================================
-- 10) بيانات تجريبية (اختياري — امسح القسم ده لو مش عايزه)
-- ============================================================================
insert into public.stores (name, name_en, owner_name, slug, city, area, area_slug, description, phone, whatsapp, cover_url, logo_url, sort_order)
values
  ('ستريت لاب',    'STREET LAB',  'محمد عادل',      'street-lab',  'القاهرة', 'مدينة نصر',   'nasr-city',        'ستريت وير محلي — قطع محدودة وتصاميم بتتغير كل أسبوع.', '01127553859', '01127553859', 'assets/img/products/p12.webp', 'assets/img/products/p14.webp', 1),
  ('ستاند نور',    'NOUR STAND',  'نور الهدى سامي', 'nour',        'القاهرة', 'مدينة نصر',   'nasr-city',        'فساتين وسواريهات ومناسبات — قطع محدودة.',              '01127553859', '01127553859', 'assets/img/products/p01.webp', 'assets/img/products/p05.webp', 2),
  ('تريندز رجالي', 'TRENDZ',      'أحمد فتحي',      'trendz',      'الجيزة',  'فيصل',        'faisal',           'قمصان وتيشيرتات رجالي بأسعار الجملة.',                  '01127553859', '01127553859', 'assets/img/products/p11.webp', 'assets/img/products/p13.webp', 3),
  ('ذا فينتاج',    'THE VINTAGE', 'سارة منير',      'the-vintage', 'القاهرة', 'القبة',       'el-qobba',         'قطع فينتاج مختارة — كل قطعة واحدة بس.',                 '01127553859', '01127553859', 'assets/img/products/p10.webp', 'assets/img/products/p08.webp', 4),
  ('أزياء الصفا',  'ELSAFA',      'هبة صابر',       'elsafa',      'القاهرة', 'شبرا مصر',    'shubra-masr',      'فساتين كاجوال وسواريه بأسعار حلوة.',                    '01127553859', '01127553859', 'assets/img/products/p09.webp', 'assets/img/products/p05.webp', 5),
  ('كيدز ستاند',   'KIDS STAND',  'منى رشاد',       'kids-stand',  'القاهرة', '1000 مساكن',  'masaken-1000',     'ملابس أطفال من سنة لـ 12 سنة.',                         '01127553859', '01127553859', 'assets/img/products/p06.webp', 'assets/img/products/p07.webp', 6),
  ('خطوة ستاند',   'KHATWA',      'خالد عبد الله',  'khatwa',      'القاهرة', 'شبرا الخيمة', 'shubra-el-kheima', 'أحذية وشنط ونظارات — ماركات محلية ومستوردة.',            '01127553859', '01127553859', 'assets/img/products/p17.webp', 'assets/img/products/p26.webp', 7)
on conflict (slug) do nothing;

insert into public.products (store_id, title, category_slug, price, compare_at_price, sizes, colors, image_url, images, stock, description, audience)
select s.id, v.title, v.cat, v.price, v.compare, v.sizes, v.colors, v.img, array[v.img], 10, v.descr, v.audience
from (values
  ('street-lab', 'men', 'تيشيرت أوفرسايز مطبوع', 'tshirts', 450::numeric, 650::numeric, array['S','M','L','XL'], array['أبيض'], 'assets/img/products/p12.webp', 'قطن ثقيل 240 جرام، قصة أوفرسايز.'),
  ('street-lab', 'men', 'قميص بلايد أزرق', 'shirts', 620::numeric, 900::numeric, array['M','L','XL'], array['أزرق'], 'assets/img/products/p11.webp', 'قميص بلايد قطن، مناسب للشغل واللبس اليومي.'),
  ('street-lab', 'men', 'قميص هاواي أزرق', 'shirts', 480::numeric, 620::numeric, array['M','L','XL'], array['أزرق'], 'assets/img/products/p14.webp', 'قميص نص كم بطبعات صيفية.'),
  ('trendz', 'men', 'قميص كلاسيك أزرق', 'shirts', 520::numeric, 600::numeric, array['M','L','XL'], array['أزرق'], 'assets/img/products/p15.webp', 'قميص سادة بقصة slim fit.'),
  ('trendz', 'men', 'قميص كاروهات أحمر', 'shirts', 610::numeric, 720::numeric, array['M','L','XL'], array['أحمر'], 'assets/img/products/p13.webp', 'قميص كاروهات بقماش دافئ.'),
  ('nour', 'women', 'فستان سواريه بطبعات', 'dresses', 1450::numeric, 1800::numeric, array['S','M','L','XL'], array['متعدد'], 'assets/img/products/p01.webp', 'فستان سواريه بقماش ستان ثقيل، مبطّن من الداخل.'),
  ('nour', 'women', 'فستان أحمر سواريه', 'dresses', 1250::numeric, null::numeric, array['S','M','L'], array['أحمر'], 'assets/img/products/p02.webp', 'فستان سواريه أحمر بقصة ضيقة.'),
  ('nour', 'women', 'فستان أسود كلاسيك', 'dresses', 990::numeric, 1150::numeric, array['S','M','L'], array['أسود'], 'assets/img/products/p03.webp', 'فستان قصير كلاسيك للخروجات المسائية.'),
  ('nour', 'women', 'فستان منقط أبيض', 'dresses', 780::numeric, null::numeric, array['M','L','XL'], array['أبيض'], 'assets/img/products/p04.webp', 'فستان صيفي خفيف بمنقط، قماش قطن.'),
  ('the-vintage', 'women', 'فستان ترتان فينتاج', 'dresses', 720::numeric, 950::numeric, array['S','M'], array['أحمر'], 'assets/img/products/p10.webp', 'فستان ترتان بقصة واسعة من تحت.'),
  ('the-vintage', 'women', 'فستان بيج سادة', 'dresses', 620::numeric, null::numeric, array['M','L'], array['بيج'], 'assets/img/products/p08.webp', 'فستان سادة بقصة مستقيمة ولون هادي.'),
  ('elsafa', 'women', 'فستان مينت بفيونكة', 'dresses', 690::numeric, 850::numeric, array['S','M','L'], array['أخضر'], 'assets/img/products/p09.webp', 'فستان مينت بحزام وفيونكة أمامية.'),
  ('elsafa', 'women', 'فستان نبيتي طويل', 'dresses', 890::numeric, 1100::numeric, array['S','M','L'], array['نبيتي'], 'assets/img/products/p05.webp', 'فستان طويل بأكمام، مناسب للزيارات.'),
  ('kids-stand', 'kids', 'فستان بناتي صيفي', 'kids', 390::numeric, 470::numeric, array['2-3 سنين','4-5 سنين','6-7 سنين'], array['أزرق'], 'assets/img/products/p06.webp', 'فستان قطن بناتي بأكمام كتف.'),
  ('kids-stand', 'kids', 'فستان بناتي مشجر', 'kids', 450::numeric, null::numeric, array['3-4 سنين','5-6 سنين'], array['أسود'], 'assets/img/products/p07.webp', 'فستان بناتي بطبعات ورد.'),
  ('khatwa', 'accessories', 'باليرينا سوداء', 'shoes', 320::numeric, null::numeric, array['38','39','40','41'], array['أسود'], 'assets/img/products/p16.webp', 'باليرينا جلد صناعي، نعل مريح.'),
  ('khatwa', 'accessories', 'كعب أسود كلاسيك', 'shoes', 690::numeric, 850::numeric, array['36','37','38','39'], array['أسود'], 'assets/img/products/p17.webp', 'كعب متوسط الارتفاع مناسب للمناسبات.'),
  ('khatwa', 'accessories', 'كعب ذهبي', 'shoes', 750::numeric, null::numeric, array['37','38','39'], array['ذهبي'], 'assets/img/products/p18.webp', 'حذاء سهرة لامع بكعب رفيع.'),
  ('khatwa', 'accessories', 'كعب رمادي', 'shoes', 560::numeric, 640::numeric, array['36','37','38'], array['رمادي'], 'assets/img/products/p19.webp', 'كعب كلاسيك بلون رمادي.'),
  ('khatwa', 'accessories', 'كعب أحمر', 'shoes', 620::numeric, 700::numeric, array['36','37','38'], array['أحمر'], 'assets/img/products/p20.webp', 'حذاء كلاسيك بلون أحمر.'),
  ('khatwa', 'accessories', 'شنطة يد كحلي', 'bags', 890::numeric, 1050::numeric, array['مقاس واحد'], array['كحلي'], 'assets/img/products/p21.webp', 'شنطة يد بحزام كتف قابل للفك.'),
  ('khatwa', 'accessories', 'شنطة جلد بني', 'bags', 990::numeric, 1150::numeric, array['مقاس واحد'], array['بني'], 'assets/img/products/p22.webp', 'شنطة جلد طبيعي بتفاصيل معدنية.'),
  ('khatwa', 'accessories', 'شنطة سماوي', 'bags', 850::numeric, null::numeric, array['مقاس واحد'], array['سماوي'], 'assets/img/products/p23.webp', 'شنطة كتف صغيرة بلون سماوي.'),
  ('khatwa', 'accessories', 'باك باك أبيض', 'bags', 640::numeric, 780::numeric, array['مقاس واحد'], array['أبيض'], 'assets/img/products/p24.webp', 'باك باك صغير للخروجات.'),
  ('khatwa', 'accessories', 'شنطة سوداء كلاسيك', 'bags', 720::numeric, null::numeric, array['مقاس واحد'], array['أسود'], 'assets/img/products/p25.webp', 'شنطة سوداء بمسكة قصيرة.'),
  ('khatwa', 'accessories', 'نظارة شمس سوداء', 'accessories', 380::numeric, 450::numeric, array['مقاس واحد'], array['أسود'], 'assets/img/products/p26.webp', 'نظارة شمس بحماية UV400.'),
  ('khatwa', 'accessories', 'نظارة أفياتور', 'accessories', 420::numeric, null::numeric, array['مقاس واحد'], array['ذهبي'], 'assets/img/products/p27.webp', 'نظارة بإطار معدني خفيف.'),
  ('khatwa', 'accessories', 'نظارة خضراء', 'accessories', 350::numeric, 420::numeric, array['مقاس واحد'], array['أخضر'], 'assets/img/products/p28.webp', 'نظارة بعدسات خضراء.'),
  ('khatwa', 'accessories', 'نظارة مرايا حمراء', 'accessories', 390::numeric, null::numeric, array['مقاس واحد'], array['أحمر'], 'assets/img/products/p29.webp', 'نظارة بعدسات مرايا.'),
  ('khatwa', 'accessories', 'نظارة شيلد أبيض', 'accessories', 450::numeric, 520::numeric, array['مقاس واحد'], array['أبيض'], 'assets/img/products/p30.webp', 'نظارة شيلد بإطار عريض.')
) as v(slug, audience, title, cat, price, compare, sizes, colors, img, descr)
join public.stores s on s.slug = v.slug
where not exists (select 1 from public.products p where p.store_id = s.id and p.title = v.title);


-- ============================================================================
-- عروض الشركاء (بتظهر في الصفحة الرئيسية بس)
-- ============================================================================
create table if not exists public.offers (
  id            uuid primary key default gen_random_uuid(),
  store_id      uuid not null references public.stores(id) on delete cascade,
  title         text not null,
  title_en      text,
  discount_type text not null default 'percent' check (discount_type in ('percent','amount')),
  discount_value numeric(10,2) not null default 0,
  target_type   text not null default 'category' check (target_type in ('category','products')),
  category_slug text,
  product_ids   uuid[] not null default '{}',
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists offers_store_idx  on public.offers (store_id);
create index if not exists offers_active_idx on public.offers (is_active, sort_order);

drop trigger if exists offers_touch on public.offers;
create trigger offers_touch before update on public.offers for each row execute function public.touch_updated_at();

alter table public.offers enable row level security;

drop policy if exists offers_read on public.offers;
create policy offers_read on public.offers for select using (is_active = true or public.is_admin());

drop policy if exists offers_admin on public.offers;
create policy offers_admin on public.offers for all using (public.is_admin()) with check (public.is_admin());

insert into public.offers (store_id, title, title_en, discount_type, discount_value, target_type, category_slug, is_active, sort_order)
select s.id, v.title, v.title_en, v.dtype, v.dvalue, v.ttype, v.cat, true, v.ord
from (values
  ('nour',   'خصم 20% على فساتين السواريه', '20% off evening gowns',      'percent',  20::numeric, 'category', 'dresses', 1),
  ('khatwa', '150 ج.م خصم على أي حذاء',      'EGP 150 off any pair of shoes','amount', 150::numeric, 'category', 'shoes',   2),
  ('street-lab', '10% على أول طلب من ستريت لاب', '10% off your first Street Lab order', 'percent', 10::numeric, 'category', 'shirts', 3)
) as v(slug, title, title_en, dtype, dvalue, ttype, cat, ord)
join public.stores s on s.slug = v.slug
where not exists (select 1 from public.offers o where o.store_id = s.id and o.title = v.title);

-- ============================================================================
-- خلاصة: بعد تشغيل الملف ده
--   1) اعمل حساب من صفحة admin.html (Sign up) — أول حساب بيبقى أدمن تلقائيًا
--   2) اقفل التسجيل: Authentication → Sign In / Providers → Disable sign ups
--   3) حط الـ URL والـ anon key في assets/js/config.js
-- ============================================================================
