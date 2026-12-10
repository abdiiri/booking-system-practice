-- =====================================================================
-- Run this ONCE in Supabase SQL Editor (after schema.sql). Adds tickets.
-- =====================================================================
alter table public.companies add column if not exists ticket_terms text
  default 'Ticket is non-transferable. Carry a valid passport or ID. Check-in closes 60 minutes before departure. Fare rules apply to changes and refunds.';

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  passenger_name text not null,
  pax_type text not null default 'ADT' check (pax_type in ('ADT','CNN','INF')),
  pnr text,
  ticket_no text not null,
  segments jsonb not null default '[]',
  fare numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  currency text not null default 'USD',
  notes text,
  status text not null default 'issued' check (status in ('issued','void')),
  issued_by uuid references auth.users(id) on delete set null,
  issued_at timestamptz not null default now(),
  unique (company_id, ticket_no)
);
create index if not exists idx_tickets_company on public.tickets(company_id, issued_at desc);

alter table public.tickets enable row level security;
create policy "tickets team read" on public.tickets for select to authenticated using (public.is_company_team(company_id));
create policy "tickets team insert" on public.tickets for insert to authenticated with check (public.is_company_team(company_id) and issued_by = auth.uid());
create policy "tickets team update" on public.tickets for update to authenticated using (public.is_company_team(company_id));
create policy "tickets admin delete" on public.tickets for delete to authenticated using (public.is_company_admin(company_id));
