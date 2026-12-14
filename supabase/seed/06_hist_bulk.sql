-- bulk past updates: Blessing acknowledged all; Vime all except Nov 18-20
insert into public.update_acknowledgements (update_id,parent_id,acknowledged_at)
select u.id,p.id,public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,0) from public.school_updates u cross join public.parent_profiles p
where u.event_date <= date '2026-12-11' and u.seed_key not in (select k from public._seed_fx) and (p.display_name='Blessing' or u.event_date not between date '2026-11-18' and date '2026-11-20') on conflict (update_id,parent_id) do nothing;
insert into public.participation_responses (update_id,parent_id,decision,submitted_at,updated_at)
select u.id,p.id,case when p.display_name='Blessing' then (case when abs(hashtext(u.seed_key||''))%100 between 60 and 69 then 'not_interested' else 'interested' end) else (case when abs(hashtext(u.seed_key||''))%100<60 then 'interested' else 'not_interested' end) end,public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,1),public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,1)
from public.school_updates u cross join public.parent_profiles p
where u.event_date <= date '2026-12-11' and u.seed_key not in (select k from public._seed_fx) and u.requires_parent_decision and (p.display_name='Blessing' or (abs(hashtext(u.seed_key||''))%100<85 and u.event_date not between date '2026-11-18' and date '2026-11-20')) on conflict (update_id,parent_id) do nothing;
insert into public.task_completions (task_id,completed_by_parent_id,completed_at,updated_at)
select t.id,p.id,public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,3),public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,3)
from public.update_tasks t join public.school_updates u on u.id=t.update_id
join public.parent_profiles p on p.display_name=case when t.sort_order=1 and (select count(*) from public.update_tasks z where z.update_id=u.id)>1 and not (abs(hashtext(u.seed_key||'t'))%100<75) then 'Blessing' when (abs(hashtext(u.seed_key))+t.sort_order)%2=0 then 'Blessing' else 'Vime' end
where u.event_date <= date '2026-12-11' and u.seed_key not in (select k from public._seed_fx) and not (u.requires_parent_decision and abs(hashtext(u.seed_key||''))%100 between 60 and 69)
  and (( abs(hashtext(u.seed_key||'t'))%100<75 and (not u.requires_parent_decision or abs(hashtext(u.seed_key||''))%100<60) and u.event_date not between date '2026-11-18' and date '2026-11-20')
       or (t.sort_order=1 and (select count(*) from public.update_tasks z where z.update_id=u.id)>1))
on conflict (task_id) do nothing;
insert into public.payment_confirmations (update_id,confirmed_by_parent_id,amount_cents,confirmed_at)
select u.id,p.id,u.payment_amount_cents,public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,4) from public.school_updates u
join public.parent_profiles p on p.display_name=case when abs(hashtext(u.seed_key||'p'))%100%2=0 then 'Blessing' else 'Vime' end
where u.event_date <= date '2026-12-11' and u.seed_key not in (select k from public._seed_fx) and u.requires_payment and abs(hashtext(u.seed_key||'p'))%100<85 and u.event_date not between date '2026-11-18' and date '2026-11-20'
 and (not u.requires_parent_decision or abs(hashtext(u.seed_key||''))%100<60)
 and not exists (select 1 from public.update_tasks t where t.update_id=u.id and not exists (select 1 from public.task_completions c where c.task_id=t.id))
on conflict (update_id) do nothing;
insert into public.update_completions (update_id,completed_by_parent_id,completed_at)
select u.id,p.id,public._seed_ts(u.event_date,case p.display_name when 'Blessing' then 'B' else 'V' end,5) from public.school_updates u
join public.parent_profiles p on p.display_name=case when abs(hashtext(u.seed_key||'c'))%100%2=0 then 'Blessing' else 'Vime' end
where u.event_date <= date '2026-12-11' and u.seed_key not in (select k from public._seed_fx) and abs(hashtext(u.seed_key||'c'))%100<80
 and (select count(*) from public.update_acknowledgements a where a.update_id=u.id)=2
 and (not u.requires_parent_decision or (select count(distinct decision) from public.participation_responses r where r.update_id=u.id)=1 and (select count(*) from public.participation_responses r where r.update_id=u.id)=2)
 and (u.requires_parent_decision and not exists (select 1 from public.participation_responses r where r.update_id=u.id and r.decision='interested') or not exists (select 1 from public.update_tasks t where t.update_id=u.id and not exists (select 1 from public.task_completions c where c.task_id=t.id)))
 and (not u.requires_payment or exists (select 1 from public.payment_confirmations y where y.update_id=u.id) or (u.requires_parent_decision and not exists (select 1 from public.participation_responses r where r.update_id=u.id and r.decision='interested')))
on conflict (update_id) do nothing;
drop table if exists public._seed_fx; drop function if exists public._seed_ts(date,text,int); drop table if exists public._seed_desc;