-- ============================================================================
-- Apex & Chill store: products, stock, order tracking, product photos.
-- ----------------------------------------------------------------------------
-- Run once in the Supabase SQL editor, after schema.sql. Safe to run again.
-- Existing orders are kept: each gets an order number and a tracking link, and
-- anything already marked "fulfilled" becomes "shipped".
--
-- Everything here is reached with the service-role key only. RLS is on with no
-- policies, so the public keys can read and write nothing.
-- ============================================================================

-- ── Products ────────────────────────────────────────────────────────────────
create table if not exists public.store_products (
  id              uuid primary key default gen_random_uuid(),
  handle          text        not null unique,
  title           text        not null,
  subtitle        text,
  description     text        not null default '',
  category        text        not null default 'Accessories',
  status          text        not null default 'draft'
                  check (status in ('draft', 'active', 'coming_soon', 'archived')),
  fulfilment      text        not null default 'stock'
                  check (fulfilment in ('stock', 'made_to_order')),
  supplier        text,                                   -- who to order from, e.g. Tapstitch
  images          jsonb       not null default '[]',      -- [url]
  tags            text[]      not null default '{}',
  badge           text,
  featured        boolean     not null default false,
  sort_order      int         not null default 0,
  highlights      jsonb       not null default '[]',      -- [text]
  features        jsonb       not null default '[]',      -- [{ title, body, image }]
  specs           jsonb       not null default '[]',      -- [{ label, value }]
  box_contents    jsonb       not null default '[]',      -- [text]
  compatibility   jsonb       not null default '[]',      -- [text]
  faqs            jsonb       not null default '[]',      -- [{ q, a }]
  video_url       text,
  aio_features    text[]      not null default '{}',      -- ids from components/aio/hub/features
  personalization jsonb,                                  -- { label, required, maxLength, placeholder }
  shipping_pence  int         check (shipping_pence >= 0), -- null = the standard rate
  dispatch_note   text,
  brand           text,
  google_category text,
  google_feed     boolean     not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.store_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid    not null references public.store_products (id) on delete cascade,
  sku         text,
  name        text    not null default 'Standard',
  size        text,
  color       text,
  price_pence int     not null check (price_pence > 0),
  stock       int,                       -- null = not counted (made to order)
  available   boolean not null default true,
  image       text,
  gtin        text,
  mpn         text,
  position    int     not null default 0
);
create index if not exists store_variants_product_idx on public.store_variants (product_id, position);
create unique index if not exists store_variants_sku_idx on public.store_variants (sku) where sku is not null;

alter table public.store_products enable row level security;
alter table public.store_variants enable row level security;

-- ── Orders: number, tracking link, delivery progress ────────────────────────
alter table public.merch_orders
  add column if not exists order_number text
    generated always as ('AC-' || upper(substr(md5(stripe_session_id), 1, 8))) stored,
  add column if not exists access_token    uuid not null default gen_random_uuid(),
  add column if not exists carrier         text,
  add column if not exists tracking_number text,
  add column if not exists tracking_url    text,
  add column if not exists shipped_at      timestamptz,
  add column if not exists delivered_at    timestamptz,
  add column if not exists restocked_at    timestamptz;

create index if not exists merch_orders_number_idx on public.merch_orders (order_number);
create unique index if not exists merch_orders_token_idx on public.merch_orders (access_token);

update public.merch_orders
   set status = 'shipped', shipped_at = coalesce(shipped_at, fulfilled_at)
 where status = 'fulfilled';

-- ── Stock ───────────────────────────────────────────────────────────────────
-- Moves stock for every store line of an order. `direction` is -1 to sell and
-- +1 to put back. Uncounted variants (stock null) are left alone. Stock may go
-- below zero if two people pay for the last one; /admin shows that as oversold.
create or replace function public.store_move_stock(p_lines jsonb, direction int)
returns void language sql set search_path = '' as $$
  update public.store_variants v
     set stock = v.stock + direction * l.qty
    from (
      select substr(x ->> 'variantId', 7) as id, sum((x ->> 'quantity')::int)::int as qty
        from jsonb_array_elements(p_lines) x
       where x ->> 'variantId' like 'store:%'
       group by 1
    ) l
   where v.id::text = l.id and v.stock is not null;
$$;

-- Selling happens in the same transaction as saving the order, so an order can
-- never be saved without its stock moving, and a repeated webhook moves nothing.
create or replace function public.store_order_inserted()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform public.store_move_stock(new.line_items, -1);
  return new;
end $$;

drop trigger if exists merch_orders_take_stock on public.merch_orders;
create trigger merch_orders_take_stock after insert on public.merch_orders
  for each row execute function public.store_order_inserted();

-- Put a cancelled or refunded order's items back. Works once per order.
create or replace function public.store_restock_order(p_order uuid)
returns boolean language plpgsql set search_path = '' as $$
declare v_lines jsonb;
begin
  update public.merch_orders set restocked_at = now()
   where id = p_order and restocked_at is null
   returning line_items into v_lines;
  if v_lines is null then return false; end if;
  perform public.store_move_stock(v_lines, 1);
  return true;
end $$;

-- Set stock from the number the operator was looking at. The difference is what
-- gets applied, so a sale that lands mid-edit is not overwritten.
create or replace function public.store_set_stock(p_variant uuid, p_new int, p_was int)
returns int language sql set search_path = '' as $$
  update public.store_variants
     set stock = case
       when p_new is null or p_was is null or stock is null then p_new
       else stock + (p_new - p_was)
     end
   where id = p_variant
   returning stock;
$$;

-- Save a product and its full variant list in one transaction.
create or replace function public.store_save_product(p_id uuid, p jsonb, p_variants jsonb)
returns uuid language plpgsql set search_path = '' as $$
declare
  v_id uuid := coalesce(p_id, gen_random_uuid());
  r public.store_products;
  x jsonb;
  v_variant uuid;
begin
  r := jsonb_populate_record(null::public.store_products, p);

  insert into public.store_products as t (
    id, handle, title, subtitle, description, category, status, fulfilment, supplier, images,
    tags, badge, featured, sort_order, highlights, features, specs, box_contents, compatibility,
    faqs, video_url, aio_features, personalization, shipping_pence, dispatch_note, brand,
    google_category, google_feed
  ) values (
    v_id, r.handle, r.title, r.subtitle, r.description, r.category, r.status, r.fulfilment, r.supplier, r.images,
    r.tags, r.badge, r.featured, r.sort_order, r.highlights, r.features, r.specs, r.box_contents, r.compatibility,
    r.faqs, r.video_url, r.aio_features, nullif(r.personalization, 'null'::jsonb), r.shipping_pence, r.dispatch_note, r.brand,
    r.google_category, r.google_feed
  )
  on conflict (id) do update set
    handle = excluded.handle, title = excluded.title, subtitle = excluded.subtitle,
    description = excluded.description, category = excluded.category, status = excluded.status,
    fulfilment = excluded.fulfilment, supplier = excluded.supplier, images = excluded.images,
    tags = excluded.tags, badge = excluded.badge, featured = excluded.featured,
    sort_order = excluded.sort_order, highlights = excluded.highlights, features = excluded.features,
    specs = excluded.specs, box_contents = excluded.box_contents, compatibility = excluded.compatibility,
    faqs = excluded.faqs, video_url = excluded.video_url, aio_features = excluded.aio_features,
    personalization = excluded.personalization, shipping_pence = excluded.shipping_pence,
    dispatch_note = excluded.dispatch_note, brand = excluded.brand,
    google_category = excluded.google_category, google_feed = excluded.google_feed,
    updated_at = now();

  -- Removed variants go first, so their SKUs are free to reuse.
  delete from public.store_variants
   where product_id = v_id
     and id not in (select (e ->> 'id')::uuid from jsonb_array_elements(p_variants) e where e ->> 'id' is not null);

  for x in select e from jsonb_array_elements(p_variants) e loop
    v_variant := null;
    if x ->> 'id' is not null then
      update public.store_variants set
        sku = x ->> 'sku', name = x ->> 'name', size = x ->> 'size', color = x ->> 'color',
        price_pence = (x ->> 'price_pence')::int, available = (x ->> 'available')::boolean,
        image = x ->> 'image', gtin = x ->> 'gtin', mpn = x ->> 'mpn', position = (x ->> 'position')::int
       where id = (x ->> 'id')::uuid and product_id = v_id
       returning id into v_variant;
      if v_variant is not null then
        perform public.store_set_stock(v_variant, (x ->> 'stock')::int, (x ->> 'stock_was')::int);
      end if;
    end if;
    if v_variant is null then
      insert into public.store_variants
        (product_id, sku, name, size, color, price_pence, stock, available, image, gtin, mpn, position)
      values
        (v_id, x ->> 'sku', x ->> 'name', x ->> 'size', x ->> 'color', (x ->> 'price_pence')::int,
         (x ->> 'stock')::int, (x ->> 'available')::boolean, x ->> 'image', x ->> 'gtin', x ->> 'mpn',
         (x ->> 'position')::int);
    end if;
  end loop;
  return v_id;
end $$;

revoke execute on function
  public.store_move_stock(jsonb, int), public.store_order_inserted(), public.store_restock_order(uuid),
  public.store_set_stock(uuid, int, int), public.store_save_product(uuid, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function
  public.store_move_stock(jsonb, int), public.store_restock_order(uuid),
  public.store_set_stock(uuid, int, int), public.store_save_product(uuid, jsonb, jsonb)
  to service_role;

-- ── Product photos ──────────────────────────────────────────────────────────
-- Public to view. Uploads need a one-time link that only /admin can issue.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store', 'store', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Tell the API about the new tables straight away.
notify pgrst, 'reload schema';
