-- Apply after schema.sql. Restrict staff image writes and keep public image reads.
alter table public.menu_items add column image_url text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('menu-images','menu-images',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "Public menu images" on storage.objects for select to anon, authenticated using (bucket_id = 'menu-images');
create policy "Staff upload menu images" on storage.objects for insert to authenticated with check (bucket_id = 'menu-images' and public.is_staff());
create policy "Staff update menu images" on storage.objects for update to authenticated using (bucket_id = 'menu-images' and public.is_staff()) with check (bucket_id = 'menu-images' and public.is_staff());
create policy "Staff delete menu images" on storage.objects for delete to authenticated using (bucket_id = 'menu-images' and public.is_staff());
