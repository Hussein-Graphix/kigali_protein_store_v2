alter table public.product_overrides
  add column if not exists image_url text;

create table if not exists public.order_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  order_id uuid references public.orders (id) on delete set null,
  kind text not null check (kind in ('order_received', 'order_approved')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists order_notifications_recipient_created_idx
  on public.order_notifications (recipient_id, created_at desc);

alter table public.order_notifications enable row level security;
drop policy if exists "Users can read their own order inbox" on public.order_notifications;
create policy "Users can read their own order inbox"
  on public.order_notifications for select
  to authenticated
  using (recipient_id = (select auth.uid()));

grant select on public.order_notifications to authenticated;

create or replace function public.mark_order_notification_read(p_notification_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in to update inbox notifications';
  end if;

  update public.order_notifications
  set is_read = true
  where id = p_notification_id
    and recipient_id = (select auth.uid());

  if not found then
    raise exception 'Notification not found or access denied';
  end if;
end;
$$;

revoke all on function public.mark_order_notification_read(uuid) from public;
grant execute on function public.mark_order_notification_read(uuid) to authenticated;

create or replace function public.require_signed_in_order_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or new.user_id is distinct from (select auth.uid()) then
    raise exception 'Sign in before placing an order so you can receive its approval in your account inbox';
  end if;
  return new;
end;
$$;

drop trigger if exists require_signed_in_order_owner on public.orders;
create trigger require_signed_in_order_owner
  before insert on public.orders
  for each row execute procedure public.require_signed_in_order_owner();

revoke execute on function public.create_order(text, text, text, text, numeric, jsonb) from anon, public;
grant execute on function public.create_order(text, text, text, text, numeric, jsonb) to authenticated;

create or replace function public.notify_admins_of_new_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recipient_count integer;
begin
  insert into public.order_notifications (recipient_id, order_id, kind, title, message)
  select
    profile.id,
    new.id,
    'order_received',
    'New order received',
    format('Order %s from %s is awaiting approval.', new.id, new.customer_name)
  from public.profiles as profile
  where profile.role = 'admin';

  get diagnostics recipient_count = row_count;
  if recipient_count = 0 then
    raise exception 'No administrator account is configured to receive orders';
  end if;

  return new;
end;
$$;

drop trigger if exists notify_admins_of_new_order on public.orders;
create trigger notify_admins_of_new_order
  after insert on public.orders
  for each row execute procedure public.notify_admins_of_new_order();

create or replace function public.notify_customer_of_order_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status is distinct from new.status
    and new.status = 'Approved'
    and new.user_id is not null then
    insert into public.order_notifications (recipient_id, order_id, kind, title, message)
    values (
      new.user_id,
      new.id,
      'order_approved',
      'Order approved',
      format('Your order %s has been approved.', new.id)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists notify_customer_of_order_approval on public.orders;
create trigger notify_customer_of_order_approval
  after update of status on public.orders
  for each row execute procedure public.notify_customer_of_order_approval();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-assets',
  'product-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view product assets" on storage.objects;
create policy "Anyone can view product assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-assets');

drop policy if exists "Admins can upload product assets" on storage.objects;
create policy "Admins can upload product assets"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-assets' and public.is_admin());

drop policy if exists "Admins can update product assets" on storage.objects;
create policy "Admins can update product assets"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-assets' and public.is_admin())
  with check (bucket_id = 'product-assets' and public.is_admin());

drop policy if exists "Admins can delete product assets" on storage.objects;
create policy "Admins can delete product assets"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-assets' and public.is_admin());

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.order_notifications;
    exception
      when duplicate_object then null;
    end;
  end if;
end;
$$;
