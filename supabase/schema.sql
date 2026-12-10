-- =====================================================================
-- SkyDesk multi-tenant schema. Run this WHOLE file once in
-- Supabase Dashboard -> SQL Editor -> New query -> Run.
-- =====================================================================

-- 1. Types ------------------------------------------------------------
do $$ begin
  create type public.member_role as enum ('owner','admin','staff','instructor','student');
exception when duplicate_object then null; end $$;

-- 2. Tables -----------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text, email text, created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  name text not null,
  tagline text default 'Your journey, our service',
  about text,
  logo_url text,
  primary_color text not null default '#2563eb',
  secondary_color text not null default '#16a34a',
  accent_color text not null default '#f97316',
  phone text, email text, address text, whatsapp text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.company_secrets (
  company_id uuid primary key references public.companies(id) on delete cascade,
  join_code text not null unique
);

create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'student',
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null, description text, icon text default 'Plane', image_url text,
  display_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.fleet (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null, category text default 'Aircraft', capacity int, registration text,
  description text, image_url text,
  display_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null, job_title text, phone text, email text, image_url text,
  display_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text, image_url text not null,
  display_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null, image_url text,
  display_order int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null, email text not null, phone text not null,
  service_type text, destination text, start_date date, end_date date,
  passport_number text, notes text,
  status text not null default 'pending' check (status in ('pending','processed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.training_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_key text not null,
  score int not null default 0,
  errors int not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_key)
);

create index if not exists idx_members_user on public.company_members(user_id);
create index if not exists idx_bookings_company on public.bookings(company_id, created_at desc);

-- 3. Helper functions (SECURITY DEFINER avoids RLS recursion) -----------
create or replace function public.is_company_admin(_company uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.company_members
    where company_id = _company and user_id = auth.uid() and role in ('owner','admin'));
$$;

create or replace function public.is_company_team(_company uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.company_members
    where company_id = _company and user_id = auth.uid() and role in ('owner','admin','staff','instructor'));
$$;

create or replace function public.can_see_student(_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.company_members a join public.company_members s on s.company_id = a.company_id
    where a.user_id = auth.uid() and a.role in ('owner','admin','instructor') and s.user_id = _student);
$$;

-- 4. RPCs used by the app -------------------------------------------------
create or replace function public.create_company(_name text, _slug text)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  insert into public.companies (name, slug, created_by) values (_name, lower(_slug), auth.uid()) returning id into cid;
  insert into public.company_secrets (company_id, join_code) values (cid, upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)));
  insert into public.company_members (company_id, user_id, role) values (cid, auth.uid(), 'owner');
  insert into public.services (company_id, title, description, icon, display_order) values
    (cid,'Airline Booking','Flights worldwide at competitive fares.','Plane',1),
    (cid,'Hotel Booking','Comfortable stays for every budget.','Building2',2),
    (cid,'Visa Assistance','Student, work and medical visa support.','FileCheck',3),
    (cid,'Cargo & Shipment','Reliable freight for your business.','Package',4);
  return cid;
end $$;

create or replace function public.join_company(_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select company_id into cid from public.company_secrets where join_code = upper(trim(_code));
  if cid is null then raise exception 'Invalid join code'; end if;
  insert into public.company_members (company_id, user_id, role) values (cid, auth.uid(), 'student')
    on conflict (company_id, user_id) do nothing;
  return cid;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Row Level Security -----------------------------------------------------
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_secrets enable row level security;
alter table public.company_members enable row level security;
alter table public.services enable row level security;
alter table public.fleet enable row level security;
alter table public.staff enable row level security;
alter table public.gallery enable row level security;
alter table public.partners enable row level security;
alter table public.bookings enable row level security;
alter table public.training_progress enable row level security;

create policy "own profile" on public.profiles for select to authenticated using (user_id = auth.uid() or public.can_see_student(user_id));
create policy "update own profile" on public.profiles for update to authenticated using (user_id = auth.uid());

create policy "companies public read" on public.companies for select to anon, authenticated using (true);
create policy "companies admin update" on public.companies for update to authenticated using (public.is_company_admin(id)) with check (public.is_company_admin(id));

create policy "secrets admin read" on public.company_secrets for select to authenticated using (public.is_company_admin(company_id));

create policy "members read" on public.company_members for select to authenticated using (user_id = auth.uid() or public.is_company_team(company_id));
create policy "members admin update" on public.company_members for update to authenticated using (public.is_company_admin(company_id));
create policy "members admin delete" on public.company_members for delete to authenticated using (public.is_company_admin(company_id) and role <> 'owner');

-- Content tables: public can read active rows, company admins manage
do $$ declare t text; begin
  foreach t in array array['services','fleet','staff','gallery','partners'] loop
    execute format('create policy "%1$s public read" on public.%1$I for select to anon, authenticated using (is_active = true or public.is_company_admin(company_id))', t);
    execute format('create policy "%1$s admin write" on public.%1$I for all to authenticated using (public.is_company_admin(company_id)) with check (public.is_company_admin(company_id))', t);
  end loop;
end $$;

create policy "bookings public insert" on public.bookings for insert to anon, authenticated with check (true);
create policy "bookings team read" on public.bookings for select to authenticated using (public.is_company_team(company_id));
create policy "bookings team update" on public.bookings for update to authenticated using (public.is_company_team(company_id));
create policy "bookings admin delete" on public.bookings for delete to authenticated using (public.is_company_admin(company_id));

create policy "progress read" on public.training_progress for select to authenticated using (user_id = auth.uid() or public.can_see_student(user_id));
create policy "progress insert" on public.training_progress for insert to authenticated with check (user_id = auth.uid());
create policy "progress update" on public.training_progress for update to authenticated using (user_id = auth.uid());

-- 6. Storage (logos, fleet photos, staff photos, gallery) -------------------
insert into storage.buckets (id, name, public) values ('company-assets','company-assets', true) on conflict (id) do nothing;

create policy "assets public read" on storage.objects for select to anon, authenticated using (bucket_id = 'company-assets');
create policy "assets admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'company-assets' and public.is_company_admin(((storage.foldername(name))[1])::uuid));
create policy "assets admin update" on storage.objects for update to authenticated
  using (bucket_id = 'company-assets' and public.is_company_admin(((storage.foldername(name))[1])::uuid));
create policy "assets admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'company-assets' and public.is_company_admin(((storage.foldername(name))[1])::uuid));
