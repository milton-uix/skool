-- 0006_secure_login.sql — used ONLY by the parent-login Edge Function (service role).
create or replace function public.attempt_login(p_student_id text, p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_fail int; v_row record;
begin
  select count(*) into v_fail from public.login_attempts
   where student_identifier = p_student_id and not succeeded and attempted_at > now() - interval '15 minutes';
  if v_fail >= 10 then
    perform extensions.crypt(coalesce(p_password,''), extensions.gen_salt('bf'));
    insert into public.login_attempts (student_identifier, succeeded) values (p_student_id, false);
    return jsonb_build_object('ok', false, 'locked', true);
  end if;
  select pp.id as parent_id, pp.display_name, u.email into v_row
    from public.login_credentials lc
    join public.parent_profiles pp on pp.id = lc.parent_id
    join auth.users u on u.id = pp.auth_user_id
   where lc.student_identifier = p_student_id and lc.password_hash = extensions.crypt(coalesce(p_password,''), lc.password_hash)
   limit 1;
  if not found then
    perform extensions.crypt(coalesce(p_password,''), extensions.gen_salt('bf'));
    insert into public.login_attempts (student_identifier, succeeded) values (p_student_id, false);
    return jsonb_build_object('ok', false);
  end if;
  insert into public.login_attempts (student_identifier, succeeded) values (p_student_id, true);
  return jsonb_build_object('ok', true, 'email', v_row.email, 'display_name', v_row.display_name);
end $$;
revoke all on function public.attempt_login(text, text) from public, anon, authenticated;
grant execute on function public.attempt_login(text, text) to service_role;
