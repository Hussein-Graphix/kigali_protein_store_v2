create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
  set full_name = excluded.full_name,
      email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));
grant select on public.profiles to authenticated;

create table if not exists public.product_overrides (
  id text primary key,
  price numeric not null check (price >= 0),
  in_stock boolean not null default true,
  stock_quantity integer check (stock_quantity is null or stock_quantity >= 0),
  available_on_request boolean not null default false,
  size_variants jsonb check (size_variants is null or jsonb_typeof(size_variants) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.product_overrides
  add column if not exists size_variants jsonb
  check (size_variants is null or jsonb_typeof(size_variants) = 'array');

alter table public.product_overrides enable row level security;
drop policy if exists "Anyone can read product overrides" on public.product_overrides;
create policy "Anyone can read product overrides"
  on public.product_overrides for select
  to anon, authenticated
  using (true);
drop policy if exists "Admins manage product overrides" on public.product_overrides;
create policy "Admins manage product overrides"
  on public.product_overrides for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
grant select on public.product_overrides to anon, authenticated;
grant insert, update, delete on public.product_overrides to authenticated;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  payment_details text not null,
  created_at timestamptz not null default now(),
  subtotal numeric not null check (subtotal >= 0),
  delivery_fee numeric not null check (delivery_fee >= 0),
  total numeric not null check (total >= 0),
  status text not null default 'Pending approval'
    check (status in ('Pending approval', 'Approved'))
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null,
  product_snapshot jsonb not null,
  quantity integer not null check (quantity > 0),
  selection jsonb not null default '{}'::jsonb
);

create index if not exists orders_user_created_at_idx
  on public.orders (user_id, created_at desc);
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Customers and admins can read orders" on public.orders;
create policy "Customers and admins can read orders"
  on public.orders for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
drop policy if exists "Admins can delete approved orders" on public.orders;
create policy "Admins can delete approved orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin() and status = 'Approved');

drop policy if exists "Customers and admins can read order items" on public.order_items;
create policy "Customers and admins can read order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and (orders.user_id = (select auth.uid()) or public.is_admin())
    )
  );

grant select, update, delete on public.orders to authenticated;
grant select on public.order_items to authenticated;

create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_payment_details text,
  p_delivery_fee numeric,
  p_items jsonb
)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_order public.orders;
begin
  if nullif(trim(p_customer_name), '') is null
    or nullif(trim(p_customer_phone), '') is null
    or nullif(trim(p_delivery_address), '') is null
    or p_delivery_fee is null
    or p_delivery_fee < 0
    or p_items is null
    or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) = 0
    or jsonb_array_length(p_items) > 50 then
    raise exception 'Invalid order details';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(
      product_id text,
      product_snapshot jsonb,
      unit_price numeric,
      quantity integer
    )
    where item.product_id is null
      or item.product_snapshot is null
      or item.unit_price is null
      or item.unit_price < 0
      or item.quantity is null
      or item.quantity < 1
      or item.quantity > 99
  ) then
    raise exception 'Invalid order item';
  end if;

  insert into public.orders (
    user_id,
    customer_name,
    customer_phone,
    delivery_address,
    payment_details,
    subtotal,
    delivery_fee,
    total
  )
  select
    (select auth.uid()),
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_delivery_address),
    coalesce(p_payment_details, ''),
    coalesce(sum(item.unit_price * item.quantity), 0),
    p_delivery_fee,
    coalesce(sum(item.unit_price * item.quantity), 0) + p_delivery_fee
  from jsonb_to_recordset(p_items) as item(unit_price numeric, quantity integer)
  returning * into new_order;

  insert into public.order_items (order_id, product_id, product_snapshot, quantity, selection)
  select
    new_order.id,
    item.product_id,
    item.product_snapshot,
    item.quantity,
    coalesce(item.selection, '{}'::jsonb)
  from jsonb_to_recordset(p_items) as item(
    product_id text,
    product_snapshot jsonb,
    quantity integer,
    selection jsonb
  );

  return new_order;
end;
$$;

revoke all on function public.create_order(text, text, text, text, numeric, jsonb) from public;
grant execute on function public.create_order(text, text, text, text, numeric, jsonb) to anon, authenticated;

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array['product_overrides', 'orders', 'order_items'] loop
      begin
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      exception
        when duplicate_object then null;
      end;
    end loop;
  end if;
end;
$$;
