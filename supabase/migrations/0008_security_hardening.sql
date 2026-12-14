-- 0008_security_hardening.sql
alter view public.parent_profiles_public set (security_invoker = true);
revoke execute on function public.update_state(uuid, uuid, text) from public, anon, authenticated;
revoke execute on function public.create_next_academic_year(uuid, text, date, date) from public, anon, authenticated;
revoke execute on function public.generate_academic_year_events(uuid, uuid) from public, anon, authenticated;
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('acknowledge_alert','acknowledge_update','complete_update','confirm_payment','get_active_alert','get_app_context','get_calendar_markers','get_filter_counts','get_gate_state','get_update_detail','get_updates','set_participation','set_task_checked','get_current_parent_id','my_parent_id','my_student_ids')
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;
alter function public.set_updated_at() set search_path = public, pg_temp;
alter function public.reject_update_or_delete() set search_path = public, pg_temp;
alter extension pg_trgm set schema extensions;
