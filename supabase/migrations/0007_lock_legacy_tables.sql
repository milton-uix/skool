-- 0007_lock_legacy_tables.sql — the old prototype tables were open to anyone holding the public key. Rows are kept; access is removed.
do $$
declare t text; pol record;
begin
  foreach t in array array['children','event_acknowledgements','event_completions','event_decisions','event_payments','event_tasks','events','parents','school_alert_acknowledgements','school_alerts','test_dummy'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      for pol in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
        execute format('drop policy %I on public.%I', pol.policyname, t);
      end loop;
      execute format('revoke all on table public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;
update public.parents set password = 'removed' where to_regclass('public.parents') is not null;
