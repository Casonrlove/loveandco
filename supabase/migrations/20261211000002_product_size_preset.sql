alter table public.products add column if not exists size_preset text not null default ''
  check (size_preset in ('', 'adult', 'baby'));
update public.products set size_preset = 'adult' where category = 'clothing';
update public.products set size_preset = 'baby' where slug in ('custom-sweatshirt-bubble', 'airplane-bubble');
