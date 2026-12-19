alter table public.profiles
  add column if not exists location text;

create or replace function public.update_my_profile(
  p_full_name text,
  p_phone_number text,
  p_email_notifications boolean,
  p_location text
)
returns table (
  id uuid,
  full_name text,
  email text,
  role text,
  phone_number text,
  email_notifications boolean,
  location text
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
  if length(coalesce(p_location, '')) > 240 then
    raise exception 'Location must be 240 characters or fewer';
  end if;

  update public.profiles as profile
  set full_name = trim(p_full_name),
      phone_number = nullif(trim(coalesce(p_phone_number, '')), ''),
      email_notifications = coalesce(p_email_notifications, false),
      location = nullif(trim(coalesce(p_location, '')), '')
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
         updated_profile.email_notifications,
         updated_profile.location;
end;
$$;

revoke all on function public.update_my_profile(text, text, boolean, text) from public;
grant execute on function public.update_my_profile(text, text, boolean, text) to authenticated;
