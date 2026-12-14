-- ============================================================================
-- Migration: 0003_rpc_functions.sql
-- Description: Client RPC functions (Security Definer with exact signatures)
-- ============================================================================

-- Helper: Get current parent ID (from session or auth.uid())
create or replace function public.get_current_parent_id()
returns uuid
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_test_id text;
  v_parent_id uuid;
begin
  -- Optional test override for automated SQL test suites
  v_test_id := nullif(current_setting('app.test_parent_id', true), '');
  if v_test_id is not null then
    return v_test_id::uuid;
  end if;

  select id into v_parent_id
  from public.parent_profiles
  where auth_user_id = auth.uid();

  return v_parent_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. get_app_context(p_tz text)
-- ----------------------------------------------------------------------------
create or replace function public.get_app_context(p_tz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_parent record;
  v_co_parent record;
  v_rel record;
  v_student record;
  v_school record;
  v_ay record;
  v_today date;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_parent from public.parent_profiles where id = v_parent_id;
  if not found then
    raise exception 'SK001: Parent profile not found';
  end if;

  select * into v_rel
  from public.student_parent_relationships
  where parent_id = v_parent_id and is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship for parent';
  end if;

  select * into v_student from public.students where id = v_rel.student_id;
  select * into v_school from public.schools where id = v_student.school_id;

  select * into v_ay
  from public.academic_years
  where school_id = v_school.id and is_current = true
  limit 1;

  -- Co-parent lookup
  select p.id, p.display_name into v_co_parent
  from public.student_parent_relationships rel
  join public.parent_profiles p on p.id = rel.parent_id
  where rel.student_id = v_student.id
    and rel.parent_id <> v_parent_id
    and rel.is_active = true
  limit 1;

  v_today := ((now() at time zone p_tz))::date;

  return jsonb_build_object(
    'parent', jsonb_build_object(
      'id', v_parent.id,
      'display_name', v_parent.display_name,
      'role', v_parent.role
    ),
    'co_parent', case when v_co_parent.id is not null then
      jsonb_build_object(
        'id', v_co_parent.id,
        'display_name', v_co_parent.display_name
      )
      else null end,
    'student', jsonb_build_object(
      'grade', v_student.grade
    ),
    'school', jsonb_build_object(
      'name', v_school.name,
      'address', v_school.address,
      'city', v_school.city,
      'province', v_school.province,
      'postal_code', v_school.postal_code
    ),
    'academic_year', case when v_ay.id is not null then
      jsonb_build_object(
        'id', v_ay.id,
        'label', v_ay.label,
        'start_date', v_ay.start_date,
        'end_date', v_ay.end_date
      ) else null end,
    'device_today', v_today,
    'first_school_day', '2026-09-08'
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. get_gate_state(p_tz text) - Strict OD-12 implementation
-- ----------------------------------------------------------------------------
create or replace function public.get_gate_state(p_tz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_today date;
  v_gate_active boolean;
  v_anchor date;
  v_cap date;
  v_oldest_id uuid := null;
  v_oldest_date date := null;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select student_id into v_student_id
  from public.student_parent_relationships
  where parent_id = v_parent_id and is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship';
  end if;

  v_today := ((now() at time zone p_tz))::date;

  -- Gate is active if there exists at least one PAST update this parent has NOT acknowledged
  select exists (
    select 1 from public.school_updates u
    where u.student_id = v_student_id
      and u.event_date < v_today
      and not exists (
        select 1 from public.update_acknowledgements ack
        where ack.update_id = u.id and ack.parent_id = v_parent_id
      )
  ) into v_gate_active;

  -- Anchor = event date of the most recent update this parent has acknowledged; fallback 2026-09-08
  select coalesce(
    (
      select max(u.event_date)
      from public.school_updates u
      join public.update_acknowledgements ack on ack.update_id = u.id
      where u.student_id = v_student_id and ack.parent_id = v_parent_id
    ),
    date '2026-09-08'
  ) into v_anchor;

  v_cap := v_anchor + interval '15 days';

  if v_gate_active then
    -- Oldest past unacknowledged update
    select u.id, u.event_date into v_oldest_id, v_oldest_date
    from public.school_updates u
    where u.student_id = v_student_id
      and u.event_date < v_today
      and not exists (
        select 1 from public.update_acknowledgements ack
        where ack.update_id = u.id and ack.parent_id = v_parent_id
      )
    order by u.event_date asc, u.start_time asc nulls first, u.title asc
    limit 1;
  end if;

  return jsonb_build_object(
    'gate_active', v_gate_active,
    'anchor_date', v_anchor,
    'cap_date', v_cap,
    'oldest_unacked_update_id', v_oldest_id,
    'oldest_unacked_event_date', v_oldest_date
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. get_updates(...)
-- ----------------------------------------------------------------------------
create or replace function public.get_updates(
  p_tz text,
  p_from date default null,
  p_to date default null,
  p_filter text default 'all',
  p_search text default null
)
returns table (
  id uuid,
  seed_key text,
  school_id uuid,
  student_id uuid,
  academic_year_id uuid,
  template_id uuid,
  author_id uuid,
  title text,
  description text,
  category text,
  event_type text,
  event_date date,
  start_time time,
  end_time time,
  deadline_date date,
  deadline_time time,
  location text,
  requires_acknowledgement boolean,
  requires_parent_decision boolean,
  requires_payment boolean,
  payment_amount_cents integer,
  payment_currency text,
  is_facility_closed boolean,
  closure_reason text,
  expired boolean,
  completed boolean,
  my_acked boolean,
  other_acked boolean,
  status_label text,
  status_variant text,
  progress_percent integer,
  has_deadline boolean,
  facility_closed boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_gate jsonb;
  v_gate_active boolean;
  v_cap_date date;
  v_search text;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select rel.student_id into v_student_id
  from public.student_parent_relationships rel
  where rel.parent_id = v_parent_id and rel.is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship';
  end if;

  v_gate := public.get_gate_state(p_tz);
  v_gate_active := (v_gate->>'gate_active')::boolean;
  v_cap_date := (v_gate->>'cap_date')::date;
  v_search := nullif(trim(p_search), '');

  return query
  select
    u.id,
    u.seed_key,
    u.school_id,
    u.student_id,
    u.academic_year_id,
    u.template_id,
    u.author_id,
    u.title,
    u.description,
    u.category,
    u.event_type,
    u.event_date,
    u.start_time,
    u.end_time,
    u.deadline_date,
    u.deadline_time,
    u.location,
    u.requires_acknowledgement,
    u.requires_parent_decision,
    u.requires_payment,
    u.payment_amount_cents,
    u.payment_currency,
    u.is_facility_closed,
    u.closure_reason,
    st.expired,
    st.completed,
    st.my_acked,
    st.other_acked,
    st.status_label,
    st.status_variant,
    st.progress_percent,
    (u.deadline_date is not null) as has_deadline,
    u.is_facility_closed as facility_closed
  from public.school_updates u
  cross join lateral public.update_state(u.id, v_parent_id, p_tz) st
  where u.student_id = v_student_id
    and (not v_gate_active or u.event_date <= v_cap_date)
    and (p_from is null or u.event_date >= p_from)
    and (p_to is null or u.event_date <= p_to)
    and (v_search is null or u.title ilike ('%' || v_search || '%'))
    and (
      p_filter = 'all'
      or (p_filter = 'completed' and st.completed)
      or (p_filter = 'includes_payment' and u.requires_payment)
      or (p_filter = 'pending_acknowledgement' and not st.all_acked)
      or (p_filter = 'pending_task' and st.todo_applicable and not st.todo_done and not st.expired and not st.completed)
      or (p_filter = 'not_completed' and not st.completed)
      or (p_filter = 'missed_deadline' and st.expired and not st.completed)
    )
  order by u.event_date asc, u.start_time asc nulls first, u.title asc;
end;
$$;

-- ----------------------------------------------------------------------------
-- 4. get_filter_counts(p_tz text, p_search text default null)
-- ----------------------------------------------------------------------------
create or replace function public.get_filter_counts(
  p_tz text,
  p_search text default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_gate jsonb;
  v_gate_active boolean;
  v_cap_date date;
  v_search text;
  v_res jsonb;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select rel.student_id into v_student_id
  from public.student_parent_relationships rel
  where rel.parent_id = v_parent_id and rel.is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship';
  end if;

  v_gate := public.get_gate_state(p_tz);
  v_gate_active := (v_gate->>'gate_active')::boolean;
  v_cap_date := (v_gate->>'cap_date')::date;
  v_search := nullif(trim(p_search), '');

  select jsonb_build_object(
    'all', count(*),
    'completed', count(*) filter (where st.completed),
    'includes_payment', count(*) filter (where u.requires_payment),
    'pending_acknowledgement', count(*) filter (where not st.all_acked),
    'pending_task', count(*) filter (where st.todo_applicable and not st.todo_done and not st.expired and not st.completed),
    'not_completed', count(*) filter (where not st.completed),
    'missed_deadline', count(*) filter (where st.expired and not st.completed)
  ) into v_res
  from public.school_updates u
  cross join lateral public.update_state(u.id, v_parent_id, p_tz) st
  where u.student_id = v_student_id
    and (not v_gate_active or u.event_date <= v_cap_date)
    and (v_search is null or u.title ilike ('%' || v_search || '%'));

  return v_res;
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. get_calendar_markers(p_tz text, p_from date, p_to date)
-- ----------------------------------------------------------------------------
create or replace function public.get_calendar_markers(
  p_tz text,
  p_from date,
  p_to date
)
returns table (
  event_date date,
  categories text[]
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_gate jsonb;
  v_gate_active boolean;
  v_cap_date date;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select rel.student_id into v_student_id
  from public.student_parent_relationships rel
  where rel.parent_id = v_parent_id and rel.is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship';
  end if;

  v_gate := public.get_gate_state(p_tz);
  v_gate_active := (v_gate->>'gate_active')::boolean;
  v_cap_date := (v_gate->>'cap_date')::date;

  return query
  select
    u.event_date,
    array_agg(distinct u.category order by u.category) as categories
  from public.school_updates u
  where u.student_id = v_student_id
    and (not v_gate_active or u.event_date <= v_cap_date)
    and (u.event_date between p_from and p_to)
  group by u.event_date
  order by u.event_date asc;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. get_update_detail(p_tz text, p_update_id uuid)
-- ----------------------------------------------------------------------------
create or replace function public.get_update_detail(
  p_tz text,
  p_update_id uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_u record;
  v_st public.update_state_type;
  v_gate jsonb;
  v_gate_active boolean;
  v_cap_date date;
  v_author jsonb;
  v_acks jsonb;
  v_tasks jsonb;
  v_participation jsonb;
  v_payment jsonb;
  v_completion jsonb;
  v_pay record;
  v_comp record;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  -- Verify relationship to student
  if not exists (
    select 1 from public.student_parent_relationships
    where student_id = v_u.student_id and parent_id = v_parent_id and is_active = true
  ) then
    raise exception 'SK001: Unauthorized access to update';
  end if;

  -- Verify gate access
  v_gate := public.get_gate_state(p_tz);
  v_gate_active := (v_gate->>'gate_active')::boolean;
  v_cap_date := (v_gate->>'cap_date')::date;
  if v_gate_active and v_u.event_date > v_cap_date then
    raise exception 'SK005: Update is hidden by access gate';
  end if;

  v_st := public.update_state(p_update_id, v_parent_id, p_tz);

  -- Author info
  if v_u.author_id is not null then
    select jsonb_build_object(
      'id', sm.id,
      'display_name', sm.display_name,
      'role_title', sm.role_title,
      'initials', sm.initials
    ) into v_author
    from public.staff_members sm
    where sm.id = v_u.author_id;
  else
    v_author := null;
  end if;

  -- Acknowledgements array
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'parent_id', p.id,
      'display_name', p.display_name,
      'role', p.role,
      'acknowledged', ack.id is not null,
      'acknowledged_at', ack.acknowledged_at
    ) order by (case when p.id = v_parent_id then 0 else 1 end)
  ), '[]'::jsonb) into v_acks
  from public.student_parent_relationships rel
  join public.parent_profiles p on p.id = rel.parent_id
  left join public.update_acknowledgements ack
    on ack.update_id = p_update_id and ack.parent_id = p.id
  where rel.student_id = v_u.student_id and rel.is_active = true;

  -- Participation section
  v_participation := jsonb_build_object(
    'mine', v_st.my_decision,
    'other', v_st.other_decision,
    'both_answered', v_st.both_answered,
    'agree', v_st.agree,
    'agreed_yes', v_st.agreed_yes,
    'agreed_no', v_st.agreed_no,
    'conflict_visible', v_st.conflict_visible,
    'final_conflict', v_st.final_conflict,
    'waived', v_st.waived,
    'can_respond', v_st.can_respond,
    'responses', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'parent_id', p.id,
          'display_name', p.display_name,
          'decision', pr.decision,
          'submitted_at', pr.submitted_at
        ) order by (case when p.id = v_parent_id then 0 else 1 end)
      ), '[]'::jsonb)
      from public.student_parent_relationships rel
      join public.parent_profiles p on p.id = rel.parent_id
      left join public.participation_responses pr
        on pr.update_id = p_update_id and pr.parent_id = p.id
      where rel.student_id = v_u.student_id and rel.is_active = true
    )
  );

  -- Tasks array
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', t.id,
      'title', t.title,
      'description', t.description,
      'is_required', t.is_required,
      'sort_order', t.sort_order,
      'completed', tc.id is not null,
      'completed_by_parent_id', tc.completed_by_parent_id,
      'completed_by_display_name', p.display_name,
      'completed_at', tc.completed_at,
      'is_mine', tc.completed_by_parent_id = v_parent_id
    ) order by t.sort_order asc
  ), '[]'::jsonb) into v_tasks
  from public.update_tasks t
  left join public.task_completions tc on tc.task_id = t.id
  left join public.parent_profiles p on p.id = tc.completed_by_parent_id
  where t.update_id = p_update_id;

  -- Payment info
  select pc.*, p.display_name as confirmed_by_name
  into v_pay
  from public.payment_confirmations pc
  join public.parent_profiles p on p.id = pc.confirmed_by_parent_id
  where pc.update_id = p_update_id;

  v_payment := jsonb_build_object(
    'requires_payment', v_u.requires_payment,
    'amount_cents', v_u.payment_amount_cents,
    'currency', v_u.payment_currency,
    'paid', v_st.paid,
    'paid_by_parent_id', v_pay.confirmed_by_parent_id,
    'paid_by_display_name', v_pay.confirmed_by_name,
    'paid_at', v_pay.confirmed_at
  );

  -- Completion info
  select uc.*, p.display_name as completed_by_name
  into v_comp
  from public.update_completions uc
  join public.parent_profiles p on p.id = uc.completed_by_parent_id
  where uc.update_id = p_update_id;

  v_completion := jsonb_build_object(
    'completed', v_st.completed,
    'completed_by_parent_id', v_comp.completed_by_parent_id,
    'completed_by_display_name', v_comp.completed_by_name,
    'completed_at', v_comp.completed_at
  );

  return jsonb_build_object(
    'id', v_u.id,
    'seed_key', v_u.seed_key,
    'title', v_u.title,
    'description', v_u.description,
    'category', v_u.category,
    'event_type', v_u.event_type,
    'event_date', v_u.event_date,
    'start_time', v_u.start_time,
    'end_time', v_u.end_time,
    'deadline_date', v_u.deadline_date,
    'deadline_time', v_u.deadline_time,
    'location', v_u.location,
    'is_facility_closed', v_u.is_facility_closed,
    'closure_reason', v_u.closure_reason,
    'author', v_author,
    'state', jsonb_build_object(
      'expired', v_st.expired,
      'completed', v_st.completed,
      'my_acked', v_st.my_acked,
      'other_acked', v_st.other_acked,
      'all_acked', v_st.all_acked,
      'ack_count', v_st.ack_count,
      'progress_percent', v_st.progress_percent,
      'status_label', v_st.status_label,
      'status_variant', v_st.status_variant,
      'stepper_variant', v_st.stepper_variant,
      'layout', v_st.layout,
      'can_ack', v_st.can_ack,
      'can_respond', v_st.can_respond,
      'can_toggle_tasks', v_st.can_toggle_tasks,
      'can_pay', v_st.can_pay,
      'can_complete', v_st.can_complete,
      'conflict_visible', v_st.conflict_visible,
      'final_conflict', v_st.final_conflict,
      'waived', v_st.waived
    ),
    'acknowledgements', v_acks,
    'participation', v_participation,
    'tasks', v_tasks,
    'payment', v_payment,
    'completion', v_completion
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. acknowledge_update(p_tz text, p_update_id uuid)
-- ----------------------------------------------------------------------------
create or replace function public.acknowledge_update(
  p_tz text,
  p_update_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_u record;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  if not exists (
    select 1 from public.student_parent_relationships
    where student_id = v_u.student_id and parent_id = v_parent_id and is_active = true
  ) then
    raise exception 'SK001: Unauthorized access to update';
  end if;

  -- Idempotent insert: late acknowledgement allowed even after expiry (OD-05)
  insert into public.update_acknowledgements (update_id, parent_id)
  values (p_update_id, v_parent_id)
  on conflict (update_id, parent_id) do nothing;

  return public.get_update_detail(p_tz, p_update_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 8. set_participation(p_tz text, p_update_id uuid, p_decision text)
-- ----------------------------------------------------------------------------
create or replace function public.set_participation(
  p_tz text,
  p_update_id uuid,
  p_decision text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_u record;
  v_st public.update_state_type;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_decision not in ('interested', 'not_interested') then
    raise exception 'SK006: Invalid decision %', p_decision;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  if not exists (
    select 1 from public.student_parent_relationships
    where student_id = v_u.student_id and parent_id = v_parent_id and is_active = true
  ) then
    raise exception 'SK001: Unauthorized access to update';
  end if;

  v_st := public.update_state(p_update_id, v_parent_id, p_tz);

  if not v_st.my_acked then
    raise exception 'SK004: Must acknowledge before participating';
  end if;

  if v_st.expired then
    raise exception 'SK002: Update is expired';
  end if;

  if v_st.paid or v_st.completed then
    raise exception 'SK003: Participation is locked after payment or completion';
  end if;

  if not v_u.requires_parent_decision then
    raise exception 'SK006: Update does not require a participation response';
  end if;

  insert into public.participation_responses (update_id, parent_id, decision)
  values (p_update_id, v_parent_id, p_decision)
  on conflict (update_id, parent_id)
  do update set decision = excluded.decision, updated_at = now();

  return public.get_update_detail(p_tz, p_update_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 9. set_task_checked(p_tz text, p_task_id uuid, p_checked boolean)
-- ----------------------------------------------------------------------------
create or replace function public.set_task_checked(
  p_tz text,
  p_task_id uuid,
  p_checked boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_task record;
  v_st public.update_state_type;
  v_tc record;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_task from public.update_tasks where id = p_task_id;
  if not found then
    raise exception 'SK006: Task % not found', p_task_id;
  end if;

  v_st := public.update_state(v_task.update_id, v_parent_id, p_tz);

  if not v_st.my_acked then
    raise exception 'SK004: Must acknowledge before toggling tasks';
  end if;

  if v_st.expired then
    raise exception 'SK002: Update is expired';
  end if;

  if v_st.paid or v_st.completed then
    raise exception 'SK003: Tasks are locked after payment or completion';
  end if;

  if p_checked then
    select * into v_tc from public.task_completions where task_id = p_task_id;
    if found then
      raise exception 'SK006: Task already checked';
    end if;

    insert into public.task_completions (task_id, completed_by_parent_id)
    values (p_task_id, v_parent_id);
  else
    select * into v_tc from public.task_completions where task_id = p_task_id;
    if found then
      if v_tc.completed_by_parent_id <> v_parent_id then
        raise exception 'SK001: Cannot untick task completed by another parent';
      end if;

      delete from public.task_completions where task_id = p_task_id;
    end if;
  end if;

  return public.get_update_detail(p_tz, v_task.update_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 10. confirm_payment(p_tz text, p_update_id uuid)
-- ----------------------------------------------------------------------------
create or replace function public.confirm_payment(
  p_tz text,
  p_update_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_u record;
  v_st public.update_state_type;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  v_st := public.update_state(p_update_id, v_parent_id, p_tz);

  if v_st.paid then
    raise exception 'SK003: Payment already confirmed';
  end if;

  if v_st.expired then
    raise exception 'SK002: Update is expired';
  end if;

  if v_st.completed then
    raise exception 'SK003: Update already completed';
  end if;

  if not v_st.can_pay then
    if not v_st.all_acked then
      raise exception 'SK004: Both parents must acknowledge before payment';
    elsif v_u.requires_parent_decision and not v_st.agreed_yes then
      raise exception 'SK006: Both parents must agree Yes before payment';
    elsif not v_st.todo_done then
      raise exception 'SK006: All required tasks must be completed before payment';
    else
      raise exception 'SK006: Payment conditions not satisfied';
    end if;
  end if;

  insert into public.payment_confirmations (update_id, confirmed_by_parent_id, amount_cents)
  values (p_update_id, v_parent_id, v_u.payment_amount_cents);

  return public.get_update_detail(p_tz, p_update_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 11. complete_update(p_tz text, p_update_id uuid)
-- ----------------------------------------------------------------------------
create or replace function public.complete_update(
  p_tz text,
  p_update_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_u record;
  v_st public.update_state_type;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  v_st := public.update_state(p_update_id, v_parent_id, p_tz);

  if v_st.completed then
    raise exception 'SK003: Update already completed';
  end if;

  if v_st.expired then
    raise exception 'SK002: Update is expired';
  end if;

  if not v_st.can_complete then
    if not v_st.all_acked then
      raise exception 'SK004: Both parents must acknowledge before completion';
    elsif v_u.requires_parent_decision and not v_st.agree then
      raise exception 'SK006: Participation decisions must agree before completion';
    elsif not v_st.todo_done then
      raise exception 'SK006: All required tasks must be completed before completion';
    elsif v_st.pay_applicable and not v_st.paid then
      raise exception 'SK006: Payment must be confirmed before completion';
    else
      raise exception 'SK006: Completion conditions not satisfied';
    end if;
  end if;

  insert into public.update_completions (update_id, completed_by_parent_id)
  values (p_update_id, v_parent_id);

  return public.get_update_detail(p_tz, p_update_id);
end;
$$;

-- ----------------------------------------------------------------------------
-- 12. get_active_alert(p_tz text)
-- ----------------------------------------------------------------------------
create or replace function public.get_active_alert(p_tz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_student_id uuid;
  v_school_id uuid;
  v_now_local timestamp;
  v_today date;
  v_alert record;
  v_formatted_date text;
  v_msg text;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select rel.student_id into v_student_id
  from public.student_parent_relationships rel
  where rel.parent_id = v_parent_id and rel.is_active = true
  limit 1;

  if not found then
    raise exception 'SK001: No active student relationship';
  end if;

  select school_id into v_school_id from public.students where id = v_student_id;

  v_now_local := (now() at time zone p_tz);
  v_today := v_now_local::date;

  select a.*,
    exists (
      select 1 from public.emergency_alert_acknowledgements ack
      where ack.alert_id = a.id and ack.parent_id = v_parent_id and ack.occurrence_date = v_today
    ) as acked_by_me
  into v_alert
  from public.emergency_alerts a
  where a.school_id = v_school_id
    and a.status = 'active'
    and (
      (a.recurrence = 'demo_daily')
      or (a.recurrence <> 'demo_daily' and (
            (a.starts_at is null or v_today >= (a.starts_at at time zone p_tz)::date)
            and (a.ends_at is null or v_today <= (a.ends_at at time zone p_tz)::date)
            and (a.expires_at is null or v_now_local <= (a.expires_at at time zone p_tz))
         ))
    )
  order by a.created_at desc
  limit 1;

  if not found then
    return null;
  end if;

  -- Formatted date string for {date} token: e.g. "Nov 24, 2026"
  v_formatted_date := to_char(v_today, 'Mon DD, YYYY');
  v_msg := replace(v_alert.message, '{date}', v_formatted_date);

  return jsonb_build_object(
    'id', v_alert.id,
    'title', v_alert.title,
    'alert_label', v_alert.alert_label,
    'message', v_msg,
    'alert_type', v_alert.alert_type,
    'closes_facility', v_alert.closes_facility,
    'occurrence_date', v_today,
    'acknowledged_by_me', v_alert.acked_by_me
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 13. acknowledge_alert(p_tz text, p_alert_id uuid)
-- ----------------------------------------------------------------------------
create or replace function public.acknowledge_alert(
  p_tz text,
  p_alert_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_parent_id uuid := public.get_current_parent_id();
  v_now_local timestamp;
  v_today date;
  v_alert record;
begin
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  if v_parent_id is null then
    raise exception 'SK001: Caller not authenticated';
  end if;

  select * into v_alert from public.emergency_alerts where id = p_alert_id;
  if not found then
    raise exception 'SK006: Alert % not found', p_alert_id;
  end if;

  v_now_local := (now() at time zone p_tz);
  v_today := v_now_local::date;

  insert into public.emergency_alert_acknowledgements (alert_id, parent_id, occurrence_date)
  values (p_alert_id, v_parent_id, v_today)
  on conflict (alert_id, parent_id, occurrence_date) do nothing;

  return public.get_active_alert(p_tz);
end;
$$;
