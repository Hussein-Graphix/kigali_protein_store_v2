alter table public.profiles
  add column if not exists phone_number text,
  add column if not exists email_notifications boolean not null default false;

create index if not exists profiles_created_at_idx
  on public.profiles (created_at desc);

drop policy if exists "Admins can read platform profiles" on public.profiles;
create policy "Admins can read platform profiles"
  on public.profiles for select
  to authenticated
  using (public.is_admin());

revoke update on public.profiles from public, anon, authenticated;
revoke update (full_name, phone_number, email_notifications)
  on public.profiles from public, anon, authenticated;

create or replace function public.update_my_profile(
  p_full_name text,
  p_phone_number text,
  p_email_notifications boolean
)
returns table (
  id uuid,
  full_name text,
  email text,
  role text,
  phone_number text,
  email_notifications boolean
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_profile public.profiles;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in before updating account settings';
  end if;
  if nullif(trim(p_full_name), '') is null then
    raise exception 'A name is required';
  end if;
  if length(coalesce(p_phone_number, '')) > 40 then
    raise exception 'Phone number must be 40 characters or fewer';
  end if;

  update public.profiles as profile
  set full_name = trim(p_full_name),
      phone_number = nullif(trim(coalesce(p_phone_number, '')), ''),
      email_notifications = coalesce(p_email_notifications, false)
  where profile.id = (select auth.uid())
  returning profile.* into updated_profile;

  if not found then
    raise exception 'Account profile not found';
  end if;

  return query
  select updated_profile.id,
         updated_profile.full_name,
         updated_profile.email,
         updated_profile.role,
         updated_profile.phone_number,
         updated_profile.email_notifications;
end;
$$;

revoke all on function public.update_my_profile(text, text, boolean) from public;
grant execute on function public.update_my_profile(text, text, boolean) to authenticated;

create table if not exists public.order_email_dispatches (
  order_id uuid not null references public.orders (id) on delete cascade,
  kind text not null check (kind in ('order_received', 'order_approved')),
  status text not null check (status in ('sending', 'sent', 'failed')),
  attempted_at timestamptz not null default now(),
  primary key (order_id, kind)
);

alter table public.order_email_dispatches enable row level security;
revoke all on table public.order_email_dispatches from public, anon, authenticated;
grant select, insert, update on public.order_email_dispatches to service_role;

create or replace function public.claim_order_email_dispatch(p_order_id uuid, p_kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  current_attempted_at timestamptz;
begin
  if (select auth.role()) <> 'service_role' then
    raise exception 'Service access is required';
  end if;

  insert into public.order_email_dispatches (order_id, kind, status)
  values (p_order_id, p_kind, 'sending')
  on conflict (order_id, kind) do nothing;

  if found then
    return true;
  end if;

  select status, attempted_at
  into current_status, current_attempted_at
  from public.order_email_dispatches
  where order_id = p_order_id
    and kind = p_kind
  for update;

  if current_status = 'sent'
    or (current_status = 'sending' and current_attempted_at > now() - interval '10 minutes') then
    return false;
  end if;

  update public.order_email_dispatches
  set status = 'sending',
      attempted_at = now()
  where order_id = p_order_id
    and kind = p_kind;

  return true;
end;
$$;

revoke all on function public.claim_order_email_dispatch(uuid, text) from public, anon, authenticated;
grant execute on function public.claim_order_email_dispatch(uuid, text) to service_role;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.profiles;
    exception
      when duplicate_object then null;
    end;
  end if;
end;
$$;
