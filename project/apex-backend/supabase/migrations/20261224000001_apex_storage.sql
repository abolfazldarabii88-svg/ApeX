-- Storage buckets are private by default for user avatars; catalog assets are public-read.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('product-images','product-images',true,10485760,array['image/jpeg','image/png','image/webp','image/avif']),
  ('brand-assets','brand-assets',true,5242880,array['image/jpeg','image/png','image/webp','image/svg+xml']),
  ('category-banners','category-banners',true,10485760,array['image/jpeg','image/png','image/webp']),
  ('user-avatars','user-avatars',false,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=excluded.public, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;

create policy product_images_public_read on storage.objects for select using (bucket_id='product-images');
create policy brand_assets_public_read on storage.objects for select using (bucket_id='brand-assets');
create policy category_banners_public_read on storage.objects for select using (bucket_id='category-banners');
create policy media_admin_insert on storage.objects for insert with check (bucket_id in ('product-images','brand-assets','category-banners') and public.is_admin());
create policy media_admin_update on storage.objects for update using (bucket_id in ('product-images','brand-assets','category-banners') and public.is_admin()) with check (bucket_id in ('product-images','brand-assets','category-banners') and public.is_admin());
create policy media_admin_delete on storage.objects for delete using (bucket_id in ('product-images','brand-assets','category-banners') and public.is_admin());
create policy avatar_owner_read on storage.objects for select using (bucket_id='user-avatars' and (owner_id=auth.uid()::text or public.is_admin()));
create policy avatar_owner_insert on storage.objects for insert with check (bucket_id='user-avatars' and (owner_id=auth.uid()::text or public.is_admin()));
create policy avatar_owner_update on storage.objects for update using (bucket_id='user-avatars' and (owner_id=auth.uid()::text or public.is_admin())) with check (bucket_id='user-avatars' and (owner_id=auth.uid()::text or public.is_admin()));
create policy avatar_owner_delete on storage.objects for delete using (bucket_id='user-avatars' and (owner_id=auth.uid()::text or public.is_admin()));
