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

create trigger orders_release_stock_on_delete
before delete on public.orders
for each row execute function public.on_order_delete_release_stock();

grant execute on function public.release_order_stock(text, boolean) to anon, authenticated;
