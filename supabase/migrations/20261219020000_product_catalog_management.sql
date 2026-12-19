alter table public.product_overrides
  add column if not exists flavors jsonb
    check (flavors is null or jsonb_typeof(flavors) = 'array'),
  add column if not exists is_deleted boolean not null default false;

create or replace function public.validate_order_item_catalog_options()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  catalog_flavors jsonb;
  product_is_deleted boolean;
begin
  select product.flavors, product.is_deleted
  into catalog_flavors, product_is_deleted
  from public.product_overrides as product
  where product.id = new.product_id;

  if not found or product_is_deleted then
    raise exception 'This product is no longer available.';
  end if;

  if jsonb_array_length(coalesce(catalog_flavors, '[]'::jsonb)) > 0
    and not exists (
      select 1
      from jsonb_array_elements_text(catalog_flavors) as flavor(value)
      where flavor.value = new.selection ->> 'flavor'
    ) then
    raise exception 'This product flavor is no longer available.';
  end if;

  return new;
end;
$$;

revoke all on function public.validate_order_item_catalog_options() from public, anon, authenticated;

drop trigger if exists validate_order_item_catalog_options on public.order_items;
create trigger validate_order_item_catalog_options
  before insert on public.order_items
  for each row execute procedure public.validate_order_item_catalog_options();

create or replace function public.decrement_stock_on_order_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_item record;
  current_product public.product_overrides;
begin
  if old.status is distinct from new.status and new.status = 'Approved' then
    for requested_item in
      select item.product_id, sum(item.quantity)::integer as quantity
      from public.order_items as item
      where item.order_id = new.id
      group by item.product_id
      order by item.product_id
    loop
      select product.*
      into current_product
      from public.product_overrides as product
      where product.id = requested_item.product_id
      for update;

      if not found then
        raise exception 'A product in this order is no longer available.';
      end if;

      if not current_product.available_on_request
        and current_product.stock_quantity is not null then
        if not current_product.in_stock or current_product.stock_quantity < requested_item.quantity then
          raise exception 'Not enough stock is available to approve this order.';
        end if;

        update public.product_overrides
        set stock_quantity = current_product.stock_quantity - requested_item.quantity,
            in_stock = current_product.stock_quantity > requested_item.quantity,
            updated_at = now()
        where id = requested_item.product_id;
      end if;
    end loop;
  end if;

  return new;
end;
$$;

revoke all on function public.decrement_stock_on_order_approval() from public, anon, authenticated;

drop trigger if exists decrement_stock_on_order_approval on public.orders;
create trigger decrement_stock_on_order_approval
  before update of status on public.orders
  for each row execute procedure public.decrement_stock_on_order_approval();
