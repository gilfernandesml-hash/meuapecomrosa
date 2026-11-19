-- O papel editor é deliberadamente restrito ao painel e à gestão de imóveis.
-- Leads, configurações, SEO, conteúdo institucional e manutenção permanecem exclusivos de admin.
begin;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from public.profiles
    where id = auth.uid() and active and role = 'admin'
  );
$$;

create or replace function public.can_manage_properties() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(
    select 1 from public.profiles
    where id = auth.uid() and active and role in ('admin', 'editor')
  );
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.can_manage_properties() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.can_manage_properties() to authenticated, service_role;

drop policy if exists "admins profiles" on public.profiles;
drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "admins profiles" on public.profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins properties" on public.properties;
create policy "property managers read properties" on public.properties
  for select to authenticated using (public.can_manage_properties());
create policy "property managers create properties" on public.properties
  for insert to authenticated with check (public.can_manage_properties());
create policy "property managers update properties" on public.properties
  for update to authenticated using (public.can_manage_properties()) with check (public.can_manage_properties());
create policy "admins delete properties" on public.properties
  for delete to authenticated using (public.is_admin());

drop policy if exists "admins images" on public.property_images;
drop policy if exists "admins floorplans" on public.property_floorplans;
drop policy if exists "admins features" on public.property_features;
create policy "property managers images" on public.property_images
  for all to authenticated using (public.can_manage_properties()) with check (public.can_manage_properties());
create policy "property managers floorplans" on public.property_floorplans
  for all to authenticated using (public.can_manage_properties()) with check (public.can_manage_properties());
create policy "property managers features" on public.property_features
  for all to authenticated using (public.can_manage_properties()) with check (public.can_manage_properties());

drop policy if exists "admin media insert" on storage.objects;
drop policy if exists "admin media update" on storage.objects;
drop policy if exists "admin media delete" on storage.objects;
create policy "property managers media insert" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('property-images', 'property-floorplans') and public.can_manage_properties());
create policy "property managers media update" on storage.objects
  for update to authenticated
  using (bucket_id in ('property-images', 'property-floorplans') and public.can_manage_properties())
  with check (bucket_id in ('property-images', 'property-floorplans') and public.can_manage_properties());
create policy "property managers media delete" on storage.objects
  for delete to authenticated
  using (bucket_id in ('property-images', 'property-floorplans') and public.can_manage_properties());
create policy "admins site assets insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-assets' and public.is_admin());
create policy "admins site assets update" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-assets' and public.is_admin())
  with check (bucket_id = 'site-assets' and public.is_admin());
create policy "admins site assets delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-assets' and public.is_admin());

drop policy if exists "admins write activity" on public.admin_activity_logs;
create policy "authorized users write own activity" on public.admin_activity_logs
  for insert to authenticated
  with check (user_id = auth.uid() and public.can_manage_properties());

create or replace function public.duplicate_property(source_property_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare new_id uuid; base_slug text;
begin
  if not public.can_manage_properties() then raise exception 'not authorized'; end if;
  select slug into base_slug from public.properties where id = source_property_id;
  insert into public.properties(name, full_name, slug, description, short_description, property_type, profile, phase, purpose, builder, developer, address, number, neighborhood, city, state, zipcode, latitude, longitude, area_min, area_max, bedrooms_min, bedrooms_max, suites_min, suites_max, bathrooms_min, bathrooms_max, parking_min, parking_max, price, promotional_price, price_label, condominium, iptu, is_mcmv, is_his1, is_his2, is_hmp, is_r2v, is_nr, fgts_possible, source, status, created_by, updated_by)
  select name || ' (cópia)', full_name, base_slug || '-copia-' || substr(gen_random_uuid()::text,1,8), description, short_description, property_type, profile, phase, purpose, builder, developer, address, number, neighborhood, city, state, zipcode, latitude, longitude, area_min, area_max, bedrooms_min, bedrooms_max, suites_min, suites_max, bathrooms_min, bathrooms_max, parking_min, parking_max, price, promotional_price, price_label, condominium, iptu, is_mcmv, is_his1, is_his2, is_hmp, is_r2v, is_nr, fgts_possible, source, 'draft', auth.uid(), auth.uid() from public.properties where id = source_property_id returning id into new_id;
  insert into public.property_images(property_id, storage_path, public_url, caption, alt_text, is_cover, sort_order) select new_id, storage_path, public_url, caption, alt_text, is_cover, sort_order from public.property_images where property_id = source_property_id;
  insert into public.property_features(property_id, category, name, sort_order) select new_id, category, name, sort_order from public.property_features where property_id = source_property_id;
  return new_id;
end; $$;

commit;
