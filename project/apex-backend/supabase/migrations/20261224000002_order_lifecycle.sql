create or replace function public.cancel_order(p_order_id uuid) returns public.orders language plpgsql security definer set search_path = public as $$
declare r public.orders; line record;
begin
  select * into r from public.orders where id=p_order_id for update;
  if not found or (r.user_id is distinct from auth.uid() and not public.is_admin()) then raise exception 'Order not found'; end if;
  if r.status not in ('pending','confirmed') then raise exception 'Order cannot be cancelled in its current status'; end if;
  for line in select oi.product_id,oi.variant_id,oi.quantity from public.order_items oi where oi.order_id=p_order_id loop
    if line.variant_id is not null then update public.inventory set quantity_reserved=quantity_reserved-line.quantity,updated_at=now() where variant_id=line.variant_id and quantity_reserved >= line.quantity;
    else update public.inventory set quantity_reserved=quantity_reserved-line.quantity,updated_at=now() where product_id=line.product_id and variant_id is null and quantity_reserved >= line.quantity; end if;
    if not found then raise exception 'Inventory reservation mismatch'; end if;
  end loop;
  update public.orders set status='cancelled',updated_at=now() where id=p_order_id returning * into r;
  return r;
end; $$;
revoke all on function public.cancel_order(uuid) from public, anon, authenticated;
grant execute on function public.cancel_order(uuid) to authenticated;
