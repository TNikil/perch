-- Perch · Phase 2. Run once in Supabase → SQL Editor, after schema.sql. Safe to re-run.

-- 0. Admin approve fix: make the admin checks work without relying on function permissions
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "properties: admin updates" on public.properties;
create policy "properties: admin updates" on public.properties for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "properties: read approved, own or admin" on public.properties;
create policy "properties: read approved, own or admin" on public.properties for select
  using (status = 'approved' or owner_id = auth.uid()
         or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- 1. New columns and the public owner badge --------------------------------
alter table public.profiles add column if not exists verified boolean not null default false;
alter table public.properties add column if not exists contact_whatsapp text;

create or replace view public.public_profiles as select id, verified from public.profiles;
grant select on public.public_profiles to anon, authenticated;

-- Users may edit their own profile but never role or verified
drop policy if exists "profiles: update own, not role" on public.profiles;
create policy "profiles: update own, not role" on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and verified = (select p.verified from public.profiles p where p.id = auth.uid()));
drop policy if exists "profiles: admin updates" on public.profiles;
create policy "profiles: admin updates" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

-- 2. Chat -------------------------------------------------------------------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  buyer_read_at timestamptz not null default now(),
  owner_read_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (property_id, buyer_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

create or replace function public.on_message() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.conversations set
    last_message_at = new.created_at,
    buyer_read_at = case when buyer_id = new.sender_id then new.created_at else buyer_read_at end,
    owner_read_at = case when owner_id = new.sender_id then new.created_at else owner_read_at end
  where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists on_message_insert on public.messages;
create trigger on_message_insert after insert on public.messages for each row execute function public.on_message();

alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "conversations: participants read" on public.conversations;
create policy "conversations: participants read" on public.conversations for select using (buyer_id = auth.uid() or owner_id = auth.uid());
drop policy if exists "conversations: buyer starts" on public.conversations;
create policy "conversations: buyer starts" on public.conversations for insert
  with check (buyer_id = auth.uid() and buyer_id <> owner_id
    and owner_id = (select p.owner_id from public.properties p where p.id = property_id));
drop policy if exists "conversations: participants update" on public.conversations;
create policy "conversations: participants update" on public.conversations for update
  using (buyer_id = auth.uid() or owner_id = auth.uid()) with check (buyer_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "messages: participants read" on public.messages;
create policy "messages: participants read" on public.messages for select
  using (exists (select 1 from public.conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.owner_id = auth.uid())));
drop policy if exists "messages: participants send" on public.messages;
create policy "messages: participants send" on public.messages for insert
  with check (sender_id = auth.uid()
    and exists (select 1 from public.conversations c where c.id = conversation_id and (c.buyer_id = auth.uid() or c.owner_id = auth.uid())));

do $$ begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end $$;

-- 3. Viewing requests -------------------------------------------------------
create table if not exists public.viewings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  requester_id uuid not null references public.profiles(id) on delete cascade,
  preferred_at timestamptz not null,
  note text,
  status text not null default 'requested' check (status in ('requested','confirmed','declined','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists viewings_property_idx on public.viewings (property_id, preferred_at);

create or replace function public.guard_viewing_update() returns trigger language plpgsql as $$
begin
  if new.property_id <> old.property_id or new.requester_id <> old.requester_id or new.preferred_at <> old.preferred_at then
    raise exception 'viewing details cannot be changed';
  end if;
  if auth.uid() = old.requester_id and new.status not in ('cancelled', old.status) then
    raise exception 'only the owner can confirm or decline';
  end if;
  return new;
end $$;
drop trigger if exists viewing_guard on public.viewings;
create trigger viewing_guard before update on public.viewings for each row execute function public.guard_viewing_update();

alter table public.viewings enable row level security;
drop policy if exists "viewings: request" on public.viewings;
create policy "viewings: request" on public.viewings for insert
  with check (requester_id = auth.uid()
    and not exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));
drop policy if exists "viewings: read" on public.viewings;
create policy "viewings: read" on public.viewings for select
  using (requester_id = auth.uid() or public.is_admin()
    or exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));
drop policy if exists "viewings: update" on public.viewings;
create policy "viewings: update" on public.viewings for update
  using (requester_id = auth.uid() or exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()))
  with check (requester_id = auth.uid() or exists (select 1 from public.properties p where p.id = property_id and p.owner_id = auth.uid()));

-- 4. Fraud reports ----------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null check (reason in ('scam','duplicate','wrong_info','already_sold','other')),
  details text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
drop policy if exists "reports: signed-in users report" on public.reports;
create policy "reports: signed-in users report" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists "reports: admin reads" on public.reports;
create policy "reports: admin reads" on public.reports for select using (public.is_admin() or reporter_id = auth.uid());
drop policy if exists "reports: admin updates" on public.reports;
create policy "reports: admin updates" on public.reports for update using (public.is_admin()) with check (public.is_admin());

-- 5. ID verification (documents live in a PRIVATE bucket) ---------------------
create table if not exists public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  doc_type text not null check (doc_type in ('nic','passport')),
  doc_path text not null,
  selfie_path text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table public.verification_requests enable row level security;
drop policy if exists "verification: submit own" on public.verification_requests;
create policy "verification: submit own" on public.verification_requests for insert with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "verification: read own or admin" on public.verification_requests;
create policy "verification: read own or admin" on public.verification_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "verification: admin reviews" on public.verification_requests;
create policy "verification: admin reviews" on public.verification_requests for update using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('id-documents', 'id-documents', false) on conflict (id) do nothing;
drop policy if exists "ids: upload to own folder" on storage.objects;
create policy "ids: upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'id-documents' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "ids: read own or admin" on storage.objects;
create policy "ids: read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'id-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- 6. API permissions for the new tables ---------------------------------------
grant select, insert, update on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update on public.viewings to authenticated;
grant select, insert, update on public.reports to authenticated;
grant select, insert, update on public.verification_requests to authenticated;
grant update on public.profiles to authenticated;
