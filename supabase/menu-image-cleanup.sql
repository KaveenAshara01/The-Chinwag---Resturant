-- Run once after the menu image setup. Existing image URLs remain unchanged.
-- Storage objects must be deleted through the Storage API, not with SQL.
create table public.menu_image_cleanup (
  url text primary key,
  created_at timestamptz not null default now(),
  check (url like '%/storage/v1/object/public/menu-images/%')
);
alter table public.menu_image_cleanup enable row level security;
revoke all on public.menu_image_cleanup from anon, authenticated;
grant select, insert, update, delete on public.menu_image_cleanup to authenticated;
create policy menu_image_cleanup_admin on public.menu_image_cleanup
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create function public.queue_removed_menu_images() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.menu_image_cleanup (url)
  select distinct image.url
  from unnest(coalesce(old.image_urls, array[]::text[])) as image(url)
  where image.url like '%/storage/v1/object/public/menu-images/%'
    and (tg_op = 'DELETE' or not (image.url = any(coalesce(new.image_urls, array[]::text[]))))
    and not exists (
      select 1 from public.menu_items item
      where item.id <> old.id and image.url = any(item.image_urls)
    )
  on conflict (url) do nothing;
  return null;
end $$;
revoke all on function public.queue_removed_menu_images() from public;
create trigger queue_removed_menu_images
  after update of image_urls or delete on public.menu_items
  for each row execute function public.queue_removed_menu_images();
