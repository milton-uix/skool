-- ============================================================================
-- Migration: 0001_core_schema.sql
-- Description: Core tables, foreign keys, indexes, and immutability triggers
-- ============================================================================

-- Ensure required extensions
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- Revoke execute on legacy helper rls_auto_enable if it exists to address linter finding
do $$
begin
  if exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated;';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Standard updated_at trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Immutability trigger function (rejects UPDATE and DELETE)
-- ----------------------------------------------------------------------------
create or replace function public.reject_update_or_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'SK003: Row is immutable and cannot be updated or deleted' using errcode = '23505';
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. schools
-- ----------------------------------------------------------------------------
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  city text,
  province text,
  postal_code text,
  country text,
  timezone text not null default 'America/Toronto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_schools_updated_at') then
    create trigger trg_schools_updated_at
      before update on public.schools
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 2. academic_years
-- ----------------------------------------------------------------------------
create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete restrict,
  label text not null,
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_academic_years_school_label unique (school_id, label)
);

create index if not exists idx_academic_years_school_id on public.academic_years(school_id);
create unique index if not exists idx_academic_years_single_current on public.academic_years(school_id) where (is_current = true);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_academic_years_updated_at') then
    create trigger trg_academic_years_updated_at
      before update on public.academic_years
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 3. students
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete restrict,
  student_identifier text not null,
  first_name text,
  last_name text,
  grade integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_students_school_identifier unique (school_id, student_identifier)
);

create index if not exists idx_students_school_id on public.students(school_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_students_updated_at') then
    create trigger trg_students_updated_at
      before update on public.students
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 4. parent_profiles
-- ----------------------------------------------------------------------------
create table if not exists public.parent_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  display_name text not null,
  first_name text not null,
  last_name text,
  role text not null check (role in ('Mom', 'Dad', 'Guardian')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_parent_profiles_auth_user_id on public.parent_profiles(auth_user_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_parent_profiles_updated_at') then
    create trigger trg_parent_profiles_updated_at
      before update on public.parent_profiles
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 5. student_parent_relationships
-- ----------------------------------------------------------------------------
create table if not exists public.student_parent_relationships (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  relationship text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint uq_student_parent_rel unique (student_id, parent_id)
);

create index if not exists idx_student_parent_rel_student on public.student_parent_relationships(student_id);
create index if not exists idx_student_parent_rel_parent on public.student_parent_relationships(parent_id);

-- ----------------------------------------------------------------------------
-- 6. staff_members
-- ----------------------------------------------------------------------------
create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete restrict,
  display_name text not null,
  role_title text not null,
  initials text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_staff_members_school_id on public.staff_members(school_id);

-- ----------------------------------------------------------------------------
-- 7. event_templates
-- ----------------------------------------------------------------------------
create table if not exists public.event_templates (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete restrict,
  template_code text not null,
  title text not null,
  description text,
  category text not null check (category in ('School', 'In-Class', 'Occasion')),
  event_type text not null check (event_type in (
    'school_calendar', 'school_announcement', 'classroom_activity', 'field_trip',
    'deadline', 'celebration', 'fundraiser', 'informational', 'emergency'
  )),
  default_location text,
  default_start_time time,
  default_end_time time,
  default_duration text,
  recurrence_type text not null check (recurrence_type in (
    'annual_fixed_date', 'annual_nth_weekday', 'annual_calculated_date',
    'academic_year_relative', 'board_calendar_date', 'one_time', 'manually_scheduled'
  )),
  recurrence_rule jsonb,
  date_rule jsonb,
  deadline_rule jsonb,
  requires_acknowledgement boolean not null default true,
  requires_parent_decision boolean not null default false,
  requires_payment boolean not null default false,
  default_payment_cents integer check (default_payment_cents is null or default_payment_cents > 0),
  default_author_role text,
  default_tasks jsonb,
  default_status text not null default 'active',
  is_active boolean not null default true,
  is_demo boolean not null default false,
  source_type text not null check (source_type in ('board_calendar', 'observance', 'demo_school', 'demo_classroom', 'manual')),
  source_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_event_templates_code unique (school_id, template_code)
);

create index if not exists idx_event_templates_school_id on public.event_templates(school_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_event_templates_updated_at') then
    create trigger trg_event_templates_updated_at
      before update on public.event_templates
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 8. event_template_tasks
-- ----------------------------------------------------------------------------
create table if not exists public.event_template_tasks (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.event_templates(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null,
  is_required boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_event_template_tasks_template_id on public.event_template_tasks(template_id);

-- ----------------------------------------------------------------------------
-- 9. board_calendar_entries
-- ----------------------------------------------------------------------------
create table if not exists public.board_calendar_entries (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  entry_date date not null,
  end_date date,
  entry_type text not null check (entry_type in (
    'pd_day', 'statutory_holiday', 'winter_break', 'march_break', 'first_day', 'last_day', 'other'
  )),
  label text not null,
  source_url text not null,
  is_verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint uq_board_calendar_entry unique (academic_year_id, entry_date, entry_type)
);

create index if not exists idx_board_calendar_entries_year on public.board_calendar_entries(academic_year_id);

-- ----------------------------------------------------------------------------
-- 10. school_updates
-- ----------------------------------------------------------------------------
create table if not exists public.school_updates (
  id uuid primary key default gen_random_uuid(),
  seed_key text not null unique,
  school_id uuid not null references public.schools(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete restrict,
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  template_id uuid references public.event_templates(id) on delete set null,
  author_id uuid references public.staff_members(id) on delete set null,
  title text not null,
  description text not null,
  category text not null check (category in ('School', 'In-Class', 'Occasion')),
  event_type text not null,
  event_date date not null,
  start_time time,
  end_time time,
  deadline_date date,
  deadline_time time,
  location text,
  requires_acknowledgement boolean not null default true,
  requires_parent_decision boolean not null default false,
  requires_payment boolean not null default false,
  payment_amount_cents integer check (payment_amount_cents is null or payment_amount_cents > 0),
  payment_currency text not null default 'CAD',
  is_facility_closed boolean not null default false,
  closure_reason text,
  source_type text not null check (source_type in ('board_calendar', 'observance', 'demo_school', 'demo_classroom', 'manual')),
  source_reference text,
  is_demo boolean not null default false,
  status text not null default 'active' check (status = 'active'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_school_updates_time check (end_time is null or (start_time is not null and end_time > start_time)),
  constraint chk_school_updates_deadline check (deadline_date is null or deadline_date <= event_date),
  constraint chk_school_updates_payment check (not requires_payment or (payment_amount_cents is not null and payment_amount_cents > 0))
);

create index if not exists idx_school_updates_student_date on public.school_updates(student_id, event_date);
create index if not exists idx_school_updates_year_date on public.school_updates(academic_year_id, event_date);
create index if not exists idx_school_updates_category on public.school_updates(category);
create index if not exists idx_school_updates_school_id on public.school_updates(school_id);
create index if not exists idx_school_updates_template_id on public.school_updates(template_id);
create index if not exists idx_school_updates_author_id on public.school_updates(author_id);
create index if not exists idx_school_updates_title_trgm on public.school_updates using gin (title gin_trgm_ops);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_school_updates_updated_at') then
    create trigger trg_school_updates_updated_at
      before update on public.school_updates
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 11. update_tasks
-- ----------------------------------------------------------------------------
create table if not exists public.update_tasks (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.school_updates(id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null,
  is_required boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_update_tasks_update_id on public.update_tasks(update_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_update_tasks_updated_at') then
    create trigger trg_update_tasks_updated_at
      before update on public.update_tasks
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 12. update_acknowledgements (Immutable)
-- ----------------------------------------------------------------------------
create table if not exists public.update_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.school_updates(id) on delete restrict,
  parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  acknowledged_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint uq_update_acknowledgements unique (update_id, parent_id)
);

create index if not exists idx_update_acknowledgements_update on public.update_acknowledgements(update_id);
create index if not exists idx_update_acknowledgements_parent on public.update_acknowledgements(parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_update_acknowledgements_immutable') then
    create trigger trg_update_acknowledgements_immutable
      before update or delete on public.update_acknowledgements
      for each row execute function public.reject_update_or_delete();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 13. participation_responses
-- ----------------------------------------------------------------------------
create table if not exists public.participation_responses (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.school_updates(id) on delete restrict,
  parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  decision text not null check (decision in ('interested', 'not_interested')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_participation_responses unique (update_id, parent_id)
);

create index if not exists idx_participation_responses_update on public.participation_responses(update_id);
create index if not exists idx_participation_responses_parent on public.participation_responses(parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_participation_responses_updated_at') then
    create trigger trg_participation_responses_updated_at
      before update on public.participation_responses
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 14. task_completions
-- ----------------------------------------------------------------------------
create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null unique references public.update_tasks(id) on delete restrict,
  completed_by_parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_task_completions_task on public.task_completions(task_id);
create index if not exists idx_task_completions_parent on public.task_completions(completed_by_parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_task_completions_updated_at') then
    create trigger trg_task_completions_updated_at
      before update on public.task_completions
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 15. payment_confirmations (Immutable)
-- ----------------------------------------------------------------------------
create table if not exists public.payment_confirmations (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null unique references public.school_updates(id) on delete restrict,
  confirmed_by_parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  confirmed_at timestamptz not null default now(),
  amount_cents integer not null check (amount_cents > 0),
  status text not null default 'confirmed' check (status = 'confirmed'),
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_confirmations_update on public.payment_confirmations(update_id);
create index if not exists idx_payment_confirmations_parent on public.payment_confirmations(confirmed_by_parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_payment_confirmations_immutable') then
    create trigger trg_payment_confirmations_immutable
      before update or delete on public.payment_confirmations
      for each row execute function public.reject_update_or_delete();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 16. update_completions (Immutable)
-- ----------------------------------------------------------------------------
create table if not exists public.update_completions (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null unique references public.school_updates(id) on delete restrict,
  completed_by_parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_update_completions_update on public.update_completions(update_id);
create index if not exists idx_update_completions_parent on public.update_completions(completed_by_parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_update_completions_immutable') then
    create trigger trg_update_completions_immutable
      before update or delete on public.update_completions
      for each row execute function public.reject_update_or_delete();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 17. emergency_alerts
-- ----------------------------------------------------------------------------
create table if not exists public.emergency_alerts (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete restrict,
  title text not null default 'SCHOOL CLOSED',
  alert_label text not null,
  message text not null,
  alert_type text not null check (alert_type in ('snow', 'weather', 'power_outage', 'facility', 'emergency')),
  closes_facility boolean not null default true,
  recurrence text not null default 'none' check (recurrence in ('none', 'demo_daily')),
  source_type text not null default 'demo' check (source_type in ('demo', 'school', 'public_alert')),
  source_name text,
  source_reference text,
  starts_at timestamptz,
  ends_at timestamptz,
  expires_at timestamptz,
  status text not null default 'active' check (status in ('active', 'ended')),
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergency_alerts_school on public.emergency_alerts(school_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_emergency_alerts_updated_at') then
    create trigger trg_emergency_alerts_updated_at
      before update on public.emergency_alerts
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 18. emergency_alert_acknowledgements (Immutable)
-- ----------------------------------------------------------------------------
create table if not exists public.emergency_alert_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.emergency_alerts(id) on delete restrict,
  parent_id uuid not null references public.parent_profiles(id) on delete restrict,
  occurrence_date date not null,
  acknowledged_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint uq_alert_ack unique (alert_id, parent_id, occurrence_date)
);

create index if not exists idx_alert_ack_alert on public.emergency_alert_acknowledgements(alert_id);
create index if not exists idx_alert_ack_parent on public.emergency_alert_acknowledgements(parent_id);

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_alert_ack_immutable') then
    create trigger trg_alert_ack_immutable
      before update or delete on public.emergency_alert_acknowledgements
      for each row execute function public.reject_update_or_delete();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 19. login_credentials (Server only)
-- ----------------------------------------------------------------------------
create table if not exists public.login_credentials (
  id uuid primary key default gen_random_uuid(),
  student_identifier text not null,
  parent_id uuid not null references public.parent_profiles(id) on delete cascade,
  password_hash text not null,
  created_at timestamptz not null default now(),
  constraint uq_login_credentials unique (student_identifier, parent_id)
);

create index if not exists idx_login_credentials_parent on public.login_credentials(parent_id);
create index if not exists idx_login_credentials_identifier on public.login_credentials(student_identifier);

-- ----------------------------------------------------------------------------
-- 20. login_attempts (Server only)
-- ----------------------------------------------------------------------------
create table if not exists public.login_attempts (
  id uuid primary key default gen_random_uuid(),
  student_identifier text not null,
  attempted_at timestamptz not null default now(),
  succeeded boolean not null
);

create index if not exists idx_login_attempts_lookup on public.login_attempts(student_identifier, attempted_at desc);
