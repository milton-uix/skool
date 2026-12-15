// src/lib/api.ts
// Everything the app asks the database goes through here (Supabase functions).
// The database decides ALL the rules (who may do what, percentages, labels, the 15-day limit);
// the app only shows the answers and sends the parent's taps.
import { supabase } from './supabase';

export type Category = 'School' | 'In-Class' | 'Occasion';
export type StatusVariant = 'not_started' | 'in_progress' | 'completed' | 'expired';

export const deviceTimeZone = (): string => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
};

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}

const codeOf = (e: { code?: string; message?: string }): string => {
  const m = /SK00\d/.exec(`${e.code ?? ''} ${e.message ?? ''}`);
  return m ? m[0] : e.code ?? 'ERR';
};

const call = async <T>(fn: string, args: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new ApiError(codeOf(error), error.message);
  return data as T;
};

// ---------- shapes returned by the database ----------
export interface UpdateRow {
  id: string;
  title: string;
  category: Category;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  deadline_date: string | null;
  location: string | null;
  requires_payment: boolean;
  payment_amount_cents: number | null;
  is_facility_closed: boolean;
  expired: boolean;
  completed: boolean;
  my_acked: boolean;
  other_acked: boolean;
  status_label: string;
  status_variant: StatusVariant;
  progress_percent: number;
}

export interface EventSummary {
  id: string;
  title: string;
  category: Category;
  date: string;
  time: string | null;
  location: string | null;
  deadline: string | null;
  requiresPayment: boolean;
  facilityClosed: boolean;
  label: string;
  variant: StatusVariant;
  percent: number;
}

export interface DetailState {
  layout: 'normal' | 'expired';
  waived: boolean;
  can_ack: boolean;
  can_pay: boolean;
  expired: boolean;
  my_acked: boolean;
  ack_count: number;
  all_acked: boolean;
  completed: boolean;
  can_respond: boolean;
  other_acked: boolean;
  can_complete: boolean;
  status_label: string;
  final_conflict: boolean;
  status_variant: StatusVariant;
  stepper_variant: 'short' | 'payment' | 'expired';
  can_toggle_tasks: boolean;
  conflict_visible: boolean;
  progress_percent: number;
}
export interface DetailTask {
  id: string; title: string; is_mine: boolean; completed: boolean; sort_order: number;
  completed_at: string | null; completed_by_parent_id: string | null; completed_by_display_name: string | null;
}
export interface DetailAck { role: string; parent_id: string; acknowledged: boolean; display_name: string; acknowledged_at: string | null }
export interface DetailResponse { decision: 'interested' | 'not_interested' | null; parent_id: string; display_name: string; submitted_at: string | null }
export interface UpdateDetail {
  id: string;
  title: string;
  description: string;
  category: Category;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  deadline_date: string | null;
  deadline_time: string | null;
  is_facility_closed: boolean;
  state: DetailState;
  author: { id: string; initials: string; role_title: string; display_name: string } | null;
  tasks: DetailTask[];
  acknowledgements: DetailAck[];
  participation: {
    mine: 'interested' | 'not_interested' | null; other: 'interested' | 'not_interested' | null;
    agree: boolean; waived: boolean; agreed_no: boolean; agreed_yes: boolean; can_respond: boolean;
    both_answered: boolean; final_conflict: boolean; conflict_visible: boolean; responses: DetailResponse[];
  };
  payment: {
    paid: boolean; paid_at: string | null; currency: string; amount_cents: number | null;
    requires_payment: boolean; paid_by_parent_id: string | null; paid_by_display_name: string | null;
  };
  completion: { completed: boolean; completed_at: string | null; completed_by_parent_id: string | null; completed_by_display_name: string | null };
}

export interface AppContext {
  parent: { id: string; role: string; display_name: string };
  co_parent: { id: string; display_name: string };
  school: { name: string };
  academic_year: { id: string; label: string; start_date: string; end_date: string };
  device_today: string;
  first_school_day: string;
}
export interface GateState {
  gate_active: boolean;
  anchor_date: string | null;
  cap_date: string | null;
  oldest_unacked_update_id: string | null;
  oldest_unacked_event_date: string | null;
}
export interface ActiveAlert {
  id: string; title: string; message: string; alert_type: string; alert_label: string;
  closes_facility: boolean; occurrence_date: string; acknowledged_by_me: boolean;
}
export type FilterCounts = Record<'all' | 'completed' | 'includes_payment' | 'pending_acknowledgement' | 'pending_task' | 'not_completed' | 'missed_deadline', number>;

// ---------- display helpers ----------
const fmtClock = (t: string): string => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const formatTimeRange = (start: string | null, end: string | null): string | null => {
  if (!start) return null;
  return end ? `${fmtClock(start)} – ${fmtClock(end)}` : fmtClock(start);
};
export const formatMoney = (cents: number | null | undefined): string =>
  cents === null || cents === undefined ? '' : `$${(cents / 100).toFixed(2)}`;
export const initialsOf = (name: string): string => {
  const parts = name.replace(/[^A-Za-z\s.]/g, '').split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return ((parts[0].replace('.', '')[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

export const toSummary = (r: UpdateRow): EventSummary => ({
  id: r.id,
  title: r.title,
  category: r.category,
  date: r.event_date,
  time: formatTimeRange(r.start_time, r.end_time),
  location: r.location,
  deadline: r.deadline_date,
  requiresPayment: r.requires_payment,
  facilityClosed: r.is_facility_closed,
  label: r.status_label,
  variant: r.status_variant,
  percent: r.progress_percent,
});

// ---------- calls ----------
const tz = () => deviceTimeZone();
export const api = {
  context: () => call<AppContext>('get_app_context', { p_tz: tz() }),
  gate: () => call<GateState>('get_gate_state', { p_tz: tz() }),
  updates: (filter = 'all', search: string | null = null) =>
    call<UpdateRow[]>('get_updates', { p_tz: tz(), p_from: null, p_to: null, p_filter: filter, p_search: search || null }),
  counts: (search: string | null = null) => call<FilterCounts>('get_filter_counts', { p_tz: tz(), p_search: search || null }),
  detail: (id: string) => call<UpdateDetail>('get_update_detail', { p_tz: tz(), p_update_id: id }),
  acknowledge: (id: string) => call<UpdateDetail>('acknowledge_update', { p_tz: tz(), p_update_id: id }),
  respond: (id: string, decision: 'interested' | 'not_interested') =>
    call<UpdateDetail>('set_participation', { p_tz: tz(), p_update_id: id, p_decision: decision }),
  toggleTask: (taskId: string, checked: boolean) =>
    call<UpdateDetail>('set_task_checked', { p_tz: tz(), p_task_id: taskId, p_checked: checked }),
  pay: (id: string) => call<UpdateDetail>('confirm_payment', { p_tz: tz(), p_update_id: id }),
  complete: (id: string) => call<UpdateDetail>('complete_update', { p_tz: tz(), p_update_id: id }),
  alert: () => call<ActiveAlert | null>('get_active_alert', { p_tz: tz() }),
  acknowledgeAlert: (id: string) => call<ActiveAlert>('acknowledge_alert', { p_tz: tz(), p_alert_id: id }),
};
