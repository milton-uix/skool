// src/lib/queries.ts
// Hooks the screens use. Every tap that changes something is OPTIMISTIC: the screen updates at once,
// and if the database refuses, the change is rolled back and a message appears.
import { useEffect } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from './supabase';
import { api, type AppContext, type UpdateDetail } from './api';
import { useToast } from '@/components/Toast';

export const useAppContext = () => useQuery({ queryKey: ['ctx'], queryFn: api.context, staleTime: 5 * 60_000 });
export const useGate = () => useQuery({ queryKey: ['gate'], queryFn: api.gate, staleTime: 15_000 });
export const useUpdates = (filter = 'all', search = '') =>
  useQuery({ queryKey: ['updates', filter, search], queryFn: () => api.updates(filter, search), staleTime: 15_000, placeholderData: keepPreviousData });
export const useCounts = (search = '') =>
  useQuery({ queryKey: ['counts', search], queryFn: () => api.counts(search), staleTime: 15_000, placeholderData: keepPreviousData });
export const useDetail = (id: string | undefined) =>
  useQuery({ queryKey: ['detail', id], queryFn: () => api.detail(id as string), enabled: !!id, staleTime: 0 });
export const useAlertQuery = (today: string, enabled = true) =>
  useQuery({ queryKey: ['alert', today], queryFn: api.alert, staleTime: 15_000, enabled });

/** After anything changes, refresh the lists, counts and the 15-day limit. */
export const useRefreshLists = () => {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: ['updates'] });
    void qc.invalidateQueries({ queryKey: ['counts'] });
    void qc.invalidateQueries({ queryKey: ['gate'] });
  };
};

// ---------- optimistic patches (the database answer replaces them a moment later) ----------
type Patch = (d: UpdateDetail, me: AppContext['parent'] | undefined) => UpdateDetail;
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const patches = {
  ack: ((d, me) => {
    const n = clone(d);
    n.state.my_acked = true; n.state.can_ack = false; n.state.ack_count = Math.min(2, n.state.ack_count + 1);
    n.acknowledgements = n.acknowledgements.map((a) => (a.parent_id === me?.id ? { ...a, acknowledged: true, acknowledged_at: new Date().toISOString() } : a));
    return n;
  }) as Patch,
};

export const useDetailActions = (id: string) => {
  const qc = useQueryClient();
  const toast = useToast();
  const refresh = useRefreshLists();
  const me = () => qc.getQueryData<AppContext>(['ctx'])?.parent;

  const make = <V,>(fn: (v: V) => Promise<UpdateDetail>, patch?: (d: UpdateDetail, v: V) => UpdateDetail) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useMutation({
      mutationFn: fn,
      onMutate: async (v: V) => {
        await qc.cancelQueries({ queryKey: ['detail', id] });
        const prev = qc.getQueryData<UpdateDetail>(['detail', id]);
        if (prev && patch) qc.setQueryData(['detail', id], patch(prev, v));
        return { prev };
      },
      onError: (_e, _v, ctx) => {
        if (ctx?.prev) qc.setQueryData(['detail', id], ctx.prev);
        toast.error();
      },
      onSuccess: (d) => { qc.setQueryData(['detail', id], d); },
      onSettled: () => { void qc.invalidateQueries({ queryKey: ['detail', id] }); refresh(); },
    });

  const acknowledge = make<void>(() => api.acknowledge(id), (d) => patches.ack(d, me()));
  const respond = make<'interested' | 'not_interested'>((dec) => api.respond(id, dec), (d, dec) => {
    const n = clone(d);
    n.participation.mine = dec;
    n.participation.responses = n.participation.responses.map((r) => (r.parent_id === me()?.id ? { ...r, decision: dec, submitted_at: new Date().toISOString() } : r));
    return n;
  });
  const toggleTask = make<{ taskId: string; checked: boolean }>((v) => api.toggleTask(v.taskId, v.checked), (d, v) => {
    const n = clone(d);
    n.tasks = n.tasks.map((t) => (t.id === v.taskId
      ? { ...t, completed: v.checked, is_mine: v.checked, completed_by_parent_id: v.checked ? me()?.id ?? null : null, completed_by_display_name: v.checked ? me()?.display_name ?? null : null }
      : t));
    return n;
  });
  const pay = make<void>(() => api.pay(id), (d) => {
    const n = clone(d);
    n.payment.paid = true; n.payment.paid_by_parent_id = me()?.id ?? null; n.payment.paid_by_display_name = me()?.display_name ?? null;
    n.state.can_pay = false; n.state.can_respond = false; n.state.can_toggle_tasks = false;
    return n;
  });
  const complete = make<void>(() => api.complete(id), (d) => {
    const n = clone(d);
    n.completion.completed = true; n.completion.completed_by_display_name = me()?.display_name ?? null;
    n.state.completed = true; n.state.can_complete = false; n.state.status_label = 'Completed'; n.state.status_variant = 'completed'; n.state.progress_percent = 100;
    return n;
  });
  return { acknowledge, respond, toggleTask, pay, complete };
};

export const useAcknowledgeAlert = (today: string) => {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (alertId: string) => api.acknowledgeAlert(alertId),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ['alert', today] });
      const prev = qc.getQueryData(['alert', today]);
      qc.setQueryData(['alert', today], (a: unknown) => (a ? { ...(a as object), acknowledged_by_me: true } : a));
      return { prev };
    },
    onError: (_e, _v, ctx) => { qc.setQueryData(['alert', today], ctx?.prev); toast.error(); },
    onSettled: () => { void qc.invalidateQueries({ queryKey: ['alert', today] }); },
  });
};

/** The other parent's actions appear on this screen live. */
export const useRealtimeSync = (enabled: boolean) => {
  const qc = useQueryClient();
  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    const bump = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void qc.invalidateQueries({ queryKey: ['detail'] });
        void qc.invalidateQueries({ queryKey: ['updates'] });
        void qc.invalidateQueries({ queryKey: ['counts'] });
        void qc.invalidateQueries({ queryKey: ['gate'] });
        void qc.invalidateQueries({ queryKey: ['alert'] });
      }, 300);
    };
    const tables = ['update_acknowledgements', 'participation_responses', 'task_completions', 'payment_confirmations', 'update_completions', 'emergency_alert_acknowledgements'];
    let channel = supabase.channel('skool-sync');
    for (const table of tables) channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, bump);
    channel.subscribe();
    return () => { window.clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [enabled, qc]);
};
