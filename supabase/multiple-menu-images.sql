-- Apply after schema.sql and menu-images.sql. Existing single images are retained.
alter table public.menu_items add column if not exists image_urls text[] not null default '{}';
update public.menu_items set image_urls = array[image_url] where image_url is not null and cardinality(image_urls) = 0;
alter table public.menu_items add constraint menu_image_count check (cardinality(image_urls) <= 6);
alter table public.menu_items add constraint menu_name_length check (length(trim(name)) between 1 and 100);
alter table public.menu_items add constraint menu_description_length check (length(description) <= 2000);
alter table public.menu_items add constraint menu_category_length check (length(trim(category)) between 1 and 80);
-- Existing RLS grants and the staff allowlist remain in effect. Public visitors can
-- read available items only. Storage object writes remain staff-only.
