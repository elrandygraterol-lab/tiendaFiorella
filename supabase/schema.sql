-- ============================================================================
-- FIOMEC — Esquema de base de datos para Supabase
-- Ejecuta este archivo completo en el SQL Editor de tu proyecto de Supabase.
-- Crea las tablas, políticas RLS, el bucket de imágenes y datos de ejemplo.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------

create table if not exists public.users (
    id     text primary key,
    name   text not null,
    email  text not null,
    image  text,
    cart   jsonb not null default '{}'::jsonb
);

create table if not exists public.stores (
    id          text primary key,
    "userId"    text not null unique references public.users(id) on delete cascade,
    name        text not null,
    description text not null,
    username    text not null unique,
    address     text not null,
    status      text not null default 'pending',
    "isActive"  boolean not null default false,
    logo        text,
    email       text not null,
    contact     text not null,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
);

create table if not exists public.products (
    id          text primary key,
    name        text not null,
    description text not null,
    mrp         double precision not null,
    price       double precision not null,
    images      text[] not null default '{}',
    category    text not null,
    "inStock"   boolean not null default true,
    "storeId"   text not null references public.stores(id) on delete cascade,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
);

alter table public.products
    add column if not exists brand text not null default '',
    add column if not exists model text not null default '',
    add column if not exists reference text not null default '',
    add column if not exists compatibility text not null default '',
    add column if not exists warranty text not null default '',
    add column if not exists "rateType" text not null default 'paralelo';

alter table public.products add column if not exists stock int;
update public.products set stock = case when "inStock" then 10 else 0 end where stock is null;
alter table public.products alter column stock set default 10;
alter table public.products alter column stock set not null;

create table if not exists public.addresses (
    id          text primary key,
    "userId"    text not null references public.users(id) on delete cascade,
    name        text not null,
    email       text,
    street      text not null,
    city        text not null,
    state       text not null,
    zip         text not null,
    country     text not null,
    phone       text,
    "createdAt" timestamptz not null default now()
);

create table if not exists public.coupons (
    code        text primary key,
    description text not null,
    discount    double precision not null,
    "forNewUser" boolean not null default false,
    "forMember"  boolean not null default false,
    "isPublic"   boolean not null default false,
    "expiresAt"  timestamptz not null,
    "createdAt"  timestamptz not null default now()
);

create table if not exists public.orders (
    id             text primary key,
    total          double precision not null,
    status         text not null default 'ORDER_PLACED',
    "userId"       text not null references public.users(id),
    "storeId"      text not null references public.stores(id),
    "addressId"    text not null references public.addresses(id),
    "isPaid"       boolean not null default false,
    "paymentMethod" text not null default 'COD',
    "isCouponUsed" boolean not null default false,
    coupon         jsonb not null default '{}'::jsonb,
    "contact"      jsonb not null default '{}'::jsonb,
    "soldItems"    jsonb not null default '[]'::jsonb,
    "attentionType" text not null default 'NONE',
    "attendedAt"   timestamptz,
    "createdAt"    timestamptz not null default now(),
    "updatedAt"    timestamptz not null default now()
);

alter table public.orders
    add column if not exists "totalUsd" double precision not null default 0,
    add column if not exists "totalBs" double precision not null default 0,
    add column if not exists "exchangeRate" double precision not null default 0,
    add column if not exists "rateType" text not null default 'paralelo',
    add column if not exists "stockAdjustments" jsonb not null default '[]'::jsonb;

create table if not exists public.order_items (
    "orderId"   text not null references public.orders(id) on delete cascade,
    "productId" text not null references public.products(id),
    quantity    int not null,
    price       double precision not null,
    primary key ("orderId", "productId")
);

alter table public.order_items
    add column if not exists "priceBs" double precision not null default 0,
    add column if not exists "exchangeRate" double precision not null default 0,
    add column if not exists "rateType" text not null default 'paralelo';

create table if not exists public.ratings (
    id          text primary key,
    rating      int not null,
    review      text not null,
    "userId"    text not null references public.users(id) on delete cascade,
    "productId" text not null references public.products(id) on delete cascade,
    "orderId"   text,
    "createdAt" timestamptz not null default now(),
    "updatedAt" timestamptz not null default now()
);

create index if not exists products_store_id_idx on public.products ("storeId");
create index if not exists orders_store_id_idx on public.orders ("storeId");
create index if not exists ratings_product_id_idx on public.ratings ("productId");

-- Descuenta o devuelve el stock de un pedido y actualiza su estado en la misma
-- transacción. Solo aplica el descuento en la transición a DELIVERED y guarda
-- lo descontado en "stockAdjustments" para poder revertirlo exactamente.
create or replace function public.apply_order_stock_status(p_order_id text, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    current_order public.orders%rowtype;
    adjustments jsonb;
    item jsonb;
    result jsonb;
begin
    select * into current_order from public.orders where id = p_order_id for update;
    if not found then
        raise exception 'Pedido no encontrado';
    end if;

    if current_order.status = 'DELIVERED' and p_status <> 'DELIVERED' then
        adjustments := coalesce(current_order."stockAdjustments", '[]'::jsonb);
        for item in select * from jsonb_array_elements(adjustments) loop
            update public.products
            set stock = stock + (item->>'quantity')::int,
                "inStock" = true,
                "updatedAt" = now()
            where id = item->>'productId';
        end loop;
        update public.orders
        set status = p_status, "stockAdjustments" = '[]'::jsonb, "updatedAt" = now()
        where id = p_order_id;
    elsif current_order.status <> 'DELIVERED' and p_status = 'DELIVERED' then
        adjustments := coalesce(current_order."stockAdjustments", '[]'::jsonb);
        if jsonb_array_length(adjustments) > 0 then
            update public.orders set status = p_status, "updatedAt" = now() where id = p_order_id;
        else
            if exists (
                select 1
                from public.order_items oi
                join public.products p on p.id = oi."productId"
                where oi."orderId" = p_order_id and p.stock < oi.quantity
            ) then
                raise exception 'Stock insuficiente: %', (
                    select jsonb_agg(jsonb_build_object(
                        'productId', oi."productId",
                        'required', oi.quantity,
                        'available', p.stock
                    ))
                    from public.order_items oi
                    join public.products p on p.id = oi."productId"
                    where oi."orderId" = p_order_id and p.stock < oi.quantity
                );
            end if;

            adjustments := coalesce((
                select jsonb_agg(jsonb_build_object('productId', oi."productId", 'quantity', oi.quantity))
                from public.order_items oi
                where oi."orderId" = p_order_id
            ), '[]'::jsonb);

            update public.products p
            set stock = p.stock - oi.quantity,
                "inStock" = (p.stock - oi.quantity) > 0,
                "updatedAt" = now()
            from public.order_items oi
            where oi."orderId" = p_order_id and p.id = oi."productId";

            update public.orders
            set status = p_status, "stockAdjustments" = adjustments, "updatedAt" = now()
            where id = p_order_id;
        end if;
    else
        update public.orders set status = p_status, "updatedAt" = now() where id = p_order_id;
    end if;

    select to_jsonb(o) into result from public.orders o where id = p_order_id;
    return result;
end;
$$;

grant execute on function public.apply_order_stock_status(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- La app no usa autenticación, por lo que se permite acceso con la clave anon.
-- Ajusta estas políticas cuando agregues Supabase Auth.
-- ---------------------------------------------------------------------------

alter table public.users       enable row level security;
alter table public.stores      enable row level security;
alter table public.products    enable row level security;
alter table public.addresses   enable row level security;
alter table public.coupons     enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.ratings     enable row level security;

drop policy if exists "public_all_users" on public.users;
create policy "public_all_users" on public.users for all using (true) with check (true);

drop policy if exists "public_all_stores" on public.stores;
create policy "public_all_stores" on public.stores for all using (true) with check (true);

drop policy if exists "public_all_products" on public.products;
create policy "public_all_products" on public.products for all using (true) with check (true);

drop policy if exists "public_all_addresses" on public.addresses;
create policy "public_all_addresses" on public.addresses for all using (true) with check (true);

drop policy if exists "public_all_coupons" on public.coupons;
create policy "public_all_coupons" on public.coupons for all using (true) with check (true);

drop policy if exists "public_all_orders" on public.orders;
create policy "public_all_orders" on public.orders for all using (true) with check (true);

drop policy if exists "public_all_order_items" on public.order_items;
create policy "public_all_order_items" on public.order_items for all using (true) with check (true);

drop policy if exists "public_all_ratings" on public.ratings;
create policy "public_all_ratings" on public.ratings for all using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Storage: bucket para las imágenes de los repuestos
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_read" on storage.objects;
create policy "product_images_read" on storage.objects
    for select using (bucket_id = 'product-images');

drop policy if exists "product_images_insert" on storage.objects;
create policy "product_images_insert" on storage.objects
    for insert with check (bucket_id = 'product-images');

drop policy if exists "product_images_update" on storage.objects;
create policy "product_images_update" on storage.objects
    for update using (bucket_id = 'product-images');

drop policy if exists "product_images_delete" on storage.objects;
create policy "product_images_delete" on storage.objects
    for delete using (bucket_id = 'product-images');

-- ---------------------------------------------------------------------------
-- Datos de ejemplo (opcional). Bórralo si prefieres empezar vacío.
-- ---------------------------------------------------------------------------

insert into public.users (id, name, email, image, cart) values
    ('user_1', 'Equipo FIOMEC', 'equipo@fiomec.com', null, '{}'::jsonb),
    ('user_2', 'Carlos Mendoza', 'carlos@fiomec.com', null, '{}'::jsonb)
on conflict (id) do nothing;

insert into public.stores (id, "userId", name, description, username, address, status, "isActive", logo, email, contact) values
    ('store_1', 'user_1', 'FIOMEC Repuestos', 'FIOMEC es tu tienda de repuestos y accesorios para motos en San Juan de los Morros, Guárico. Trabajamos con frenos, filtros, transmisión, suspensión y componentes eléctricos.', 'fiomec', 'Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela', 'approved', true, null, 'ventas@fiomec.com', '+58 412 000 0000'),
    ('store_2', 'user_2', 'Moto Repuestos El Rayo', 'Taller y tienda de repuestos para motos en San Juan de los Morros. Frenos, filtros, transmisión y accesorios para el uso diario.', 'elrayo', 'Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela', 'pending', false, null, 'ventas@elrayo.com', '+58 412 000 0000')
on conflict (id) do nothing;

insert into public.products (id, name, description, mrp, price, images, category, "inStock", "storeId") values
    ('prod_1', 'Kit de freno Brembo', 'Kit de freno delantero con pinza y disco de alto rendimiento. Diseñado para motos deportivas y de calle que exigen frenadas firmes y seguras.', 129, 89.90, '{}', 'Frenos', true, 'store_1'),
    ('prod_2', 'Disco de freno Honda CBR', 'Disco de freno ventilado para motos Honda CBR y modelos compatibles. Fabricado en acero inoxidable de alta dureza.', 79, 54.90, '{}', 'Frenos', true, 'store_1'),
    ('prod_3', 'Filtro de aceite Hiflo', 'Filtro de aceite de alta filtración para motos de 100cc a 1000cc. Retiene partículas metálicas y protege el motor.', 18, 11.90, '{}', 'Motor', true, 'store_1'),
    ('prod_4', 'Filtro de aire deportivo', 'Filtro de aire lavable y reutilizable que mejora el flujo de admisión sin sacrificar la protección del motor.', 35, 24.90, '{}', 'Motor', true, 'store_1'),
    ('prod_5', 'Carburador universal 150cc', 'Carburador de repuesto para motos de 150cc. Mezcla estable y respuesta inmediata. Incluye empaques.', 60, 42.50, '{}', 'Motor', true, 'store_1'),
    ('prod_6', 'Batería 12V para moto', 'Batería de 12V libre de mantenimiento para motos de calle y trabajo. Arranque confiable en clima cálido y frío.', 95, 69.90, '{}', 'Eléctrico', true, 'store_1'),
    ('prod_7', 'Faro LED delantero', 'Faro LED de alto brillo con acabado resistente al agua. Mejora la visibilidad nocturna y el consumo eléctrico.', 55, 39.90, '{}', 'Eléctrico', true, 'store_1'),
    ('prod_8', 'Espejos retrovisores (par)', 'Par de espejos retrovisores ajustables con base reforzada. Compatibles con la mayoría de manubrios.', 30, 19.90, '{}', 'Accesorios', true, 'store_1'),
    ('prod_9', 'Amortiguadores traseros', 'Par de amortiguadores traseros con resorte reforzado para mayor confort y estabilidad en carga.', 140, 99.90, '{}', 'Suspensión', true, 'store_1'),
    ('prod_10', 'Kit de arrastre y piñones', 'Kit de arrastre completo con cadena, piñón y catalina. Fabricado en acero de alta resistencia.', 88, 64.90, '{}', 'Transmisión', true, 'store_1'),
    ('prod_11', 'Horquilla delantera', 'Horquilla delantera de repuesto con barras cromadas y sellos nuevos. Mejora la absorción en terrenos irregulares.', 210, 159.90, '{}', 'Suspensión', true, 'store_1'),
    ('prod_12', 'Bujías NGK', 'Bujías NGK originales para motos de 4 tiempos. Mejoran el arranque y el consumo de combustible.', 12, 7.90, '{}', 'Motor', true, 'store_1')
on conflict (id) do nothing;

insert into public.addresses (id, "userId", name, email, street, city, state, zip, country, phone) values
    ('addr_1', 'user_1', 'Carlos Mendoza', 'carlos@fiomec.com', 'Av. Bolívar, Sector Centro', 'San Juan de los Morros', 'Guárico', '2301', 'Venezuela', '+58 412 000 0000')
on conflict (id) do nothing;

insert into public.coupons (code, description, discount, "forNewUser", "forMember", "isPublic", "expiresAt") values
    ('MOTO20', '20% de descuento en tu primer pedido de repuestos', 20, true, false, false, '2026-12-31T00:00:00.000Z'),
    ('NEW10', '10% de descuento para nuevos usuarios', 10, true, false, false, '2026-12-31T00:00:00.000Z'),
    ('OFF20', '20% de descuento para todos los usuarios', 20, false, false, false, '2026-12-31T00:00:00.000Z'),
    ('OFF10', '10% de descuento para todos los usuarios', 10, false, false, false, '2026-12-31T00:00:00.000Z'),
    ('PLUS10', '10% de descuento para miembros', 10, false, true, false, '2027-03-06T00:00:00.000Z')
on conflict (code) do nothing;

insert into public.ratings (id, rating, review, "userId", "productId", "orderId") values
    ('rat_1', 4, 'El kit de frenos quedó perfecto en mi moto. La calidad se siente superior y el envío llegó antes de lo esperado.', 'user_2', 'prod_1', null),
    ('rat_2', 5, 'El filtro de aceite llegó sellado y con la referencia exacta. Ya lo instalé y el motor trabaja mucho más parejo.', 'user_2', 'prod_3', null),
    ('rat_3', 4, 'La batería llegó bien protegida y con buena carga. La instalé en una 150cc y arranca sin problema.', 'user_2', 'prod_6', null),
    ('rat_4', 5, 'El faro LED ilumina muchísimo más que el original. Instalación sencilla y excelente acabado.', 'user_2', 'prod_7', null),
    ('rat_5', 4, 'El kit de arrastre se siente resistente y encajó sin problemas. Buena opción para motos de trabajo.', 'user_2', 'prod_10', null),
    ('rat_6', 5, 'Las bujías NGK son originales y se nota en el arranque y el consumo. Volveré a comprar.', 'user_2', 'prod_12', null)
on conflict (id) do nothing;

insert into public.orders (id, total, status, "userId", "storeId", "addressId", "isPaid", "paymentMethod", "isCouponUsed", coupon, "contact", "soldItems", "attentionType", "attendedAt") values
    ('order_1', 214.20, 'DELIVERED', 'user_2', 'store_1', 'addr_1', false, 'COD', true, '{"code":"OFF20","discount":20}'::jsonb, '{"name":"","email":"","phone":"+58 424-1394832"}'::jsonb, '[]'::jsonb, 'NONE', null),
    ('order_2', 421.60, 'DELIVERED', 'user_2', 'store_1', 'addr_1', false, 'COD', true, '{"code":"MOTO20","discount":20}'::jsonb, '{"name":"","email":"","phone":"+58 424-1394832"}'::jsonb, '[]'::jsonb, 'NONE', null)
on conflict (id) do nothing;

insert into public.order_items ("orderId", "productId", quantity, price) values
    ('order_1', 'prod_1', 1, 89),
    ('order_1', 'prod_2', 1, 54.90),
    ('order_2', 'prod_3', 1, 11.90),
    ('order_2', 'prod_4', 1, 24.90),
    ('order_2', 'prod_5', 1, 42.50)
on conflict ("orderId", "productId") do nothing;
