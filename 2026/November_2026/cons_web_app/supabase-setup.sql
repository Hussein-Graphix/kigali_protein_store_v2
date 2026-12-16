create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  email text not null default '',
  phone text not null default '',
  headline text not null default '',
  bio text not null default '',
  avatar_path text,
  cv_path text,
  approval_status text not null default 'approved',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists approval_status text not null default 'approved';

alter table public.profiles
  drop constraint if exists profiles_approval_status_check;
alter table public.profiles
  add constraint profiles_approval_status_check
  check (approval_status in ('pending', 'approved', 'rejected'));

create table if not exists public.umufasha_admins (
  email text primary key check (email = lower(email))
);

alter table public.umufasha_admins enable row level security;
revoke all on public.umufasha_admins from public, anon, authenticated;

insert into public.umufasha_admins (email)
values ('husaynomar2020@gmail.com')
on conflict (email) do nothing;

create or replace function public.is_umufasha_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.umufasha_admins admins
    join auth.users users
      on lower(users.email) = admins.email
     and users.email_confirmed_at is not null
    where users.id = (select auth.uid())
  );
$$;

revoke all on function public.is_umufasha_admin() from public, anon;
grant execute on function public.is_umufasha_admin() to anon, authenticated;

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, display_name, email, phone, headline, bio, avatar_path, cv_path)
  on public.profiles to authenticated;
grant update (id, display_name, email, phone, headline, bio, avatar_path, cv_path)
  on public.profiles to authenticated;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select public.is_umufasha_admin()));

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users can delete their own profile" on public.profiles;
drop policy if exists "Admins can update registration approvals" on public.profiles;
create policy "Admins can update registration approvals"
  on public.profiles for update to authenticated
  using ((select public.is_umufasha_admin()))
  with check ((select public.is_umufasha_admin()));

create or replace function public.admin_set_registration_status(
  target_user_id uuid,
  new_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_umufasha_admin() then
    raise exception 'Administrator access required';
  end if;
  if new_status not in ('pending', 'approved', 'rejected') then
    raise exception 'Invalid registration status';
  end if;
  update public.profiles
  set approval_status = new_status
  where id = target_user_id;
  if not found then
    raise exception 'Registration not found';
  end if;
end;
$$;

revoke all on function public.admin_set_registration_status(uuid, text) from public, anon;
grant execute on function public.admin_set_registration_status(uuid, text) to authenticated;

create or replace function public.create_umufasha_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, display_name, approval_status)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists create_umufasha_profile_after_signup on auth.users;
create trigger create_umufasha_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_umufasha_profile();

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('service', 'job')),
  category text not null,
  title text not null check (char_length(title) between 1 and 100),
  description text not null check (char_length(description) between 1 and 2000),
  location text not null,
  price text not null default 'Let''s talk',
  unit text not null default 'flexible',
  employment_type text,
  application_deadline date,
  name text not null,
  status text not null default 'pending' check (status in ('pending', 'published')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.listings
  add column if not exists employment_type text,
  add column if not exists application_deadline date;

alter table public.listings enable row level security;
grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

drop policy if exists "Public can view published listings" on public.listings;
create policy "Public can view published listings"
  on public.listings for select to anon, authenticated
  using (
    status = 'published'
    or created_by = (select auth.uid())
    or (select public.is_umufasha_admin())
  );

drop policy if exists "Users can submit listings for review" on public.listings;
create policy "Users can submit listings for review"
  on public.listings for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and status = 'pending'
    and type in ('service', 'job')
  );

drop policy if exists "Admins can insert listings" on public.listings;
create policy "Admins can insert listings"
  on public.listings for insert to authenticated
  with check ((select public.is_umufasha_admin()));

drop policy if exists "Admins can update listings" on public.listings;
create policy "Admins can update listings"
  on public.listings for update to authenticated
  using ((select public.is_umufasha_admin()))
  with check ((select public.is_umufasha_admin()));

drop policy if exists "Admins can delete listings" on public.listings;
create policy "Admins can delete listings"
  on public.listings for delete to authenticated
  using ((select public.is_umufasha_admin()));

create table if not exists public.listing_notifications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings (id) on delete set null,
  event_type text not null check (event_type in ('job_posted', 'job_approved')),
  listing_title text not null,
  created_at timestamptz not null default now()
);

create index if not exists listing_notifications_created_at_idx
  on public.listing_notifications (created_at desc);

alter table public.listing_notifications enable row level security;
revoke all on public.listing_notifications from public, anon, authenticated;
grant select on public.listing_notifications to anon, authenticated;

drop policy if exists "Anyone can read published job notifications" on public.listing_notifications;
create policy "Anyone can read published job notifications"
  on public.listing_notifications for select to anon, authenticated
  using (true);

create or replace function public.notify_published_job_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.type = 'job' and new.status = 'published' then
      insert into public.listing_notifications (listing_id, event_type, listing_title)
      values (new.id, 'job_posted', new.title);
    end if;
  elsif tg_op = 'UPDATE' then
    if new.type = 'job' and old.status = 'pending' and new.status = 'published' then
      insert into public.listing_notifications (listing_id, event_type, listing_title)
      values (new.id, 'job_approved', new.title);
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.notify_published_job_activity() from public, anon, authenticated;
drop trigger if exists notify_published_job_activity on public.listings;
create trigger notify_published_job_activity
  after insert or update on public.listings
  for each row execute function public.notify_published_job_activity();

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profile_updated_at on public.profiles;
create trigger set_profile_updated_at
  before update on public.profiles
  for each row execute function public.set_profile_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'umufasha-user-files',
  'umufasha-user-files',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read their own Umufasha files" on storage.objects;
create policy "Users can read their own Umufasha files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'umufasha-user-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload their own Umufasha files" on storage.objects;
create policy "Users can upload their own Umufasha files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'umufasha-user-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update their own Umufasha files" on storage.objects;
create policy "Users can update their own Umufasha files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'umufasha-user-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'umufasha-user-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own Umufasha files" on storage.objects;
create policy "Users can delete their own Umufasha files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'umufasha-user-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete set null,
  listing_title text not null,
  listing_type text not null check (listing_type in ('service', 'job', 'request')),
  applicant_name text not null,
  applicant_email text not null,
  applicant_phone text not null,
  applicant_headline text not null,
  applicant_bio text not null,
  message text not null check (char_length(message) between 1 and 2000),
  document_path text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'accepted', 'rejected')),
  email_sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.applications enable row level security;
revoke all on public.applications from anon, authenticated;
grant select on public.applications to authenticated;
grant insert (
  user_id, listing_id, listing_title, listing_type, applicant_name,
  applicant_email, applicant_phone, applicant_headline, applicant_bio,
  message, document_path
) on public.applications to authenticated;
grant update (status) on public.applications to authenticated;

drop policy if exists "Applicants and admins can view applications" on public.applications;
create policy "Applicants and admins can view applications"
  on public.applications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_umufasha_admin()));

drop policy if exists "Applicants can submit their own applications" on public.applications;
create policy "Applicants can submit their own applications"
  on public.applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (storage.foldername(document_path))[1] = (select auth.uid())::text
    and lower(applicant_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "Admins can update applications" on public.applications;
create policy "Admins can update applications"
  on public.applications for update to authenticated
  using ((select public.is_umufasha_admin()))
  with check ((select public.is_umufasha_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'umufasha-application-files',
  'umufasha-application-files',
  false,
  10485760,
  array['application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Applicants and admins can read application documents" on storage.objects;
create policy "Applicants and admins can read application documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'umufasha-application-files'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_umufasha_admin())
    )
  );

drop policy if exists "Applicants can upload their own application documents" on storage.objects;
create policy "Applicants can upload their own application documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'umufasha-application-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Applicants can delete their own application documents" on storage.objects;
create policy "Applicants can delete their own application documents"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'umufasha-application-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (
    char_length(btrim(email)) between 3 and 254
    and btrim(email) ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  topic text not null check (topic in ('Suggestion', 'Project help', 'General question')),
  message text not null check (char_length(btrim(message)) between 10 and 2000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  email_sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant insert (id, name, email, topic, message) on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;
grant update (status) on public.contact_messages to authenticated;
grant select on public.contact_messages to service_role;
grant update (email_sent_at) on public.contact_messages to service_role;

drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages for insert to anon, authenticated
  with check (status = 'new' and email_sent_at is null);

drop policy if exists "Admins can view contact messages" on public.contact_messages;
create policy "Admins can view contact messages"
  on public.contact_messages for select to authenticated
  using ((select public.is_umufasha_admin()));

drop policy if exists "Admins can update contact message status" on public.contact_messages;
create policy "Admins can update contact message status"
  on public.contact_messages for update to authenticated
  using ((select public.is_umufasha_admin()))
  with check ((select public.is_umufasha_admin()));

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
