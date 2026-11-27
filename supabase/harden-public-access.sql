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
        execute format('drop policy if exists %I on public.%I', 'public_read_' || t, t);
        execute format(
            'create policy %I on public.%I for select using (true)',
            'public_read_' || t,
            t
        );
    end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

revoke all on function public.release_order_stock(text, boolean) from public, anon, authenticated;
revoke all on function public.reserve_order_stock(text) from public, anon, authenticated;
revoke all on function public.apply_order_stock_status(text, text) from public, anon, authenticated;
grant execute on function public.release_order_stock(text, boolean) to service_role;
grant execute on function public.reserve_order_stock(text) to service_role;
grant execute on function public.apply_order_stock_status(text, text) to service_role;

drop policy if exists "product_images_insert" on storage.objects;
drop policy if exists "product_images_update" on storage.objects;
drop policy if exists "product_images_delete" on storage.objects;

revoke insert, update, delete on storage.objects from anon, authenticated;
