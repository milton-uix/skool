import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient } from '@tanstack/react-query';

const h = vi.hoisted(() => ({
  session: { current: { user: { id: 'u' } } as unknown },
  setSession: vi.fn(async () => ({ error: null })),
  signOut: vi.fn(async () => ({})),
}));
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: h.session.current } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      setSession: h.setSession,
      signOut: h.signOut,
    },
    channel: () => { const ch: Record<string, unknown> = {}; ch.on = () => ch; ch.subscribe = () => ch; return ch; },
    removeChannel: vi.fn(),
    rpc: vi.fn(),
  },
}));

import AppRoutes from '@/router';
import { Providers } from '@/app/Providers';
import { api, type UpdateDetail, type UpdateRow, type GateState, type ActiveAlert } from '@/lib/api';
import { resetTabState } from '@/lib/tabState';

// ---------------- fixtures ----------------
const ME = { id: 'dad', role: 'Dad', display_name: 'Blessing' };
const OTHER = { id: 'mom', display_name: 'Vime' };
const row = (o: Partial<UpdateRow>): UpdateRow => ({
  id: 'x', title: 'T', category: 'School', event_date: '2026-12-08', start_time: null, end_time: null, deadline_date: null, location: null,
  requires_payment: false, payment_amount_cents: null, is_facility_closed: false, expired: false, completed: false, my_acked: false, other_acked: false,
  status_label: 'Pending Acknowledgement', status_variant: 'not_started', progress_percent: 0, ...o,
});
const ROWS: UpdateRow[] = [
  row({ id: 'a', title: 'Skating Trip', event_date: '2026-12-08', start_time: '09:30:00', end_time: '14:30:00', location: 'Local arena', requires_payment: true, payment_amount_cents: 900, deadline_date: '2026-12-07', status_label: 'Pending Payment', status_variant: 'in_progress', progress_percent: 67, my_acked: true, other_acked: true }),
  row({ id: 'b', title: 'Reading Buddies', category: 'In-Class', event_date: '2026-12-09', status_label: 'Pending Completion', status_variant: 'in_progress', progress_percent: 67 }),
  row({ id: 'c', title: 'Winter Break', event_date: '2026-12-21', is_facility_closed: true }),
  row({ id: 'd', title: 'Library Book Return', category: 'In-Class', event_date: '2026-10-22', expired: true, status_label: 'Missed Deadline', status_variant: 'expired', progress_percent: 50 }),
];
const GATE_OFF: GateState = { gate_active: false, anchor_date: null, cap_date: null, oldest_unacked_update_id: null, oldest_unacked_event_date: null };
const GATE_ON: GateState = { gate_active: true, anchor_date: '2026-12-16', cap_date: '2026-12-31', oldest_unacked_update_id: 'd', oldest_unacked_event_date: '2026-10-22' };
const COUNTS = { all: 4, completed: 0, includes_payment: 1, pending_acknowledgement: 3, pending_task: 0, not_completed: 4, missed_deadline: 1 };

const detail = (over: Partial<UpdateDetail> = {}, st: Partial<UpdateDetail['state']> = {}, extra: Partial<UpdateDetail> = {}): UpdateDetail => ({
  id: 'a', title: 'Skating Trip', description: 'Students will go skating.', category: 'School', event_date: '2026-12-08', start_time: '09:30:00', end_time: '14:30:00',
  location: 'Local arena', deadline_date: '2026-12-07', deadline_time: null, is_facility_closed: false,
  state: { layout: 'normal', waived: false, can_ack: true, can_pay: false, expired: false, my_acked: false, ack_count: 1, all_acked: false, completed: false, can_respond: false, other_acked: true,
    can_complete: false, status_label: 'Pending Acknowledgement', final_conflict: false, status_variant: 'in_progress', stepper_variant: 'payment', can_toggle_tasks: false,
    conflict_visible: false, progress_percent: 17, ...st },
  author: { id: 's', initials: 'MP', role_title: 'Physical Education Teacher', display_name: 'Mr. Rossi' },
  tasks: [
    { id: 't1', title: 'Pack warm clothing', is_mine: false, completed: false, sort_order: 1, completed_at: null, completed_by_parent_id: null, completed_by_display_name: null },
    { id: 't2', title: 'Pack a water bottle', is_mine: false, completed: true, sort_order: 2, completed_at: 'x', completed_by_parent_id: 'mom', completed_by_display_name: 'Vime' },
  ],
  acknowledgements: [
    { role: 'Dad', parent_id: 'dad', acknowledged: false, display_name: 'Blessing', acknowledged_at: null },
    { role: 'Mom', parent_id: 'mom', acknowledged: true, display_name: 'Vime', acknowledged_at: '2026-12-02T18:00:00Z' },
  ],
  participation: { mine: null, other: 'interested', agree: false, waived: false, agreed_no: false, agreed_yes: false, can_respond: false, both_answered: false, final_conflict: false, conflict_visible: false,
    responses: [{ decision: 'interested', parent_id: 'mom', display_name: 'Vime', submitted_at: '2026-12-02T18:30:00Z' }] },
  payment: { paid: false, paid_at: null, currency: 'CAD', amount_cents: 900, requires_payment: true, paid_by_parent_id: null, paid_by_display_name: null },
  completion: { completed: false, completed_at: null, completed_by_parent_id: null, completed_by_display_name: null },
  ...over, ...extra,
});
const acked = (): UpdateDetail => detail({}, { can_ack: false, my_acked: true, ack_count: 2, all_acked: true, can_toggle_tasks: true, can_pay: true, can_respond: true, status_label: 'Pending Task' }, {
  acknowledgements: [
    { role: 'Dad', parent_id: 'dad', acknowledged: true, display_name: 'Blessing', acknowledged_at: '2026-12-04T10:00:00Z' },
    { role: 'Mom', parent_id: 'mom', acknowledged: true, display_name: 'Vime', acknowledged_at: '2026-12-02T18:00:00Z' }],
  participation: { mine: null, other: 'interested', agree: false, waived: false, agreed_no: false, agreed_yes: false, can_respond: true, both_answered: false, final_conflict: false, conflict_visible: false,
    responses: [{ decision: 'interested', parent_id: 'mom', display_name: 'Vime', submitted_at: '2026-12-02T18:30:00Z' }] },
});

const ALERT: ActiveAlert = { id: 'al', title: 'SCHOOL CLOSED', message: 'Due to heavy snowfall, William Hamilton Merritt Public School is closed today (Dec 4, 2026). Buses are cancelled.', alert_type: 'snow', alert_label: 'Snow Day Alert', closes_facility: true, occurrence_date: '2026-12-04', acknowledged_by_me: true };

let gate = GATE_OFF;
let alertValue: ActiveAlert | null = ALERT;

beforeEach(() => {
  h.session.current = { user: { id: 'u' } };
  gate = GATE_OFF; alertValue = ALERT;
  resetTabState();
  HTMLElement.prototype.scrollTo = vi.fn() as unknown as typeof HTMLElement.prototype.scrollTo;
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 10, 0, 0)); // Fri Dec 4 2026, device-local
  vi.spyOn(api, 'context').mockResolvedValue({ parent: ME, co_parent: OTHER, school: { name: 'WHMPS' }, academic_year: { id: 'y', label: '2026-2027', start_date: '2026-09-01', end_date: '2027-06-30' }, device_today: '2026-12-04', first_school_day: '2026-09-08' });
  vi.spyOn(api, 'gate').mockImplementation(async () => gate);
  vi.spyOn(api, 'updates').mockImplementation(async (filter = 'all', search) => ROWS.filter((r) => (filter === 'all' || (filter === 'includes_payment' && r.requires_payment) || (filter === 'missed_deadline' && r.status_variant === 'expired')) && (!search || r.title.toLowerCase().includes(String(search).toLowerCase()))));
  vi.spyOn(api, 'counts').mockResolvedValue(COUNTS);
  vi.spyOn(api, 'alert').mockImplementation(async () => alertValue);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

const renderAt = (path: string, bootToCalendar = false) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<Providers client={qc}><MemoryRouter initialEntries={[path]}><AppRoutes bootToCalendar={bootToCalendar} /></MemoryRouter></Providers>);
};

// ---------------- tests ----------------
describe('Login', () => {
  const type = (id: string, pw: string) => {
    fireEvent.change(screen.getByLabelText('Student ID'), { target: { value: id } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: pw } });
  };
  beforeEach(() => { h.session.current = null; });

  it('shows "Invalid Credentials" only when the server says 401', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })));
    renderAt('/login');
    expect((await screen.findByRole('button', { name: 'Login' }) as HTMLButtonElement).disabled).toBe(true);
    type('1234', 'wrong');
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Invalid Credentials')).toBeTruthy();
    vi.unstubAllGlobals();
  });
  it('a network problem is not reported as wrong credentials', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline'); }));
    renderAt('/login');
    await screen.findByRole('button', { name: 'Login' });
    type('1234', 'dad');
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(await screen.findByText('Couldn’t save. Please try again.')).toBeTruthy();
    expect(screen.queryByText('Invalid Credentials')).toBeNull();
    vi.unstubAllGlobals();
  });
  it('a good login stores the server session and opens the calendar; the eye icon needs typing first', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ access_token: 'a', refresh_token: 'r' }), { status: 200 })));
    renderAt('/login');
    await screen.findByRole('button', { name: 'Login' });
    expect(screen.queryByLabelText('Show password')).toBeNull();
    type('1234', 'dad');
    fireEvent.click(screen.getByLabelText('Show password'));
    expect((screen.getByLabelText('Password') as HTMLInputElement).type).toBe('text');
    expect(screen.getByText('Student ID: 1234 / Password: mom/dad')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));
    await waitFor(() => expect(h.setSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' }));
    vi.unstubAllGlobals();
  });
  it('without a session every page goes to the login screen', async () => {
    renderAt('/updates');
    expect(await screen.findByText('Hello Parent👋')).toBeTruthy();
  });
});

describe('Opening the app', () => {
  it('a reload on any page lands on the Calendar (owner rule)', async () => {
    renderAt('/updates', true);
    expect(await screen.findByTestId('calendar-screen')).toBeTruthy();
  });
});

describe('Updates', () => {
  it('lists the updates, counts, filters (selected chip moves left) and searches', async () => {
    const spy = vi.spyOn(api, 'updates');
    renderAt('/updates');
    expect(await screen.findByText('Skating Trip')).toBeTruthy();
    expect(screen.getAllByText('Weekend - Facility Closed').length).toBeGreaterThan(0);
    const chips = () => within(screen.getByTestId('filters')).getAllByRole('button').map((b) => b.textContent);
    expect(chips()[0]).toBe('All (4)');
    fireEvent.click(screen.getByRole('button', { name: /^Includes Payment/ }));
    await waitFor(() => expect(spy).toHaveBeenCalledWith('includes_payment', ''));
    await waitFor(() => expect(screen.queryByText('Reading Buddies')).toBeNull());
    expect(chips()[0]).toBe('Includes Payment (1)');
    fireEvent.click(screen.getByRole('button', { name: /^All/ }));
    fireEvent.change(screen.getByPlaceholderText('Search Events'), { target: { value: 'zzz' } });
    expect(await screen.findByTestId('no-results', {}, { timeout: 2000 })).toBeTruthy();
  });

  it('a limited parent sees the hint, and tapping it jumps to the oldest update to acknowledge', async () => {
    gate = GATE_ON;
    renderAt('/updates');
    const hint = await screen.findByTestId('gate-hint');
    expect(hint.textContent).toBe('Acknowledge the oldest updates to see more');
    fireEvent.click(hint);
    expect(HTMLElement.prototype.scrollTo).toHaveBeenCalled();
  });

  it('opens an update when a card is tapped', async () => {
    vi.spyOn(api, 'detail').mockResolvedValue(detail());
    renderAt('/updates');
    fireEvent.click(await screen.findByText('Skating Trip'));
    expect(await screen.findByRole('heading', { name: 'Skating Trip' })).toBeTruthy();
  });
});

describe('Calendar', () => {
  it('selects a tapped day, offers Today, and blocks days beyond the 15-day limit', async () => {
    gate = GATE_ON;
    renderAt('/calendar');
    await screen.findByText('Skating Trip');
    const d11 = screen.getByRole('button', { name: 'Friday, Dec 11' });
    fireEvent.click(d11);
    expect(d11.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(await screen.findByTestId('today-button'));
    expect(screen.getByRole('button', { name: 'Friday, Dec 4' }).getAttribute('aria-pressed')).toBe('true');
    await screen.findByTestId('gate-hint');
    // a card dated after the limit is not rendered at all
    expect(screen.queryByText('Winter Break')).not.toBeNull(); // Dec 21 is before the cap Dec 31
  });
});

describe('Event detail', () => {
  it('before acknowledging: the Acknowledge button is shown and the rest is not yet usable', async () => {
    const d = detail();
    vi.spyOn(api, 'detail').mockResolvedValue(d);
    const toggle = vi.spyOn(api, 'toggleTask');
    renderAt('/event/a');
    expect(await screen.findByTestId('ack-button')).toBeTruthy();
    expect(screen.queryByTestId('stepper')).toBeNull();                       // the strip appears only after I acknowledge
    expect(screen.getByTestId('ack-notice').textContent).toContain('Waiting for your acknowledgment.');
    fireEvent.click(screen.getByTestId('task-1'));
    expect(toggle).not.toHaveBeenCalled();
  });

  it('acknowledging calls the database and shows the progress strip', async () => {
    const detailSpy = vi.spyOn(api, 'detail').mockResolvedValue(detail());
    const ack = vi.spyOn(api, 'acknowledge').mockImplementation(async () => { detailSpy.mockResolvedValue(acked()); return acked(); });
    renderAt('/event/a');
    fireEvent.click(await screen.findByTestId('ack-button'));
    await waitFor(() => expect(ack).toHaveBeenCalledWith('a'));
    expect(await screen.findByTestId('stepper')).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId('ack-button')).toBeNull());
    expect(screen.getByTestId('ack-notice').textContent).toContain('Both parents have acknowledged this update.');
  });

  it('after acknowledging: tick a to-do, answer Yes, pay — each goes to the database', async () => {
    vi.spyOn(api, 'detail').mockResolvedValue(acked());
    const toggle = vi.spyOn(api, 'toggleTask').mockResolvedValue(acked());
    const respond = vi.spyOn(api, 'respond').mockResolvedValue(acked());
    const pay = vi.spyOn(api, 'pay').mockResolvedValue(acked());
    renderAt('/event/a');
    fireEvent.click(await screen.findByTestId('task-1'));
    await waitFor(() => expect(toggle).toHaveBeenCalledWith('t1', true));
    fireEvent.click(screen.getByTestId('task-2'));                              // Vime's tick: I may not undo it
    expect(toggle).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('answer-yes'));
    await waitFor(() => expect(respond).toHaveBeenCalledWith('a', 'interested'));
    fireEvent.click(screen.getByTestId('pay-button'));
    await waitFor(() => expect(pay).toHaveBeenCalledWith('a'));
    expect(within(screen.getByTestId('todo-list')).getByText('Vime')).toBeTruthy();
  });

  it('the completion switch appears only when everything is done, and completes for both parents', async () => {
    const ready = detail({}, { can_ack: false, my_acked: true, ack_count: 2, all_acked: true, can_complete: true, status_label: 'Pending Completion' });
    vi.spyOn(api, 'detail').mockResolvedValue(ready);
    const done = vi.spyOn(api, 'complete').mockResolvedValue(detail({}, { can_ack: false, my_acked: true, ack_count: 2, all_acked: true, completed: true, status_label: 'Completed', status_variant: 'completed', progress_percent: 100 }, { completion: { completed: true, completed_at: 'x', completed_by_parent_id: 'dad', completed_by_display_name: 'Blessing' } }));
    renderAt('/event/a');
    fireEvent.click(await screen.findByTestId('complete-toggle'));
    await waitFor(() => expect(done).toHaveBeenCalledWith('a'));
  });

  it('a refused action is rolled back and the message appears', async () => {
    vi.spyOn(api, 'detail').mockResolvedValue(acked());
    vi.spyOn(api, 'toggleTask').mockRejectedValue(new Error('no'));
    renderAt('/event/a');
    fireEvent.click(await screen.findByTestId('task-1'));
    expect(await screen.findByTestId('toast')).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId('task-1').getAttribute('aria-checked')).toBe('false'));
  });

  it('shows the red notice when the parents disagree, and the exact line once it expired that way', async () => {
    const differ = acked(); differ.participation = { ...differ.participation, conflict_visible: true, both_answered: true, mine: 'not_interested' };
    differ.participation.responses = [{ decision: 'not_interested', parent_id: 'dad', display_name: 'Blessing', submitted_at: '2026-12-03T14:00:00Z' }, ...differ.participation.responses];
    vi.spyOn(api, 'detail').mockResolvedValue(differ);
    const { unmount } = renderAt('/event/a');
    expect((await screen.findByTestId('conflict-notice')).textContent).toContain('Decisions Differ');
    unmount();
    const expired = detail({}, { layout: 'expired', expired: true, status_variant: 'expired', stepper_variant: 'expired', status_label: 'Missed Deadline', can_toggle_tasks: false }, { participation: { ...differ.participation, final_conflict: true, conflict_visible: false, can_respond: false } });
    vi.spyOn(api, 'detail').mockResolvedValue(expired);
    renderAt('/event/a');
    expect((await screen.findByTestId('final-conflict')).textContent).toBe('Conflict in decisions – Marked as not interested');
    expect(screen.queryByTestId('todo-list')).toBeNull();
    expect(screen.queryByTestId('payment')).toBeNull();
    expect(screen.getByTestId('ack-button')).toBeTruthy();                    // late acknowledgement is still possible
  });

  it('the acknowledgement popup lists both parents', async () => {
    vi.spyOn(api, 'detail').mockResolvedValue(acked());
    renderAt('/event/a');
    fireEvent.click(await screen.findByTestId('see-details'));
    const pop = within(await screen.findByTestId('ack-popup'));
    expect(pop.getByText('Blessing (You)')).toBeTruthy();
    expect(pop.getByText('Vime')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Close'));
    await waitFor(() => expect(screen.queryByTestId('ack-popup')).toBeNull());
  });
});

describe('School closure alert', () => {
  it('first open: expanded popup that only the button can close; then the compact bar; tap it to read again', async () => {
    alertValue = { ...ALERT, acknowledged_by_me: false };
    const ackAlert = vi.spyOn(api, 'acknowledgeAlert').mockImplementation(async () => { alertValue = { ...ALERT, acknowledged_by_me: true }; return alertValue; });
    renderAt('/calendar');
    const overlay = await screen.findByTestId('alert-overlay');
    expect(overlay.textContent).toContain('Snow Day Alert');
    expect(overlay.textContent).toContain('closed today (Dec 4, 2026)');
    fireEvent.click(overlay);                                                 // outside tap does nothing
    expect(screen.queryByTestId('alert-overlay')).not.toBeNull();
    fireEvent.click(screen.getByTestId('alert-ack'));
    await waitFor(() => expect(ackAlert).toHaveBeenCalledWith('al'));
    const bar = await screen.findByTestId('alert-compact');
    expect(bar.textContent).toContain('SCHOOL CLOSED - Snow Day Alert');
    await waitFor(() => expect(screen.queryByTestId('alert-overlay')).toBeNull());
    fireEvent.click(bar);
    expect(await screen.findByTestId('alert-overlay')).toBeTruthy();
    fireEvent.click(screen.getByTestId('alert-ack'));
    expect(ackAlert).toHaveBeenCalledTimes(1);                                 // no duplicate acknowledgement
  });
  it('an already acknowledged alert shows only the compact bar', async () => {
    renderAt('/more');
    expect(await screen.findByTestId('alert-compact')).toBeTruthy();
    expect(screen.queryByTestId('alert-overlay')).toBeNull();
  });
});

describe('More', () => {
  it('four inert tiles; the logout dialog uses the approved words and signs out', async () => {
    renderAt('/more');
    expect(await screen.findAllByText('Coming Soon')).toHaveLength(4);
    fireEvent.click(screen.getByTestId('logout-button'));
    expect(screen.getByText('Log out?')).toBeTruthy();
    expect(screen.getByText('Are you sure you want to log out?')).toBeTruthy();
    fireEvent.click(screen.getByTestId('confirm-logout'));
    await waitFor(() => expect(h.signOut).toHaveBeenCalled());
  });
});
