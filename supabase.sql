
-- TERRA GLOBAL DATABASE
-- Initial database structure for Supabase

create extension if not exists pgcrypto;

-- 1. COMPANIES
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  country text,
  email text,
  phone text,
  created_at timestamptz default now()
);

-- 2. COMPANY MEMBERS
create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text,
  role text not null check (role in ('admin','supervisor','guard')),
  created_at timestamptz default now(),
  unique(company_id, user_id)
);

-- 3. SECURITY SITES
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_name text not null,
  site_address text,
  created_at timestamptz default now()
);

-- 4. GUARD PROFILES
create table if not exists public.guards (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  full_name text not null,
  phone text,
  employee_id text,
  status text default 'active',
  created_at timestamptz default now()
);

-- 5. ATTENDANCE
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  guard_id uuid references public.guards(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  check_in timestamptz,
  check_out timestamptz,
  shift_name text,
  created_at timestamptz default now()
);

-- 6. PATROL CHECKPOINTS
create table if not exists public.patrol_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  guard_id uuid references public.guards(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  checkpoint_number integer not null,
  scanned_at timestamptz default now(),
  latitude double precision,
  longitude double precision,
  notes text
);

-- 7. DAILY DUTY REPORTS
create table if not exists public.duty_reports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  guard_id uuid references public.guards(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  report_text text not null,
  report_date date default current_date,
  created_at timestamptz default now()
);

-- 8. INCIDENT REPORTS
create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  guard_id uuid references public.guards(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  incident_type text,
  description text not null,
  incident_time timestamptz default now(),
  status text default 'open'
);

-- 9. VISITORS
create table if not exists public.visitors (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_id uuid references public.sites(id) on delete set null,
  visitor_name text not null,
  id_reference text,
  company_or_address text,
  person_to_visit text,
  purpose text,
  entry_time timestamptz default now(),
  exit_time timestamptz
);

-- 10. VEHICLES
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_id uuid references public.sites(id) on delete set null,
  vehicle_number text not null,
  vehicle_type text,
  driver_name text,
  entry_time timestamptz default now(),
  exit_time timestamptz
);

-- COMPANY ACCESS CHECK
create or replace function public.is_company_member(check_company uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_members
    where company_id = check_company
      and user_id = (select auth.uid())
  );
$$;

-- ADMIN / SUPERVISOR CHECK
create or replace function public.can_manage_company(check_company uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_members
    where company_id = check_company
      and user_id = (select auth.uid())
      and role in ('admin','supervisor')
  );
$$;

-- ENABLE ROW LEVEL SECURITY
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.sites enable row level security;
alter table public.guards enable row level security;
alter table public.attendance enable row level security;
alter table public.patrol_events enable row level security;
alter table public.duty_reports enable row level security;
alter table public.incidents enable row level security;
alter table public.visitors enable row level security;
alter table public.vehicles enable row level security;

-- COMPANY POLICIES
create policy "Members view their companies"
on public.companies for select
using (public.is_company_member(id));

create policy "Members view company members"
on public.company_members for select
using (public.is_company_member(company_id));

create policy "Admins manage company members"
on public.company_members for all
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

-- SITE POLICIES
create policy "Company members view sites"
on public.sites for select
using (public.is_company_member(company_id));

create policy "Managers manage sites"
on public.sites for all
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

-- GUARD POLICIES
create policy "Company members view guards"
on public.guards for select
using (public.is_company_member(company_id));

create policy "Managers manage guards"
on public.guards for all
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

-- ATTENDANCE POLICIES
create policy "Company members view attendance"
on public.attendance for select
using (public.is_company_member(company_id));

create policy "Company members add attendance"
on public.attendance for insert
with check (public.is_company_member(company_id));

-- PATROL POLICIES
create policy "Company members view patrols"
on public.patrol_events for select
using (public.is_company_member(company_id));

create policy "Company members add patrols"
on public.patrol_events for insert
with check (public.is_company_member(company_id));

-- REPORT POLICIES
create policy "Company members view reports"
on public.duty_reports for select
using (public.is_company_member(company_id));

create policy "Company members add reports"
on public.duty_reports for insert
with check (public.is_company_member(company_id));

-- INCIDENT POLICIES
create policy "Company members view incidents"
on public.incidents for select
using (public.is_company_member(company_id));

create policy "Company members add incidents"
on public.incidents for insert
with check (public.is_company_member(company_id));

-- VISITOR POLICIES
create policy "Company members view visitors"
on public.visitors for select
using (public.is_company_member(company_id));

create policy "Company members manage visitors"
on public.visitors for all
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));

-- VEHICLE POLICIES
create policy "Company members view vehicles"
on public.vehicles for select
using (public.is_company_member(company_id));

create policy "Company members manage vehicles"
on public.vehicles for all
using (public.can_manage_company(company_id))
with check (public.can_manage_company(company_id));
  
