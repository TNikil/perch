-- Perch · Phase 1 schema. Run once in Supabase → SQL Editor.

-- Profiles (one per auth user) -------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'user' check (role in ('user','agent','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Properties -------------------------------------------------------------
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  description text,
  listing_type text not null check (listing_type in ('sale','rent')),
  category text not null check (category in ('house','apartment','land','commercial','industrial','agricultural')),
  rent_term text check (rent_term in ('long','short')),
  price numeric(14,2) not null check (price > 0),          -- LKR; per month (long) or per night (short) for rentals
  district text not null,
  city text,
  address text,
  lat double precision,
  lng double precision,
  bedrooms int,
  bathrooms int,
  land_perches numeric(10,2),
  floor_sqft numeric(10,2),
  status text not null default 'pending' check (status in ('pending','approved','rejected','closed')),
  featured boolean not null default false,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists properties_search_idx on public.properties (status, listing_type, category, district, price);
create index if not exists properties_geo_idx on public.properties (lat, lng);

create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  position int not null default 0
);
create index if not exists property_images_property_idx on public.property_images (property_id, position);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.saved_properties (
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, property_id)
);

-- Row level security -----------------------------------------------------
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.saved_properties enable row level security;

create policy "profiles: read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own, not role" on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "properties: read approved, own or admin" on public.properties for select
  using (status = 'approved' or owner_id = auth.uid() or public.is_admin());
create policy "properties: owner inserts pending" on public.properties for insert
  with check (owner_id = auth.uid() and status = 'pending' and featured = false and verified = false);
create policy "properties: owner deletes" on public.properties for delete using (owner_id = auth.uid() or public.is_admin());
create policy "properties: admin updates" on public.properties for update using (public.is_admin()) with check (public.is_admin());

create policy "images: read if property readable" on public.property_images for select
  using (exists (select 1 from public.properties p where p.id = property_id));
create policy "images: owner inserts" on public.property_images for insert
  with check (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));
create policy "images: owner or admin deletes" on public.property_images for delete
  using (exists (select 1 from public.properties p where p.id = property_id and (p.owner_id = auth.uid() or public.is_admin())));

create policy "inquiries: anyone can send" on public.inquiries for insert
  with check (char_length(message) between 10 and 2000 and (sender_id is null or sender_id = auth.uid()));
create policy "inquiries: read as owner, sender or admin" on public.inquiries for select
  using (sender_id = auth.uid() or public.is_admin()
         or exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

create policy "saved: manage own" on public.saved_properties for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- API permissions (newer Supabase projects do not grant these automatically) --
grant usage on schema public to anon, authenticated;
grant select on public.properties, public.property_images to anon, authenticated;
grant insert, update, delete on public.properties, public.property_images to authenticated;
grant select, update on public.profiles to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select on public.inquiries to authenticated;
grant select, insert, delete on public.saved_properties to authenticated;

-- Photo storage ----------------------------------------------------------
insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true) on conflict (id) do nothing;

create policy "photos: public read" on storage.objects for select using (bucket_id = 'property-images');
create policy "photos: upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'property-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'property-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- After you sign in once, make yourself admin (replace the email):
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
