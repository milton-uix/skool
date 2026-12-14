-- ============================================================================
-- Migration: 0002_business_logic.sql
-- Description: Date helpers, academic year generator, and update_state function
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Date & Recurrence Helpers
-- ----------------------------------------------------------------------------

-- Western Easter (Anonymous Gregorian algorithm / Meeus/Jones/Butcher)
create or replace function public.western_easter(year int)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  a int := year % 19;
  b int := year / 100;
  c int := year % 100;
  d int := b / 4;
  e int := b % 4;
  f int := (b + 8) / 25;
  g int := (b - f + 1) / 3;
  h int := (19 * a + b - d - g + 15) % 30;
  i int := c / 4;
  k int := c % 4;
  l int := (32 + 2 * e + 2 * i - h - k) % 7;
  m int := (a + 11 * h + 22 * l) / 451;
  month_num int := (h + l - 7 * m + 114) / 31;
  day_num int := ((h + l - 7 * m + 114) % 31) + 1;
begin
  return make_date(year, month_num, day_num);
end;
$$;

-- Nth weekday of month: iso_dow 1=Monday .. 7=Sunday. n = -1 for last.
create or replace function public.nth_weekday(year int, month int, iso_dow int, n int)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  d1 date;
  dow1 int;
  offset_days int;
  d_last date;
  dow_last int;
begin
  if n > 0 then
    d1 := make_date(year, month, 1);
    dow1 := extract(isodow from d1)::int;
    offset_days := (iso_dow - dow1 + 7) % 7;
    return d1 + (offset_days + (n - 1) * 7);
  elsif n = -1 then
    d_last := (make_date(year, month, 1) + interval '1 month - 1 day')::date;
    dow_last := extract(isodow from d_last)::int;
    offset_days := (dow_last - iso_dow + 7) % 7;
    return d_last - offset_days;
  else
    raise exception 'Invalid nth value: % (expected positive or -1)', n;
  end if;
end;
$$;

-- Victoria Day: the Monday on or before May 24
create or replace function public.victoria_day(year int)
returns date
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  d24 date := make_date(year, 5, 24);
  dow int := extract(isodow from d24)::int;
  offset_days int := (dow - 1 + 7) % 7;
begin
  return d24 - offset_days;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Create Next Academic Year helper
-- ----------------------------------------------------------------------------
create or replace function public.create_next_academic_year(
  p_school_id uuid,
  p_label text,
  p_start date,
  p_end date
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_new_id uuid;
begin
  insert into public.academic_years (
    school_id, label, start_date, end_date, is_current, status
  )
  values (
    p_school_id, p_label, p_start, p_end, false, 'draft'
  )
  returning id into v_new_id;

  return v_new_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Composite type for update_state
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'update_state_type') then
    create type public.update_state_type as (
      expired boolean,
      is_past boolean,
      my_acked boolean,
      other_acked boolean,
      all_acked boolean,
      ack_count integer,
      my_decision text,
      other_decision text,
      both_answered boolean,
      agree boolean,
      agreed_yes boolean,
      agreed_no boolean,
      conflict_visible boolean,
      final_conflict boolean,
      waived boolean,
      todo_applicable boolean,
      todo_done boolean,
      pay_applicable boolean,
      paid boolean,
      completed boolean,
      can_ack boolean,
      can_respond boolean,
      can_toggle_tasks boolean,
      can_pay boolean,
      can_complete boolean,
      progress_percent integer,
      status_label text,
      status_variant text,
      stepper_variant text,
      layout text
    );
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 4. public.update_state (Strict implementation of Appendix C1)
-- ----------------------------------------------------------------------------
create or replace function public.update_state(
  p_update_id uuid,
  p_parent_id uuid,
  p_tz text
)
returns public.update_state_type
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_res public.update_state_type;
  v_now_local timestamp;
  v_today date;
  v_u record;
  v_other_parent_id uuid;
  v_deadline_ts timestamp;
  v_alert_day boolean;
  v_ack_count int := 0;
  v_total_steps int;
  v_done_steps int;
begin
  -- Validate timezone
  if not exists (select 1 from pg_timezone_names where name = p_tz) then
    raise exception 'SK006: Invalid timezone %', p_tz;
  end if;

  v_now_local := (now() at time zone p_tz);
  v_today := v_now_local::date;

  -- Load update record
  select * into v_u from public.school_updates where id = p_update_id;
  if not found then
    raise exception 'SK006: Update % not found', p_update_id;
  end if;

  -- Resolve co-parent
  select rel.parent_id into v_other_parent_id
  from public.student_parent_relationships rel
  where rel.student_id = v_u.student_id
    and rel.parent_id <> p_parent_id
    and rel.is_active = true
  limit 1;

  -- Time calculations
  if v_u.deadline_date is not null then
    v_deadline_ts := v_u.deadline_date + coalesce(v_u.deadline_time, time '23:59:59.999');
  else
    v_deadline_ts := null;
  end if;

  -- Active closure alert for today covers this update's date
  select exists (
    select 1 from public.emergency_alerts a
    where a.school_id = v_u.school_id
      and a.status = 'active'
      and a.closes_facility = true
      and (
        (a.recurrence = 'demo_daily' and v_u.event_date = v_today)
        or (a.recurrence <> 'demo_daily' and (
              (a.starts_at is null or v_u.event_date >= (a.starts_at at time zone p_tz)::date)
              and (a.ends_at is null or v_u.event_date <= (a.ends_at at time zone p_tz)::date)
              and (a.expires_at is null or v_now_local <= (a.expires_at at time zone p_tz))
           ))
      )
  ) into v_alert_day;

  -- Completed check
  select exists (
    select 1 from public.update_completions where update_id = p_update_id
  ) into v_res.completed;

  -- Expired rule: NOT completed and (alert_day or passed deadline or passed event_date)
  v_res.expired := (not v_res.completed) and (
    v_alert_day
    or (v_deadline_ts is not null and v_now_local > v_deadline_ts)
    or (v_deadline_ts is null and v_today > v_u.event_date)
  );

  v_res.is_past := (v_u.event_date < v_today);

  -- Acknowledgements
  select exists (
    select 1 from public.update_acknowledgements
    where update_id = p_update_id and parent_id = p_parent_id
  ) into v_res.my_acked;

  if v_other_parent_id is not null then
    select exists (
      select 1 from public.update_acknowledgements
      where update_id = p_update_id and parent_id = v_other_parent_id
    ) into v_res.other_acked;
  else
    v_res.other_acked := false;
  end if;

  v_ack_count := (case when v_res.my_acked then 1 else 0 end) + (case when v_res.other_acked then 1 else 0 end);
  v_res.ack_count := v_ack_count;
  v_res.all_acked := (v_ack_count = 2);

  -- Participation
  select decision into v_res.my_decision
  from public.participation_responses
  where update_id = p_update_id and parent_id = p_parent_id;

  if v_other_parent_id is not null then
    select decision into v_res.other_decision
    from public.participation_responses
    where update_id = p_update_id and parent_id = v_other_parent_id;
  else
    v_res.other_decision := null;
  end if;

  v_res.both_answered := (v_res.my_decision is not null and v_res.other_decision is not null);
  v_res.agree := (v_res.both_answered and v_res.my_decision = v_res.other_decision);
  v_res.agreed_yes := (v_res.agree and v_res.my_decision = 'interested');
  v_res.agreed_no := (v_res.agree and v_res.my_decision = 'not_interested');
  v_res.conflict_visible := (v_u.requires_parent_decision and v_res.both_answered and not v_res.agree and not v_res.expired);
  v_res.final_conflict := (v_u.requires_parent_decision and v_res.expired and not v_res.completed and not v_res.agree);
  v_res.waived := (v_u.requires_parent_decision and v_res.agreed_no);

  -- Tasks & Payment
  v_res.todo_applicable := (
    exists (
      select 1 from public.update_tasks
      where update_id = p_update_id and is_required = true
    )
    and not v_res.waived
  );

  if not v_res.todo_applicable then
    v_res.todo_done := true;
  else
    v_res.todo_done := not exists (
      select 1 from public.update_tasks t
      left join public.task_completions tc on tc.task_id = t.id
      where t.update_id = p_update_id
        and t.is_required = true
        and tc.id is null
    );
  end if;

  v_res.pay_applicable := (v_u.requires_payment and not v_res.waived);

  select exists (
    select 1 from public.payment_confirmations where update_id = p_update_id
  ) into v_res.paid;

  -- Permissions
  v_res.can_ack := (not v_res.my_acked);
  v_res.can_respond := (v_u.requires_parent_decision and v_res.my_acked and not v_res.expired and not v_res.paid and not v_res.completed);
  v_res.can_toggle_tasks := (v_res.todo_applicable and v_res.my_acked and not v_res.expired and not v_res.paid and not v_res.completed);

  v_res.can_pay := (
    v_res.pay_applicable
    and not v_res.paid
    and not v_res.expired
    and not v_res.completed
    and v_res.all_acked
    and (not v_u.requires_parent_decision or v_res.agreed_yes)
    and v_res.todo_done
  );

  v_res.can_complete := (
    not v_res.completed
    and not v_res.expired
    and v_res.all_acked
    and (not v_u.requires_parent_decision or v_res.agree)
    and v_res.todo_done
    and (not v_res.pay_applicable or v_res.paid)
  );

  -- Progress percentage
  if v_res.expired then
    v_total_steps := 2;
    v_done_steps := v_ack_count;
  else
    v_total_steps := 2
      + (case when v_res.todo_applicable then 1 else 0 end)
      + (case when v_u.requires_parent_decision then 1 else 0 end)
      + (case when v_res.pay_applicable then 1 else 0 end)
      + 1; -- +1 for manual complete toggle

    v_done_steps := v_ack_count
      + (case when v_res.todo_applicable and v_res.todo_done then 1 else 0 end)
      + (case when v_u.requires_parent_decision and v_res.agree then 1 else 0 end)
      + (case when v_res.pay_applicable and v_res.paid then 1 else 0 end)
      + (case when v_res.completed then 1 else 0 end);
  end if;

  v_res.progress_percent := round((100.0 * v_done_steps) / v_total_steps)::int;

  -- Status label and variant (first match wins)
  if v_res.completed then
    v_res.status_label := 'Completed';
    v_res.status_variant := 'completed';
  elsif v_res.expired then
    v_res.status_label := 'Missed Deadline';
    v_res.status_variant := 'expired';
  elsif not v_res.all_acked then
    v_res.status_label := 'Pending Acknowledgement';
    v_res.status_variant := case when v_res.progress_percent = 0 then 'not_started' else 'in_progress' end;
  elsif v_res.todo_applicable and not v_res.todo_done then
    v_res.status_label := 'Pending Task';
    v_res.status_variant := 'in_progress';
  elsif v_u.requires_parent_decision and not v_res.agree then
    v_res.status_label := 'Pending Response';
    v_res.status_variant := 'in_progress';
  elsif v_res.pay_applicable and not v_res.paid then
    v_res.status_label := 'Pending Payment';
    v_res.status_variant := 'in_progress';
  else
    v_res.status_label := 'Pending Completion';
    v_res.status_variant := 'in_progress';
  end if;

  -- Layout and Stepper Variant
  v_res.layout := case when v_res.expired and not v_res.completed then 'expired' else 'normal' end;
  v_res.stepper_variant := case
    when v_res.layout = 'expired' then 'expired'
    when v_u.requires_payment then 'payment'
    else 'short'
  end;

  return v_res;
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. Academic Year Generator (Idempotent generator per Stage 2.4)
-- ----------------------------------------------------------------------------
create or replace function public.generate_academic_year_events(
  p_academic_year_id uuid,
  p_student_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ay record;
  v_target_student_id uuid := p_student_id;
  v_t record;
  v_b record;
  v_inserted int := 0;
  v_skipped_existing int := 0;
  v_skipped_unverified int := 0;
  v_event_date date;
  v_seed_key text;
  v_year_start int;
  v_year_end int;
  v_month int;
  v_day int;
  v_weekday int;
  v_nth int;
  v_alg text;
  v_offset int;
  v_new_update_id uuid;
begin
  select * into v_ay from public.academic_years where id = p_academic_year_id;
  if not found then
    raise exception 'SK006: Academic year % not found', p_academic_year_id;
  end if;

  v_year_start := extract(year from v_ay.start_date)::int;
  v_year_end := extract(year from v_ay.end_date)::int;

  -- Resolve default student if none provided
  if v_target_student_id is null then
    select id into v_target_student_id
    from public.students
    where school_id = v_ay.school_id
    order by created_at asc
    limit 1;
  end if;

  if v_target_student_id is null then
    return jsonb_build_object(
      'inserted', 0,
      'skipped_existing', 0,
      'skipped_unverified_board_date', 0,
      'warning', 'No students found for school'
    );
  end if;

  -- Loop through active templates for this school
  for v_t in
    select * from public.event_templates
    where school_id = v_ay.school_id
      and is_active = true
    order by template_code asc
  loop

    if v_t.recurrence_type = 'annual_fixed_date' then
      v_month := (v_t.recurrence_rule->>'month')::int;
      v_day := (v_t.recurrence_rule->>'day')::int;
      v_event_date := make_date(
        case when v_month >= 8 then v_year_start else v_year_end end,
        v_month,
        v_day
      );

      v_seed_key := 'wh-' || v_ay.label || '|' || v_t.template_code || '|' || v_event_date::text;

      if exists (select 1 from public.school_updates where seed_key = v_seed_key) then
        v_skipped_existing := v_skipped_existing + 1;
      else
        insert into public.school_updates (
          seed_key, school_id, student_id, academic_year_id, template_id,
          title, description, category, event_type, event_date,
          start_time, end_time, location, requires_acknowledgement,
          requires_parent_decision, requires_payment, payment_amount_cents,
          source_type, source_reference, is_demo, status
        ) values (
          v_seed_key, v_ay.school_id, v_target_student_id, v_ay.id, v_t.id,
          v_t.title, coalesce(v_t.description, v_t.title), v_t.category, v_t.event_type, v_event_date,
          v_t.default_start_time, v_t.default_end_time, v_t.default_location,
          v_t.requires_acknowledgement, v_t.requires_parent_decision, v_t.requires_payment,
          v_t.default_payment_cents, v_t.source_type, v_t.source_reference, v_t.is_demo, 'active'
        ) returning id into v_new_update_id;

        -- Copy tasks
        insert into public.update_tasks (update_id, title, description, sort_order, is_required)
        select v_new_update_id, tt.title, tt.description, tt.sort_order, tt.is_required
        from public.event_template_tasks tt
        where tt.template_id = v_t.id
        order by tt.sort_order asc;

        v_inserted := v_inserted + 1;
      end if;

    elsif v_t.recurrence_type = 'annual_nth_weekday' then
      v_month := (v_t.recurrence_rule->>'month')::int;
      v_weekday := (v_t.recurrence_rule->>'weekday')::int;
      v_nth := (v_t.recurrence_rule->>'nth')::int;
      v_event_date := public.nth_weekday(
        case when v_month >= 8 then v_year_start else v_year_end end,
        v_month,
        v_weekday,
        v_nth
      );

      v_seed_key := 'wh-' || v_ay.label || '|' || v_t.template_code || '|' || v_event_date::text;

      if exists (select 1 from public.school_updates where seed_key = v_seed_key) then
        v_skipped_existing := v_skipped_existing + 1;
      else
        insert into public.school_updates (
          seed_key, school_id, student_id, academic_year_id, template_id,
          title, description, category, event_type, event_date,
          start_time, end_time, location, requires_acknowledgement,
          requires_parent_decision, requires_payment, payment_amount_cents,
          source_type, source_reference, is_demo, status
        ) values (
          v_seed_key, v_ay.school_id, v_target_student_id, v_ay.id, v_t.id,
          v_t.title, coalesce(v_t.description, v_t.title), v_t.category, v_t.event_type, v_event_date,
          v_t.default_start_time, v_t.default_end_time, v_t.default_location,
          v_t.requires_acknowledgement, v_t.requires_parent_decision, v_t.requires_payment,
          v_t.default_payment_cents, v_t.source_type, v_t.source_reference, v_t.is_demo, 'active'
        ) returning id into v_new_update_id;

        insert into public.update_tasks (update_id, title, description, sort_order, is_required)
        select v_new_update_id, tt.title, tt.description, tt.sort_order, tt.is_required
        from public.event_template_tasks tt
        where tt.template_id = v_t.id
        order by tt.sort_order asc;

        v_inserted := v_inserted + 1;
      end if;

    elsif v_t.recurrence_type = 'annual_calculated_date' then
      v_alg := v_t.recurrence_rule->>'algorithm';
      v_offset := coalesce((v_t.recurrence_rule->>'offset_days')::int, 0);

      if v_alg = 'victoria_day' then
        v_event_date := public.victoria_day(v_year_end) + v_offset;
      elsif v_alg = 'western_easter' then
        v_event_date := public.western_easter(v_year_end) + v_offset;
      else
        v_event_date := null;
      end if;

      if v_event_date is not null then
        v_seed_key := 'wh-' || v_ay.label || '|' || v_t.template_code || '|' || v_event_date::text;

        if exists (select 1 from public.school_updates where seed_key = v_seed_key) then
          v_skipped_existing := v_skipped_existing + 1;
        else
          insert into public.school_updates (
            seed_key, school_id, student_id, academic_year_id, template_id,
            title, description, category, event_type, event_date,
            start_time, end_time, location, requires_acknowledgement,
            requires_parent_decision, requires_payment, payment_amount_cents,
            source_type, source_reference, is_demo, status
          ) values (
            v_seed_key, v_ay.school_id, v_target_student_id, v_ay.id, v_t.id,
            v_t.title, coalesce(v_t.description, v_t.title), v_t.category, v_t.event_type, v_event_date,
            v_t.default_start_time, v_t.default_end_time, v_t.default_location,
            v_t.requires_acknowledgement, v_t.requires_parent_decision, v_t.requires_payment,
            v_t.default_payment_cents, v_t.source_type, v_t.source_reference, v_t.is_demo, 'active'
          ) returning id into v_new_update_id;

          insert into public.update_tasks (update_id, title, description, sort_order, is_required)
          select v_new_update_id, tt.title, tt.description, tt.sort_order, tt.is_required
          from public.event_template_tasks tt
          where tt.template_id = v_t.id
          order by tt.sort_order asc;

          v_inserted := v_inserted + 1;
        end if;
      end if;

    elsif v_t.recurrence_type = 'board_calendar_date' then
      -- Uses ONLY verified board_calendar_entries
      for v_b in
        select * from public.board_calendar_entries
        where academic_year_id = v_ay.id
          and entry_type = (v_t.recurrence_rule->>'entry_type')
          and is_verified = true
        order by entry_date asc
      loop
        v_event_date := v_b.entry_date;
        v_seed_key := 'wh-' || v_ay.label || '|' || v_t.template_code || '|' || v_event_date::text;

        if exists (select 1 from public.school_updates where seed_key = v_seed_key) then
          v_skipped_existing := v_skipped_existing + 1;
        else
          insert into public.school_updates (
            seed_key, school_id, student_id, academic_year_id, template_id,
            title, description, category, event_type, event_date,
            start_time, end_time, location, requires_acknowledgement,
            requires_parent_decision, requires_payment, payment_amount_cents,
            is_facility_closed, closure_reason,
            source_type, source_reference, is_demo, status
          ) values (
            v_seed_key, v_ay.school_id, v_target_student_id, v_ay.id, v_t.id,
            v_b.label, 'School is closed for students. Classes resume on the next school day.',
            v_t.category, v_t.event_type, v_event_date,
            null, null, null,
            v_t.requires_acknowledgement, false, false,
            null, true, v_b.label,
            'board_calendar', v_b.source_url, false, 'active'
          ) returning id into v_new_update_id;

          v_inserted := v_inserted + 1;
        end if;
      end loop;

      if not found then
        v_skipped_unverified := v_skipped_unverified + 1;
      end if;

    end if;
  end loop;

  return jsonb_build_object(
    'inserted', v_inserted,
    'skipped_existing', v_skipped_existing,
    'skipped_unverified_board_date', v_skipped_unverified
  );
end;
$$;
