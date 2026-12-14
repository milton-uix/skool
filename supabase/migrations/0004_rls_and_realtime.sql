-- ============================================================================
-- Migration: 0004_rls_and_realtime.sql
-- Description: Row Level Security, permissions, and Realtime publication
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Enable RLS on every table
-- ----------------------------------------------------------------------------
alter table public.schools enable row level security;
alter table public.academic_years enable row level security;
alter table public.students enable row level security;
alter table public.parent_profiles enable row level security;
alter table public.student_parent_relationships enable row level security;
alter table public.staff_members enable row level security;
alter table public.event_templates enable row level security;
alter table public.event_template_tasks enable row level security;
alter table public.board_calendar_entries enable row level security;
alter table public.school_updates enable row level security;
alter table public.update_tasks enable row level security;
alter table public.update_acknowledgements enable row level security;
alter table public.participation_responses enable row level security;
alter table public.task_completions enable row level security;
alter table public.payment_confirmations enable row level security;
alter table public.update_completions enable row level security;
alter table public.emergency_alerts enable row level security;
alter table public.emergency_alert_acknowledgements enable row level security;
alter table public.login_credentials enable row level security;
alter table public.login_attempts enable row level security;

-- ----------------------------------------------------------------------------
-- 2. Revoke Direct Writes from anon & authenticated on state tables
-- ----------------------------------------------------------------------------
revoke insert, update, delete on public.update_acknowledgements from anon, authenticated;
revoke insert, update, delete on public.participation_responses from anon, authenticated;
revoke insert, update, delete on public.task_completions from anon, authenticated;
revoke insert, update, delete on public.payment_confirmations from anon, authenticated;
revoke insert, update, delete on public.update_completions from anon, authenticated;
revoke insert, update, delete on public.emergency_alert_acknowledgements from anon, authenticated;

-- Also revoke all table access from anon
revoke all on public.schools from anon;
revoke all on public.academic_years from anon;
revoke all on public.students from anon;
revoke all on public.parent_profiles from anon;
revoke all on public.student_parent_relationships from anon;
revoke all on public.staff_members from anon;
revoke all on public.event_templates from anon;
revoke all on public.event_template_tasks from anon;
revoke all on public.board_calendar_entries from anon;
revoke all on public.school_updates from anon;
revoke all on public.update_tasks from anon;
revoke all on public.update_acknowledgements from anon;
revoke all on public.participation_responses from anon;
revoke all on public.task_completions from anon;
revoke all on public.payment_confirmations from anon;
revoke all on public.update_completions from anon;
revoke all on public.emergency_alerts from anon;
revoke all on public.emergency_alert_acknowledgements from anon;
revoke all on public.login_credentials from anon;
revoke all on public.login_attempts from anon;

-- Server-only tables have NO client access
revoke all on public.students from authenticated;
revoke all on public.event_templates from authenticated;
revoke all on public.event_template_tasks from authenticated;
revoke all on public.board_calendar_entries from authenticated;
revoke all on public.login_credentials from authenticated;
revoke all on public.login_attempts from authenticated;

-- ----------------------------------------------------------------------------
-- 3. Row Level Security Policies (SELECT only for authenticated clients)
-- ----------------------------------------------------------------------------

-- schools
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'schools' and policyname = 'schools_select_linked_parents') then
    create policy "schools_select_linked_parents"
      on public.schools for select to authenticated
      using (
        id in (
          select s.school_id from public.students s
          join public.student_parent_relationships rel on rel.student_id = s.id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- academic_years
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'academic_years' and policyname = 'academic_years_select_linked_parents') then
    create policy "academic_years_select_linked_parents"
      on public.academic_years for select to authenticated
      using (
        school_id in (
          select s.school_id from public.students s
          join public.student_parent_relationships rel on rel.student_id = s.id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- staff_members
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'staff_members' and policyname = 'staff_members_select_linked_parents') then
    create policy "staff_members_select_linked_parents"
      on public.staff_members for select to authenticated
      using (
        school_id in (
          select s.school_id from public.students s
          join public.student_parent_relationships rel on rel.student_id = s.id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- parent_profiles (self and co-parent)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'parent_profiles' and policyname = 'parent_profiles_select_linked') then
    create policy "parent_profiles_select_linked"
      on public.parent_profiles for select to authenticated
      using (
        id = public.get_current_parent_id()
        or id in (
          select rel2.parent_id
          from public.student_parent_relationships rel1
          join public.student_parent_relationships rel2 on rel2.student_id = rel1.student_id
          where rel1.parent_id = public.get_current_parent_id()
            and rel1.is_active = true
            and rel2.is_active = true
        )
      );
  end if;
end $$;

-- student_parent_relationships
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'student_parent_relationships' and policyname = 'student_parent_relationships_select_linked') then
    create policy "student_parent_relationships_select_linked"
      on public.student_parent_relationships for select to authenticated
      using (
        student_id in (
          select rel.student_id from public.student_parent_relationships rel
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- school_updates
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'school_updates' and policyname = 'school_updates_select_linked') then
    create policy "school_updates_select_linked"
      on public.school_updates for select to authenticated
      using (
        student_id in (
          select rel.student_id from public.student_parent_relationships rel
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- update_tasks
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'update_tasks' and policyname = 'update_tasks_select_linked') then
    create policy "update_tasks_select_linked"
      on public.update_tasks for select to authenticated
      using (
        update_id in (
          select u.id from public.school_updates u
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- update_acknowledgements (both parents' rows visible to linked parents)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'update_acknowledgements' and policyname = 'update_acknowledgements_select_linked') then
    create policy "update_acknowledgements_select_linked"
      on public.update_acknowledgements for select to authenticated
      using (
        update_id in (
          select u.id from public.school_updates u
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- participation_responses (both parents' rows visible to linked parents)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'participation_responses' and policyname = 'participation_responses_select_linked') then
    create policy "participation_responses_select_linked"
      on public.participation_responses for select to authenticated
      using (
        update_id in (
          select u.id from public.school_updates u
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- task_completions (both parents' rows visible to linked parents)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'task_completions' and policyname = 'task_completions_select_linked') then
    create policy "task_completions_select_linked"
      on public.task_completions for select to authenticated
      using (
        task_id in (
          select t.id from public.update_tasks t
          join public.school_updates u on u.id = t.update_id
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- payment_confirmations (visible to linked parents)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'payment_confirmations' and policyname = 'payment_confirmations_select_linked') then
    create policy "payment_confirmations_select_linked"
      on public.payment_confirmations for select to authenticated
      using (
        update_id in (
          select u.id from public.school_updates u
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- update_completions (visible to linked parents)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'update_completions' and policyname = 'update_completions_select_linked') then
    create policy "update_completions_select_linked"
      on public.update_completions for select to authenticated
      using (
        update_id in (
          select u.id from public.school_updates u
          join public.student_parent_relationships rel on rel.student_id = u.student_id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- emergency_alerts
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'emergency_alerts' and policyname = 'emergency_alerts_select_school') then
    create policy "emergency_alerts_select_school"
      on public.emergency_alerts for select to authenticated
      using (
        school_id in (
          select s.school_id from public.students s
          join public.student_parent_relationships rel on rel.student_id = s.id
          where rel.parent_id = public.get_current_parent_id() and rel.is_active = true
        )
      );
  end if;
end $$;

-- emergency_alert_acknowledgements (own rows only per 2.5)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'emergency_alert_acknowledgements' and policyname = 'emergency_alert_acknowledgements_select_own') then
    create policy "emergency_alert_acknowledgements_select_own"
      on public.emergency_alert_acknowledgements for select to authenticated
      using (
        parent_id = public.get_current_parent_id()
      );
  end if;
end $$;

-- Safe view omitting auth_user_id
create or replace view public.parent_profiles_public as
  select id, display_name, first_name, last_name, role, created_at, updated_at
  from public.parent_profiles;

-- ----------------------------------------------------------------------------
-- 4. Permissions on RPC Functions
-- ----------------------------------------------------------------------------
revoke all on function public.get_app_context(text) from public, anon;
grant execute on function public.get_app_context(text) to authenticated;

revoke all on function public.get_gate_state(text) from public, anon;
grant execute on function public.get_gate_state(text) to authenticated;

revoke all on function public.get_updates(text, date, date, text, text) from public, anon;
grant execute on function public.get_updates(text, date, date, text, text) to authenticated;

revoke all on function public.get_filter_counts(text, text) from public, anon;
grant execute on function public.get_filter_counts(text, text) to authenticated;

revoke all on function public.get_calendar_markers(text, date, date) from public, anon;
grant execute on function public.get_calendar_markers(text, date, date) to authenticated;

revoke all on function public.get_update_detail(text, uuid) from public, anon;
grant execute on function public.get_update_detail(text, uuid) to authenticated;

revoke all on function public.acknowledge_update(text, uuid) from public, anon;
grant execute on function public.acknowledge_update(text, uuid) to authenticated;

revoke all on function public.set_participation(text, uuid, text) from public, anon;
grant execute on function public.set_participation(text, uuid, text) to authenticated;

revoke all on function public.set_task_checked(text, uuid, boolean) from public, anon;
grant execute on function public.set_task_checked(text, uuid, boolean) to authenticated;

revoke all on function public.confirm_payment(text, uuid) from public, anon;
grant execute on function public.confirm_payment(text, uuid) to authenticated;

revoke all on function public.complete_update(text, uuid) from public, anon;
grant execute on function public.complete_update(text, uuid) to authenticated;

revoke all on function public.get_active_alert(text) from public, anon;
grant execute on function public.get_active_alert(text) to authenticated;

revoke all on function public.acknowledge_alert(text, uuid) from public, anon;
grant execute on function public.acknowledge_alert(text, uuid) to authenticated;

-- Helper and calculation functions
revoke all on function public.get_current_parent_id() from public, anon;
grant execute on function public.get_current_parent_id() to authenticated;

revoke all on function public.update_state(uuid, uuid, text) from public, anon;
grant execute on function public.update_state(uuid, uuid, text) to authenticated;

revoke all on function public.western_easter(int) from public, anon;
grant execute on function public.western_easter(int) to authenticated;

revoke all on function public.nth_weekday(int, int, int, int) from public, anon;
grant execute on function public.nth_weekday(int, int, int, int) to authenticated;

revoke all on function public.victoria_day(int) from public, anon;
grant execute on function public.victoria_day(int) to authenticated;

revoke all on function public.create_next_academic_year(uuid, text, date, date) from public, anon;
grant execute on function public.create_next_academic_year(uuid, text, date, date) to authenticated;

revoke all on function public.generate_academic_year_events(uuid, uuid) from public, anon;
grant execute on function public.generate_academic_year_events(uuid, uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. Realtime Publication
-- ----------------------------------------------------------------------------
-- Set replica identity full on task_completions (Stage 2.6)
alter table public.task_completions replica identity full;

-- Add the 6 tables to supabase_realtime publication
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'update_acknowledgements'
  ) then
    alter publication supabase_realtime add table public.update_acknowledgements;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'participation_responses'
  ) then
    alter publication supabase_realtime add table public.participation_responses;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'task_completions'
  ) then
    alter publication supabase_realtime add table public.task_completions;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'payment_confirmations'
  ) then
    alter publication supabase_realtime add table public.payment_confirmations;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'update_completions'
  ) then
    alter publication supabase_realtime add table public.update_completions;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'emergency_alert_acknowledgements'
  ) then
    alter publication supabase_realtime add table public.emergency_alert_acknowledgements;
  end if;
end $$;
