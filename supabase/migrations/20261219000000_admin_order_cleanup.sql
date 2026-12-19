grant delete on public.orders to authenticated;

drop policy if exists "Admins can delete approved orders" on public.orders;
create policy "Admins can delete approved orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin() and status = 'Approved');
