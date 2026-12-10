-- =====================================================================
-- Run ONCE in Supabase SQL Editor (after schema.sql and tickets.sql).
-- Adds the platform-owner control panel: activate / deactivate companies
-- and see how many users each company has.
-- =====================================================================

-- 1. Active flag on every company ------------------------------------------------
alter table public.companies add column if not exists is_active boolean not null default true;

-- 2. Who the platform owners are (only you can add rows, from this SQL editor) ------
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;   -- no policies = nobody can read/write through the API

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

-- 3. Company admins must NOT be able to re-activate themselves ------------------------
revoke update on public.companies from authenticated;
grant update (name, tagline, about, logo_url, primary_color, secondary_color, accent_color, phone, email, address, whatsapp, ticket_terms)
  on public.companies to authenticated;

-- 4. Suspended companies stop receiving booking requests -------------------------------
drop policy if exists "bookings public insert" on public.bookings;
create policy "bookings public insert" on public.bookings for insert to anon, authenticated
  with check (exists (select 1 from public.companies c where c.id = company_id and c.is_active));

-- 5. Functions used by the /admin page -------------------------------------------------
create or replace function public.admin_list_companies()
returns table (id uuid, slug text, name text, logo_url text, is_active boolean, created_at timestamptz,
               owner_email text, team_count bigint, student_count bigint, bookings_count bigint, tickets_count bigint)
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  for r in select c.* from public.companies c order by c.created_at desc loop
    id := r.id; slug := r.slug; name := r.name; logo_url := r.logo_url; is_active := r.is_active; created_at := r.created_at;
    select p.email into owner_email from public.company_members m join public.profiles p on p.user_id = m.user_id
      where m.company_id = r.id and m.role = 'owner' limit 1;
    select count(*) filter (where m.role <> 'student'), count(*) filter (where m.role = 'student')
      into team_count, student_count from public.company_members m where m.company_id = r.id;
    select count(*) into bookings_count from public.bookings b where b.company_id = r.id;
    tickets_count := 0;
    if to_regclass('public.tickets') is not null then
      execute 'select count(*) from public.tickets t where t.company_id = $1' into tickets_count using r.id;
    end if;
    return next;
  end loop;
end $$;

create or replace function public.admin_company_members(_company uuid)
returns table (user_id uuid, full_name text, email text, role public.member_role, joined_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  return query
    select m.user_id, p.full_name, p.email, m.role, m.created_at
    from public.company_members m left join public.profiles p on p.user_id = m.user_id
    where m.company_id = _company order by m.created_at;
end $$;

create or replace function public.admin_set_company_active(_company uuid, _active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  update public.companies set is_active = _active where id = _company;
end $$;

create or replace function public.admin_total_users()
returns bigint language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'Not allowed'; end if;
  return (select count(*) from public.profiles);
end $$;

revoke all on function public.admin_list_companies(), public.admin_company_members(uuid), public.admin_set_company_active(uuid, boolean), public.admin_total_users() from public, anon;
grant execute on function public.admin_list_companies(), public.admin_company_members(uuid), public.admin_set_company_active(uuid, boolean), public.admin_total_users() to authenticated;

-- 6. MAKE YOURSELF PLATFORM ADMIN: sign up in the app first, then run this
--    (replace the email with the one you registered with):
-- insert into public.platform_admins (user_id) select id from auth.users where email = 'YOUR-EMAIL@example.com';
