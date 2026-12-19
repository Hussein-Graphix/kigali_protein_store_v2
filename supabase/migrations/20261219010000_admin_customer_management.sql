create or replace function public.admin_update_customer_profile(
  p_user_id uuid,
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
begin
  if not public.is_admin() then
    raise exception 'Administrator access is required';
  end if;
  if p_user_id is null then
    raise exception 'A customer account is required';
  end if;
  if nullif(trim(p_full_name), '') is null or length(trim(p_full_name)) > 120 then
    raise exception 'Customer name is required and must be 120 characters or fewer';
  end if;
  if length(coalesce(p_phone_number, '')) > 40 then
    raise exception 'Phone number must be 40 characters or fewer';
  end if;
  if length(coalesce(p_location, '')) > 240 then
    raise exception 'Location must be 240 characters or fewer';
  end if;

  return query
  update public.profiles as profile
  set full_name = trim(p_full_name),
      phone_number = nullif(trim(coalesce(p_phone_number, '')), ''),
      email_notifications = coalesce(p_email_notifications, false),
      location = nullif(trim(coalesce(p_location, '')), '')
  where profile.id = p_user_id
    and profile.role = 'customer'
  returning profile.id,
            profile.full_name,
            profile.email,
            profile.role,
            profile.phone_number,
            profile.email_notifications,
            profile.location;

  if not found then
    raise exception 'Customer account not found';
  end if;
  return;
end;
$$;

revoke all on function public.admin_update_customer_profile(uuid, text, text, boolean, text) from public, anon;
grant execute on function public.admin_update_customer_profile(uuid, text, text, boolean, text) to authenticated;
