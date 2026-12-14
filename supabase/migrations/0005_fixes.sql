-- 0005_fixes.sql
-- 1. "infinite recursion" in the row-level-security policy of student_parent_relationships
-- 2. alert date without a leading zero ("Dec 4, 2026")
-- 3. set_participation referenced an undefined variable, so answering Yes/No always failed
create or replace function public.my_parent_id()
returns uuid language sql stable security definer set search_path = public, pg_temp as $$
  select id from public.parent_profiles where auth_user_id = auth.uid() limit 1
$$;
create or replace function public.my_student_ids()
returns setof uuid language sql stable security definer set search_path = public, pg_temp as $$
  select r.student_id from public.student_parent_relationships r
  where r.parent_id = (select id from public.parent_profiles where auth_user_id = auth.uid() limit 1) and r.is_active
$$;
revoke all on function public.my_parent_id() from public, anon;
revoke all on function public.my_student_ids() from public, anon;
grant execute on function public.my_parent_id() to authenticated;
grant execute on function public.my_student_ids() to authenticated;
drop policy if exists "student_parent_relationships_select_linked" on public.student_parent_relationships;
create policy "student_parent_relationships_select_linked" on public.student_parent_relationships for select to authenticated
  using (student_id in (select public.my_student_ids()));
do $$ declare d text; begin
  select pg_get_functiondef('public.get_active_alert(text)'::regprocedure) into d;
  if position('Mon DD, YYYY' in d) > 0 then execute replace(d, 'Mon DD, YYYY', 'Mon FMDD, YYYY'); end if;
end $$;
do $$ declare d text; begin
  select pg_get_functiondef('public.set_participation(text,uuid,text)'::regprocedure) into d;
  if position('v_decision' in d) > 0 then execute replace(d, 'v_decision', 'p_decision'); end if;
end $$;
