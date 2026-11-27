-- ============================================================================
-- FIOMEC — Instalación completa de Supabase (2026-11-27)
-- Pegar este archivo completo en el SQL Editor de Supabase y ejecutarlo.
-- Reemplaza a supabase/schema.sql: es idempotente y también crea las tablas de
-- newsletter, settings y tasas, y la reserva de stock al confirmar pedido.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Tablas base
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
    "attentionType" text default 'NONE',
    "attendedAt"   timestamptz,
    "createdAt"    timestamptz not null default now(),
    "updatedAt"    timestamptz not null default now()
);

alter table public.orders
    add column if not exists "totalUsd" double precision not null default 0,
    add column if not exists "totalBs" double precision not null default 0,
    add column if not exists "exchangeRate" double precision not null default 0,
    add column if not exists "rateType" text not null default 'paralelo',
    add column if not exists "stockAdjustments" jsonb not null default '[]'::jsonb,
    add column if not exists "soldTotal" double precision not null default 0;

alter table public.orders alter column "attentionType" drop not null;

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

-- ---------------------------------------------------------------------------
-- 2. Tablas que hoy viven en archivos JSON
-- ---------------------------------------------------------------------------

create table if not exists public.newsletters (
    id         text primary key,
    email      text not null unique,
    "createdAt" timestamptz not null default now(),
    constraint newsletters_email_lowercase check (email = lower(email) and length(email) <= 254)
);

create table if not exists public.settings (
    id              text primary key default 'default',
    "whatsappNumber" text not null,
    "updatedAt"     timestamptz not null default now(),
    constraint settings_whatsapp_digits check ("whatsappNumber" ~ '^[0-9]{10,15}$')
);

create table if not exists public.exchange_rates (
    id         text primary key default 'current',
    oficial    double precision,
    paralelo   double precision,
    "fetchedAt" timestamptz,
    constraint exchange_rates_oficial_positive check (oficial is null or oficial > 0),
    constraint exchange_rates_paralelo_positive check (paralelo is null or paralelo > 0)
);

-- ---------------------------------------------------------------------------
-- 3. Índices de claves foráneas y restricciones (idempotentes)
-- ---------------------------------------------------------------------------

create index if not exists products_store_id_idx on public.products ("storeId");
create index if not exists orders_store_id_idx on public.orders ("storeId");
create index if not exists orders_user_id_idx on public.orders ("userId");
create index if not exists orders_address_id_idx on public.orders ("addressId");
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_product_id_idx on public.order_items ("productId");
create index if not exists addresses_user_id_idx on public.addresses ("userId");
create index if not exists ratings_product_id_idx on public.ratings ("productId");
create index if not exists newsletters_created_at_idx on public.newsletters ("createdAt" desc);

do $$
begin
    if not exists (
        select 1 from pg_constraint
        where conname = 'products_stock_nonnegative' and conrelid = 'public.products'::regclass
    ) then
        alter table public.products add constraint products_stock_nonnegative check (stock >= 0);
    end if;

    if not exists (
        select 1 from pg_constraint
        where conname = 'order_items_quantity_positive' and conrelid = 'public.order_items'::regclass
    ) then
        alter table public.order_items add constraint order_items_quantity_positive check (quantity > 0);
    end if;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Stock: reserva al confirmar pedido, consumption al entregar y reversión
--    "stockAdjustments" guarda [{ productId, quantity, phase: 'reserved'|'sold' }]
-- ---------------------------------------------------------------------------

drop trigger if exists orders_release_stock_on_delete on public.orders;
drop function if exists public.on_order_delete_release_stock();
drop function if exists public.release_order_stock(text);

create or replace function public.release_order_stock(p_order_id text, p_update_order boolean default true)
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

    adjustments := coalesce(current_order."stockAdjustments", '[]'::jsonb);

    for item in
        select t.value from jsonb_array_elements(adjustments) as t(value)
        where t.value->>'phase' = 'reserved'
    loop
        update public.products
        set stock = stock + (item->>'quantity')::int,
            "inStock" = true,
            "updatedAt" = now()
        where id = item->>'productId';
    end loop;

    if p_update_order then
        update public.orders
        set "stockAdjustments" = coalesce((
                select jsonb_agg(t.value)
                from jsonb_array_elements(adjustments) as t(value)
                where t.value->>'phase' <> 'reserved'
            ), '[]'::jsonb),
            "updatedAt" = now()
        where id = p_order_id;

        select to_jsonb(o) into result from public.orders o where id = p_order_id;
    else
        result := to_jsonb(current_order);
    end if;

    return result;
end;
$$;

create or replace function public.reserve_order_stock(p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    current_order public.orders%rowtype;
    adjustments jsonb;
    missing jsonb;
    result jsonb;
begin
    select * into current_order from public.orders where id = p_order_id for update;
    if not found then
        raise exception 'Pedido no encontrado';
    end if;

    adjustments := coalesce(current_order."stockAdjustments", '[]'::jsonb);
    if jsonb_array_length(adjustments) > 0 then
        select to_jsonb(o) into result from public.orders o where id = p_order_id;
        return result;
    end if;

    perform 1 from public.products p
    where p.id in (select oi."productId" from public.order_items oi where oi."orderId" = p_order_id)
    order by p.id
    for update;

    select jsonb_agg(jsonb_build_object(
        'productId', oi."productId",
        'required', oi.quantity,
        'available', p.stock
    )) into missing
    from public.order_items oi
    join public.products p on p.id = oi."productId"
    where oi."orderId" = p_order_id and p.stock < oi.quantity;

    if missing is not null then
        raise exception 'Stock insuficiente: %', missing;
    end if;

    update public.products p
    set stock = p.stock - oi.quantity,
        "inStock" = (p.stock - oi.quantity) > 0,
        "updatedAt" = now()
    from public.order_items oi
    where oi."orderId" = p_order_id and p.id = oi."productId";

    adjustments := coalesce((
        select jsonb_agg(jsonb_build_object(
            'productId', oi."productId",
            'quantity', oi.quantity,
            'phase', 'reserved'
        ))
        from public.order_items oi
        where oi."orderId" = p_order_id
    ), '[]'::jsonb);

    update public.orders
    set "stockAdjustments" = adjustments, "updatedAt" = now()
    where id = p_order_id;

    select to_jsonb(o) into result from public.orders o where id = p_order_id;
    return result;
end;
$$;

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
    has_reserved boolean;
    has_sold boolean;
    result jsonb;
begin
    select * into current_order from public.orders where id = p_order_id for update;
    if not found then
        raise exception 'Pedido no encontrado';
    end if;

    adjustments := coalesce(current_order."stockAdjustments", '[]'::jsonb);

    select bool_or(t.value->>'phase' = 'reserved') into has_reserved
    from jsonb_array_elements(adjustments) as t(value);
    select bool_or(t.value->>'phase' = 'sold') into has_sold
    from jsonb_array_elements(adjustments) as t(value);
    has_reserved := coalesce(has_reserved, false);
    has_sold := coalesce(has_sold, false);

    if p_status = 'CANCELLED' and current_order.status <> 'CANCELLED' then
        for item in
            select t.value from jsonb_array_elements(adjustments) as t(value)
            where t.value->>'phase' = 'reserved'
        loop
            update public.products
            set stock = stock + (item->>'quantity')::int,
                "inStock" = true,
                "updatedAt" = now()
            where id = item->>'productId';
        end loop;

        update public.orders
        set status = p_status,
            "stockAdjustments" = coalesce((
                select jsonb_agg(t.value)
                from jsonb_array_elements(adjustments) as t(value)
                where t.value->>'phase' <> 'reserved'
            ), '[]'::jsonb),
            "updatedAt" = now()
        where id = p_order_id;

    elsif p_status = 'DELIVERED' and current_order.status <> 'DELIVERED' then
        if has_reserved then
            adjustments := coalesce((
                select jsonb_agg(case
                    when t.value->>'phase' = 'reserved'
                    then t.value || jsonb_build_object('phase', 'sold')
                    else t.value
                end)
                from jsonb_array_elements(adjustments) as t(value)
            ), '[]'::jsonb);
        elsif not has_sold then
            perform public.reserve_order_stock(p_order_id);
            select coalesce("stockAdjustments", '[]'::jsonb) into adjustments
            from public.orders where id = p_order_id;
            adjustments := coalesce((
                select jsonb_agg(case
                    when t.value->>'phase' = 'reserved'
                    then t.value || jsonb_build_object('phase', 'sold')
                    else t.value
                end)
                from jsonb_array_elements(adjustments) as t(value)
            ), '[]'::jsonb);
        end if;

        update public.orders
        set status = p_status, "stockAdjustments" = adjustments, "updatedAt" = now()
        where id = p_order_id;

    elsif current_order.status = 'CANCELLED' and p_status <> 'CANCELLED'
          and jsonb_array_length(adjustments) = 0 then
        perform public.reserve_order_stock(p_order_id);
        update public.orders set status = p_status, "updatedAt" = now() where id = p_order_id;

    else
        update public.orders set status = p_status, "updatedAt" = now() where id = p_order_id;
    end if;

    select to_jsonb(o) into result from public.orders o where id = p_order_id;
    return result;
end;
$$;

create or replace function public.on_order_delete_release_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    perform public.release_order_stock(OLD.id, false);
    return OLD;
end;
$$;

drop trigger if exists orders_release_stock_on_delete on public.orders;
create trigger orders_release_stock_on_delete
before delete on public.orders
for each row execute function public.on_order_delete_release_stock();

grant execute on function public.reserve_order_stock(text),
    public.release_order_stock(text, boolean),
    public.apply_order_stock_status(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security
--    La app todavía escribe desde el navegador con la clave publishable.
--    Al pasar a la Fase E, ejecutar el bloque opcional del final.
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.ratings enable row level security;
alter table public.newsletters enable row level security;
alter table public.settings enable row level security;
alter table public.exchange_rates enable row level security;

do $$
declare
    t text;
begin
    foreach t in array array[
        'users', 'stores', 'products', 'addresses', 'coupons', 'orders',
        'order_items', 'ratings', 'newsletters', 'settings', 'exchange_rates'
    ]
    loop
        execute format('drop policy if exists %I on public.%I', 'public_all_' || t, t);
        execute format(
            'create policy %I on public.%I for all using (true) with check (true)',
            'public_all_' || t, t
        );
    end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6. Storage de imágenes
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
-- 7. Datos semilla
-- ---------------------------------------------------------------------------

insert into public.users (id, name, email, image, cart) values
    ('user_1', 'Equipo FIOMEC', 'equipo@fiomec.com', null, '{}'::jsonb),
    ('user_2', 'Carlos Mendoza', 'carlos@fiomec.com', null, '{}'::jsonb)
on conflict (id) do nothing;

insert into public.stores (id, "userId", name, description, username, address, status, "isActive", logo, email, contact) values
    ('store_1', 'user_1', 'FIOMEC Repuestos', 'FIOMEC es tu tienda de repuestos y accesorios para motos en San Juan de los Morros, Guárico. Trabajamos con frenos, filtros, transmisión, suspensión y componentes eléctricos para que tu moto siga rodando con seguridad en la ciudad, la carretera o el taller.', 'fiomec', 'Av. Bolívar, Sector Centro, San Juan de los Morros, Guárico, Venezuela', 'approved', true, null, 'ventas@fiomec.com', '+58 412 000 0000')
on conflict (id) do nothing;

insert into public.products (id, name, description, mrp, price, images, category, "inStock", stock, "storeId") values
    ('prod_1', 'Kit de freno Brembo', 'Kit de freno delantero con pinza y disco de alto rendimiento. Diseñado para motos deportivas y de calle que exigen frenadas firmes y seguras. Incluye componentes de alta resistencia a la temperatura y al desgaste. Compatible con los principales modelos de 150cc a 600cc.', 129, 89.90, '{}', 'Frenos', true, 10, 'store_1'),
    ('prod_2', 'Disco de freno Honda CBR', 'Disco de freno ventilado para motos Honda CBR y modelos compatibles. Fabricado en acero inoxidable de alta dureza para mantener una frenada constante y reducir el calentamiento en uso intensivo.', 79, 54.90, '{}', 'Frenos', true, 10, 'store_1'),
    ('prod_3', 'Filtro de aceite Hiflo', 'Filtro de aceite de alta filtración para motos de 100cc a 1000cc. Retiene partículas metálicas y protege el motor entre cambios de aceite. Referencia verificable antes del envío para asegurar la compatibilidad.', 18, 11.90, '{}', 'Motor', true, 10, 'store_1'),
    ('prod_4', 'Filtro de aire deportivo', 'Filtro de aire lavable y reutilizable que mejora el flujo de admisión sin sacrificar la protección del motor. Ideal para motos de calle y uso mixto. Incluye guía de limpieza y mantenimiento.', 35, 24.90, '{}', 'Motor', true, 10, 'store_1'),
    ('prod_5', 'Carburador Keihin', 'Carburador Keihin de alto desempeño para motores de 125cc a 250cc. Mejora la mezcla aire-combustible y la respuesta del acelerador. Recomendado para reemplazos y puestas a punto en taller.', 110, 84.90, '{}', 'Motor', true, 10, 'store_1'),
    ('prod_6', 'Batería 12V para moto', 'Batería de 12V sellada y libre de mantenimiento para motos, scooters y cuatrimotos. Entrega arranque confiable en climas cálidos y fríos. Incluye terminales y protección anticorrosión.', 95, 69.90, '{}', 'Eléctrico', true, 10, 'store_1'),
    ('prod_7', 'Faro LED delantero', 'Faro LED universal con alta luminosidad y bajo consumo. Mejora la visibilidad nocturna y el look de tu moto. Instalación plug and play en la mayoría de modelos de 12V.', 65, 44.90, '{}', 'Eléctrico', true, 10, 'store_1'),
    ('prod_8', 'Espejo retrovisor universal', 'Par de espejos retrovisores con base universal y brazo ajustable. Visión amplia y estable para ciudad y carretera. Compatible con motos, scooters y mototaxis.', 30, 19.90, '{}', 'Accesorios', true, 10, 'store_1'),
    ('prod_9', 'Amortiguador trasero', 'Amortiguador trasero reforzado para motos de trabajo y uso diario. Mejora la estabilidad y absorbe los baches de la ciudad. Recomendado para reemplazo directo con medidas originales.', 160, 119.90, '{}', 'Suspensión', true, 10, 'store_1'),
    ('prod_10', 'Kit de arrastre y piñones', 'Kit completo de arrastre con cadena, piñón de salida y catalina. Fabricado para soportar el uso intensivo en motos de reparto y trabajo. Incluye eslabón de unión y guía de instalación.', 85, 59.90, '{}', 'Transmisión', true, 10, 'store_1'),
    ('prod_11', 'Bloque motor completo', 'Bloque motor reconstruido y probado para motos de 125cc a 200cc. Incluye culata y componentes internos revisados. Ideal para talleres que buscan una base confiable para reparaciones.', 320, 249.90, '{}', 'Motor', true, 10, 'store_1'),
    ('prod_12', 'Bujías NGK', 'Bujías NGK originales para motos de cuatro tiempos. Mejoran el arranque, la respuesta del motor y el consumo de combustible. Presentación individual o por caja para talleres.', 25, 14.90, '{}', 'Motor', true, 10, 'store_1')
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

insert into public.settings (id, "whatsappNumber") values
    ('default', '584241394832')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 8. Verificación rápida
-- ---------------------------------------------------------------------------

select 'users' as tabla, count(*) as filas from public.users
union all select 'stores', count(*) from public.stores
union all select 'products', count(*) from public.products
union all select 'addresses', count(*) from public.addresses
union all select 'coupons', count(*) from public.coupons
union all select 'ratings', count(*) from public.ratings
union all select 'newsletters', count(*) from public.newsletters
union all select 'settings', count(*) from public.settings
union all select 'exchange_rates', count(*) from public.exchange_rates
union all select 'orders', count(*) from public.orders;

-- ---------------------------------------------------------------------------
-- Fase E (producción): ejecutar SOLO cuando las escrituras pasen a servidor.
-- Requiere mover mutaciones a route handlers con SUPABASE_SECRET_KEY.
-- revoke execute on function public.reserve_order_stock(text),
--     public.release_order_stock(text, boolean), public.apply_order_stock_status(text, text) from anon;
-- revoke insert, update, delete on all tables in schema public from anon;
-- drop policy if exists "public_all_users" on public.users;
-- (y así sucesivamente: dejar solo policies "public_read_*" for select)
-- ---------------------------------------------------------------------------
