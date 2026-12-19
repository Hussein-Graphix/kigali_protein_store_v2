create table if not exists public.product_categories (
  id text primary key
    check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(id) <= 64),
  name text not null
    check (length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now()
);

create unique index if not exists product_categories_name_lower_idx
  on public.product_categories (lower(name));

insert into public.product_categories (id, name)
values
  ('featured', 'Featured'),
  ('whey', 'Whey'),
  ('fat-burning', 'Fat Burners'),
  ('mass-gainer', 'Mass Gainers'),
  ('wellness', 'Wellness'),
  ('new', 'New Arrivals')
on conflict (id) do nothing;

alter table public.product_overrides
  drop constraint if exists product_overrides_product_category_check;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'product_overrides_product_category_fkey'
      and conrelid = 'public.product_overrides'::regclass
  ) then
    alter table public.product_overrides
      add constraint product_overrides_product_category_fkey
      foreign key (product_category)
      references public.product_categories (id)
      on update cascade
      on delete restrict;
  end if;
end;
$$;

alter table public.product_categories enable row level security;
drop policy if exists "Anyone can read product categories" on public.product_categories;
create policy "Anyone can read product categories"
  on public.product_categories for select
  to anon, authenticated
  using (true);
drop policy if exists "Admins manage product categories" on public.product_categories;
create policy "Admins manage product categories"
  on public.product_categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
grant select on public.product_categories to anon, authenticated;
grant insert, update, delete on public.product_categories to authenticated;

alter table public.profiles
  add column if not exists avatar_path text;

create or replace function public.update_my_avatar(p_avatar_path text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Sign in before updating your profile picture';
  end if;
  if p_avatar_path is not null and (
    length(p_avatar_path) > 160
    or split_part(p_avatar_path, '/', 1) <> current_user_id::text
    or p_avatar_path ~ '(^|/)\.\.?(/|$)'
  ) then
    raise exception 'The profile picture path is invalid';
  end if;

  update public.profiles
  set avatar_path = p_avatar_path
  where id = current_user_id;

  if not found then
    raise exception 'Account profile not found';
  end if;

  return p_avatar_path;
end;
$$;

revoke all on function public.update_my_avatar(text) from public;
grant execute on function public.update_my_avatar(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-avatars',
  'profile-avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view profile avatars" on storage.objects;
create policy "Anyone can view profile avatars"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'profile-avatars');
drop policy if exists "Users upload their own profile avatars" on storage.objects;
create policy "Users upload their own profile avatars"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users replace their own profile avatars" on storage.objects;
create policy "Users replace their own profile avatars"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "Users delete their own profile avatars" on storage.objects;
create policy "Users delete their own profile avatars"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create table if not exists public.support_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_conversations_updated_at_idx
  on public.support_conversations (updated_at desc);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.support_conversations (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  recipient_id uuid references auth.users (id) on delete cascade,
  recipient_role text not null check (recipient_role in ('admin', 'customer')),
  body text not null check (length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (
    (recipient_role = 'admin' and recipient_id is null)
    or (recipient_role = 'customer' and recipient_id is not null)
  )
);

create index if not exists support_messages_conversation_created_idx
  on public.support_messages (conversation_id, created_at);
create index if not exists support_messages_unread_idx
  on public.support_messages (recipient_role, recipient_id, conversation_id)
  where read_at is null;

alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;
revoke all on table public.support_conversations, public.support_messages from public, anon, authenticated;

drop policy if exists "Customers and admins can read support conversations" on public.support_conversations;
create policy "Customers and admins can read support conversations"
  on public.support_conversations for select
  to authenticated
  using (public.is_admin() or customer_id = (select auth.uid()));

drop policy if exists "Conversation participants can read support messages" on public.support_messages;
create policy "Conversation participants can read support messages"
  on public.support_messages for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.support_conversations as conversation
      where conversation.id = support_messages.conversation_id
        and conversation.customer_id = (select auth.uid())
    )
  );

grant select on public.support_conversations, public.support_messages to authenticated;

create or replace function public.ensure_my_support_conversation()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  conversation_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in to open support messages';
  end if;
  if public.is_admin() then
    raise exception 'Administrators reply to customer conversations';
  end if;

  insert into public.support_conversations (customer_id)
  values ((select auth.uid()))
  on conflict (customer_id) do update
    set customer_id = excluded.customer_id
  returning id into conversation_id;

  return conversation_id;
end;
$$;

revoke all on function public.ensure_my_support_conversation() from public;
grant execute on function public.ensure_my_support_conversation() to authenticated;

create or replace function public.send_support_message(p_conversation_id uuid, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  conversation_customer_id uuid;
  new_message_id uuid;
  message_body text := btrim(coalesce(p_body, ''));
begin
  if current_user_id is null then
    raise exception 'Sign in to send an in-app message';
  end if;
  if length(message_body) not between 1 and 2000 then
    raise exception 'Messages must contain between 1 and 2000 characters';
  end if;

  select conversation.customer_id
  into conversation_customer_id
  from public.support_conversations as conversation
  where conversation.id = p_conversation_id
  for update;
  if not found then
    raise exception 'Conversation not found';
  end if;

  if public.is_admin() then
    insert into public.support_messages (
      conversation_id, sender_id, recipient_id, recipient_role, body
    )
    values (
      p_conversation_id, current_user_id, conversation_customer_id, 'customer', message_body
    )
    returning id into new_message_id;
  else
    if conversation_customer_id <> current_user_id then
      raise exception 'You can only send messages in your own conversation';
    end if;

    insert into public.support_messages (
      conversation_id, sender_id, recipient_id, recipient_role, body
    )
    values (
      p_conversation_id, current_user_id, null, 'admin', message_body
    )
    returning id into new_message_id;
  end if;

  update public.support_conversations
  set updated_at = now()
  where id = p_conversation_id;

  return new_message_id;
end;
$$;

revoke all on function public.send_support_message(uuid, text) from public;
grant execute on function public.send_support_message(uuid, text) to authenticated;

create or replace function public.mark_support_messages_read(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  conversation_customer_id uuid;
begin
  if current_user_id is null then
    raise exception 'Sign in to open support messages';
  end if;

  select conversation.customer_id
  into conversation_customer_id
  from public.support_conversations as conversation
  where conversation.id = p_conversation_id;
  if not found then
    raise exception 'Conversation not found';
  end if;
  if not public.is_admin() and conversation_customer_id <> current_user_id then
    raise exception 'You can only open your own conversation';
  end if;

  update public.support_messages
  set read_at = now()
  where conversation_id = p_conversation_id
    and read_at is null
    and (
      (public.is_admin() and recipient_role = 'admin' and recipient_id is null)
      or (
        not public.is_admin()
        and recipient_role = 'customer'
        and recipient_id = current_user_id
      )
    );
end;
$$;

revoke all on function public.mark_support_messages_read(uuid) from public;
grant execute on function public.mark_support_messages_read(uuid) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.product_categories;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.support_conversations;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.support_messages;
    exception when duplicate_object then null;
    end;
  end if;
end;
$$;
