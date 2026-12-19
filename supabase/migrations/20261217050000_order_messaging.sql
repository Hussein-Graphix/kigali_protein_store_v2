create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists order_messages_order_created_idx
  on public.order_messages (order_id, created_at);

alter table public.order_messages enable row level security;
revoke all on table public.order_messages from public, anon, authenticated;

drop policy if exists "Customers and admins can read order messages" on public.order_messages;
create policy "Customers and admins can read order messages"
  on public.order_messages for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders as order_record
      join public.profiles as sender_profile on sender_profile.id = (select auth.uid())
      where order_record.id = order_messages.order_id
        and order_record.user_id = (select auth.uid())
        and sender_profile.role = 'customer'
    )
  );

drop policy if exists "Customers and admins can send order messages" on public.order_messages;
create policy "Customers and admins can send order messages"
  on public.order_messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and (
      public.is_admin()
      or exists (
        select 1
        from public.orders as order_record
        join public.profiles as sender_profile on sender_profile.id = (select auth.uid())
        where order_record.id = order_messages.order_id
          and order_record.user_id = (select auth.uid())
          and sender_profile.role = 'customer'
      )
    )
  );

grant select, insert on table public.order_messages to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.order_messages;
    exception
      when duplicate_object then null;
    end;
  end if;
end;
$$;
