alter table public.orders
  add column if not exists archived_at timestamptz;

create index if not exists orders_archived_at_idx
  on public.orders (archived_at);

drop policy if exists "Admins can delete approved orders" on public.orders;
revoke delete on public.orders from authenticated;
