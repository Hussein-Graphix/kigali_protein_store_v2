alter table public.product_overrides
  add column if not exists product_name text not null default '',
  add column if not exists product_weight text not null default '';

insert into public.product_overrides as saved (
  id,
  product_name,
  product_weight,
  price,
  size_variants
)
values
  ('mutant-mass-gainer', 'Mutant Mass Gainer', '2.3kg', 155000, null),
  ('Super-mass-gainer', 'Super Mass Gainer', '4kg', 260000, null),
  ('mass-tech', 'Mass Tech Extreme 2000', '5.4 kg', 360000, null),
  ('hyperbolic-mass', 'Hyperbolic Mass', '2 kg', 120000, null),
  ('nitrotech-whey', 'NitroTech Whey Protein', '1.8 kg', 225000, null),
  ('c4-preworkout', 'C4 Preworkout', 'N/A', 90000, null),
  ('bcaa', 'BCAA', '30 servings', 75000, null),
  ('platinum-creatine', 'Platinum', '400 g', 80000, null),
  ('creatine-monohydrate', 'Applied Monohydrate', 'N/A', 75000, null),
  ('creatine-monster', 'Monster Lab 300gr', '300 g', 75000, null),
  ('critical-mass-6kg', 'Critical Mass 6kg', '6 kg', 400000, null),
  ('critical-oats', 'Critical Oats Porridge', '600 g', 90000, null),
  ('gibbons-mass-gainer', 'Gibbons Mass Gainer', '2.3 kg', 160000, null),
  ('instant-mass', 'Instant Mass', '1 kg', 85000, null),
  ('serious-mass-5-4kg', 'Serious Mass 5.4kg', '5.4 kg', 310000, null),
  ('total-gainer', 'Total Gainer', '2.3 kg', 170000, null),
  ('usn-super-grow-beast-4kg', 'USN Super Grow Beast 4kg', '4 kg', 260000, null),
  ('applied-nutrition-beef-xp', 'Applied Nutrition Beef XP', '2.3 kg', 250000, '[{"weight":"2.3 kg","price":250000}]'::jsonb),
  ('gibbons-whey', 'Gibbons Whey', '2.3 kg', 230000, '[{"weight":"2.3 kg","price":230000}]'::jsonb),
  ('gold-standard-whey-2-3kg', 'Gold Standard Whey', '2.3 kg', 250000, '[{"weight":"900 g","price":70000},{"weight":"2.3 kg","price":250000},{"weight":"4.5 kg","price":450000}]'::jsonb),
  ('iso100', 'ISO100 WHEY', '2.3 kg', 300000, null),
  ('syntha-6', 'Syntha-6 WHEY', '2.0 kg', 200000, null),
  ('usn-whey', 'USN Whey', 'N/A', 195000, null),
  ('whey-900g', 'Whey Protein 900g', '900 g', 70000, null),
  ('whey-5-4kg', 'Whey Protein 5.4kg', '5.4 kg', 450000, null),
  ('amino-fuel', 'Amino Fuel', '30 servings', 90000, null),
  ('amino-hardcore', 'Amino Hardcore', '325 tablets', 135000, null),
  ('eaa', 'EAA', '30 servings', 85000, null),
  ('hydration', 'Hydration', '30 servings', 90000, null),
  ('creatine-peptide', 'Applied Nutrition Creatine Peptide', 'N/A', 130000, null),
  ('gold-creatine', 'Kevin Levrone Gold Creatine', '300 g', 70000, null),
  ('creatine-micronized', 'Micronized Creatine', '250 g', 70000, null),
  ('electrolyte', 'ON Electrolyte', '500 g', 90000, null),
  ('abe-pre-workout', 'ABE Pre Workout', '30 servings', 90000, null),
  ('enhanced-pre-workout', 'Enhanced Creatine', 'N/A', 60000, null),
  ('pump-pre-workout', 'Pump Pre Workout', 'N/A', 90000, null),
  ('the-curse-pre-workout', 'The Curse Pre Workout', '50 servings', 90000, null),
  ('total-war-pre-workout', 'Total War Pre Workout', '30 servings', 90000, null),
  ('applied-collagen', 'Applied Collagen', 'N/A', 95000, null),
  ('ashwagandha', 'Ashwagandha', 'N/A', 65000, null),
  ('biotin', 'Biotin', 'N/A', 60000, null),
  ('calcium-mag-zinc', 'Calcium Magnesium Zinc', 'N/A', 70000, null),
  ('calcium-vitamin-k2', 'Applied Nutrition Calcium + Vitamin K2', '60 capsules', 65000, null),
  ('collagen-up', 'Collagen UP', 'N/A', 90000, null),
  ('coq10', 'CoQ10', '60 capsules', 70000, null),
  ('fish-oil', 'Fish Oil', '90 capsules', 70000, null),
  ('glutathione', 'Glutathione', '30 capsules', 75000, null),
  ('health-tone', 'Health Tone', '90 capsules', 95000, null),
  ('magnesium', 'Magnesium', '90 capsules', 60000, null),
  ('omega-3', 'Omega 3', '90 capsules', 70000, null),
  ('vitamin-D3', 'Vitamin D3', '60 capsules', 65000, null),
  ('zinc-citrate', 'Zinc Citrate', '60 capsules', 70000, null),
  ('zma', 'ZMA', '90 capsules', 75000, null),
  ('slim-fat-burner', 'Slim Fat Burner', '90 capsules', 40000, null),
  ('sex-bomb', 'Sex Bomb', '60 capsules', 80000, null),
  ('l-carnitine', 'L-Carnitine', '45 capsules', 70000, null),
  ('fit-tea', 'FIT-TEA', '30 servings', 35000, null),
  ('hydroxycut', 'Hydroxycut', '60 capsules', 85000, null)
on conflict (id) do update
set product_name = excluded.product_name,
    product_weight = excluded.product_weight,
    size_variants = case
      when coalesce(jsonb_array_length(saved.size_variants), 0) = 0 then excluded.size_variants
      else saved.size_variants
    end;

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
  trusted_items jsonb;
  trusted_subtotal numeric;
  trusted_delivery_fee constant numeric := 3000;
begin
  if nullif(trim(p_customer_name), '') is null
    or nullif(trim(p_customer_phone), '') is null
    or nullif(trim(p_delivery_address), '') is null
    or p_delivery_fee is distinct from trusted_delivery_fee
    or p_items is null
    or jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) = 0
    or jsonb_array_length(p_items) > 50 then
    raise exception 'Invalid order details';
  end if;

  if exists (
    select 1
    from jsonb_array_elements(p_items) as raw_item(value)
    where jsonb_typeof(raw_item.value) is distinct from 'object'
  ) then
    raise exception 'Invalid order item';
  end if;

  perform catalog.id
  from public.product_overrides as catalog
  where catalog.id in (
    select item.product_id
    from jsonb_to_recordset(p_items) as item(product_id text)
  )
  for share;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(
      product_id text,
      product_snapshot jsonb,
      unit_price numeric,
      quantity integer,
      selection jsonb
    )
    left join public.product_overrides as catalog on catalog.id = item.product_id
    cross join lateral (
      select
        case
          when jsonb_array_length(coalesce(catalog.size_variants, '[]'::jsonb)) > 0 then (
            select nullif(variant.value ->> 'price', '')::numeric
            from jsonb_array_elements(coalesce(catalog.size_variants, '[]'::jsonb)) as variant(value)
            where regexp_replace(replace(lower(variant.value ->> 'weight'), 'gr', 'g'), '\s', '', 'g')
              = regexp_replace(replace(lower(coalesce(item.selection ->> 'size', '')), 'gr', 'g'), '\s', '', 'g')
            limit 1
          )
          else catalog.price
        end as unit_price,
        case
          when jsonb_array_length(coalesce(catalog.size_variants, '[]'::jsonb)) > 0 then (
            select variant.value ->> 'weight'
            from jsonb_array_elements(coalesce(catalog.size_variants, '[]'::jsonb)) as variant(value)
            where regexp_replace(replace(lower(variant.value ->> 'weight'), 'gr', 'g'), '\s', '', 'g')
              = regexp_replace(replace(lower(coalesce(item.selection ->> 'size', '')), 'gr', 'g'), '\s', '', 'g')
            limit 1
          )
          else catalog.product_weight
        end as product_weight
    ) as authoritative
    where item.product_id is null
      or catalog.id is null
      or nullif(trim(catalog.product_name), '') is null
      or item.product_snapshot is null
      or jsonb_typeof(item.product_snapshot) is distinct from 'object'
      or (item.selection is not null and jsonb_typeof(item.selection) is distinct from 'object')
      or item.quantity is null
      or item.quantity < 1
      or item.quantity > 99
      or authoritative.unit_price is null
      or item.unit_price is distinct from authoritative.unit_price
      or authoritative.product_weight is null
      or (
        not catalog.available_on_request
        and (
          not catalog.in_stock
          or (catalog.stock_quantity is not null and item.quantity > catalog.stock_quantity)
        )
      )
  ) then
    raise exception 'An item is invalid, unavailable, or its price changed. Refresh your cart and try again.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(
      product_id text,
      quantity integer,
      selection jsonb
    )
    join public.product_overrides as catalog on catalog.id = item.product_id
    where catalog.stock_quantity is not null
      and not catalog.available_on_request
    group by catalog.id, catalog.stock_quantity
    having sum(item.quantity) > catalog.stock_quantity
  ) then
    raise exception 'The requested quantity exceeds available stock.';
  end if;

  select jsonb_agg(
    jsonb_build_object(
      'product_id', catalog.id,
      'product_snapshot',
        jsonb_set(
          jsonb_set(
            jsonb_set(
              jsonb_set(item.product_snapshot, '{id}', to_jsonb(catalog.id), true),
              '{name}', to_jsonb(catalog.product_name), true
            ),
            '{price}', to_jsonb(authoritative.unit_price), true
          ),
          '{weight}', to_jsonb(authoritative.product_weight), true
        ),
      'unit_price', authoritative.unit_price,
      'quantity', item.quantity,
      'selection', coalesce(item.selection, '{}'::jsonb)
    )
  )
  into trusted_items
  from jsonb_to_recordset(p_items) as item(
    product_id text,
    product_snapshot jsonb,
    quantity integer,
    selection jsonb
  )
  join public.product_overrides as catalog on catalog.id = item.product_id
  cross join lateral (
    select
      case
        when jsonb_array_length(coalesce(catalog.size_variants, '[]'::jsonb)) > 0 then (
          select nullif(variant.value ->> 'price', '')::numeric
          from jsonb_array_elements(coalesce(catalog.size_variants, '[]'::jsonb)) as variant(value)
          where regexp_replace(replace(lower(variant.value ->> 'weight'), 'gr', 'g'), '\s', '', 'g')
            = regexp_replace(replace(lower(coalesce(item.selection ->> 'size', '')), 'gr', 'g'), '\s', '', 'g')
          limit 1
        )
        else catalog.price
      end as unit_price,
      case
        when jsonb_array_length(coalesce(catalog.size_variants, '[]'::jsonb)) > 0 then (
          select variant.value ->> 'weight'
          from jsonb_array_elements(coalesce(catalog.size_variants, '[]'::jsonb)) as variant(value)
          where regexp_replace(replace(lower(variant.value ->> 'weight'), 'gr', 'g'), '\s', '', 'g')
            = regexp_replace(replace(lower(coalesce(item.selection ->> 'size', '')), 'gr', 'g'), '\s', '', 'g')
          limit 1
        )
        else catalog.product_weight
      end as product_weight
  ) as authoritative;

  select coalesce(sum(item.unit_price * item.quantity), 0)
  into trusted_subtotal
  from jsonb_to_recordset(trusted_items) as item(unit_price numeric, quantity integer);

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
  values (
    (select auth.uid()),
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_delivery_address),
    coalesce(p_payment_details, ''),
    trusted_subtotal,
    trusted_delivery_fee,
    trusted_subtotal + trusted_delivery_fee
  )
  returning * into new_order;

  insert into public.order_items (order_id, product_id, product_snapshot, quantity, selection)
  select
    new_order.id,
    item.product_id,
    item.product_snapshot,
    item.quantity,
    item.selection
  from jsonb_to_recordset(trusted_items) as item(
    product_id text,
    product_snapshot jsonb,
    unit_price numeric,
    quantity integer,
    selection jsonb
  );

  return new_order;
end;
$$;

revoke execute on function public.create_order(text, text, text, text, numeric, jsonb) from anon, public;
grant execute on function public.create_order(text, text, text, text, numeric, jsonb) to authenticated;
