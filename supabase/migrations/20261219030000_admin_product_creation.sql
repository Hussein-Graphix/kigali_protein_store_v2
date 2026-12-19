alter table public.product_overrides
  add column if not exists short_name text,
  add column if not exists product_category text
    check (
      product_category is null
      or product_category in ('featured', 'whey', 'fat-burning', 'mass-gainer', 'wellness', 'new')
    ),
  add column if not exists product_description text;
