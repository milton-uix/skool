// src/screens/UpdatesScreen.tsx
// Updates tab: search + one-at-a-time filters + one long list grouped by date. The database does the
// filtering and counting (and the 15-day limit), so the list can never show what a parent may not see yet.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import base from '@/components/CalendarScreen.module.css';
import cal from '@/components/CalendarExtras.module.css';
import x from '@/components/UpdatesExtras.module.css';
import { ScreenLayout } from '@/components/ScreenLayout';
import { EventCard } from '@/components/EventCard';
import { GateHint } from '@/components/GateHint';
import { useAppContext, useCounts, useGate, useUpdates } from '@/lib/queries';
import { toSummary, type EventSummary } from '@/lib/api';
import { tabState } from '@/lib/tabState';
import { addDays, formatHeading, isWeekend, parseYmd, useTodayYmd, ymd } from '@/lib/dateutil';
import IconMagnifier from '@/assets/icons/icon-magnifier.svg';

export const FILTERS: ReadonlyArray<readonly [string, string]> = [
  ['All', 'all'],
  ['Completed', 'completed'],
  ['Includes Payment', 'includes_payment'],
  ['Pending Acknowledgement', 'pending_acknowledgement'],
  ['Pending Task', 'pending_task'],
  ['Not Completed', 'not_completed'],
  ['Missed The Deadline', 'missed_deadline'],
];

const useDebounced = <T,>(value: T, ms: number): T => {
  const [v, setV] = useState(value);
  useEffect(() => { const t = window.setTimeout(() => setV(value), ms); return () => window.clearTimeout(t); }, [value, ms]);
  return v;
};

export default function UpdatesScreen() {
  const navigate = useNavigate();
  const today = useTodayYmd();
  const { data: ctx } = useAppContext();
  const { data: gate } = useGate();
  const cap = gate?.gate_active ? gate.cap_date : null;

  const saved = tabState.updates;
  const [filter, setFilter] = useState<string>(saved?.filter ?? 'all');
  const [search, setSearch] = useState<string>(saved?.search ?? '');
  const [showToday, setShowToday] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const query = useDebounced(search.trim(), 150);

  const { data: rows = [], isError, isSuccess } = useUpdates(filter, query);
  const { data: counts } = useCounts(query);
  const events = useMemo(() => rows.map(toSummary), [rows]);

  const listRef = useRef<HTMLDivElement>(null);
  const filterRowRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const didInitialScroll = useRef(false);
  const pendingGoto = useRef<{ date: string; id: string | null } | null>(null);
  const raf = useRef(0);
  const latest = useRef({ filter, search });
  latest.current = { filter, search };

  const fullList = filter === 'all' && query === '';
  const byDate = useMemo(() => {
    const m = new Map<string, EventSummary[]>();
    for (const e of events) {
      const arr = m.get(e.date);
      if (arr) arr.push(e); else m.set(e.date, [e]);
    }
    return m;
  }, [events]);

  const dates = useMemo(() => {
    if (fullList) {
      if (!ctx) return [] as string[];
      const out: string[] = [];
      const last = cap && cap < ctx.academic_year.end_date ? cap : ctx.academic_year.end_date;
      for (let d = parseYmd(ctx.academic_year.start_date); ymd(d) <= last; d = addDays(d, 1)) out.push(ymd(d));
      return out;
    }
    return Array.from(byDate.keys()).sort();
  }, [fullList, ctx, cap, byDate]);

  const todayTarget = useMemo(() => {
    if (dates.length === 0) return null;
    if (dates.includes(today)) return today;
    return dates.find((d) => d >= today) ?? dates[dates.length - 1];
  }, [dates, today]);

  const scrollToDate = useCallback((d: string, smooth: boolean) => {
    const el = sectionRefs.current.get(d);
    const list = listRef.current;
    if (!el || !list) return;
    list.scrollTo({ top: el.offsetTop, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  useLayoutEffect(() => {
    if (didInitialScroll.current || dates.length === 0) return;
    const list = listRef.current;
    if (!list) return;
    didInitialScroll.current = true;
    if (saved && saved.scrollTop > 0) list.scrollTop = saved.scrollTop;
    else if (todayTarget) scrollToDate(todayTarget, false);
  }, [dates, saved, todayTarget, scrollToDate]);

  // A new filter / search restarts the list; the chip row returns to the start.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (pendingGoto.current) return;
    const list = listRef.current;
    if (!list) return;
    if (fullList && todayTarget) scrollToDate(todayTarget, false); else list.scrollTop = 0;
  }, [filter, query]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { filterRowRef.current?.scrollTo({ left: 0, behavior: 'smooth' }); }, [filter]);

  // After "Acknowledge the oldest updates": jump to that update once the list has it.
  useEffect(() => {
    const p = pendingGoto.current;
    if (!p || !fullList || !sectionRefs.current.get(p.date)) return;
    pendingGoto.current = null;
    scrollToDate(p.date, true);
    setHighlightId(p.id);
    window.setTimeout(() => setHighlightId(null), 900);
  }, [fullList, dates, scrollToDate]);

  useEffect(() => () => {
    tabState.updates = { filter: latest.current.filter, search: latest.current.search, scrollTop: listRef.current?.scrollTop ?? 0 };
    cancelAnimationFrame(raf.current);
  }, []);

  const handleScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const list = listRef.current;
      const el = sectionRefs.current.get(today);
      if (!list) return;
      if (!el) { setShowToday(false); return; }
      const visible = el.offsetTop + el.offsetHeight > list.scrollTop && el.offsetTop < list.scrollTop + list.clientHeight;
      setShowToday(!visible);
    });
  };

  const goToOldest = () => {
    if (!gate?.oldest_unacked_event_date) return;
    pendingGoto.current = { date: gate.oldest_unacked_event_date, id: gate.oldest_unacked_update_id };
    if (!fullList) { setFilter('all'); setSearch(''); return; }
    const p = pendingGoto.current;
    pendingGoto.current = null;
    scrollToDate(p.date, true);
    setHighlightId(p.id);
    window.setTimeout(() => setHighlightId(null), 900);
  };

  const orderedFilters = useMemo(() => {
    const sel = FILTERS.find((f) => f[1] === filter) ?? FILTERS[0];
    return [sel, ...FILTERS.filter((f) => f[1] !== sel[1])];
  }, [filter]);

  const open = (id: string) => navigate(`/event/${id}`, { state: { from: 'updates' } });
  const noResults = isSuccess && events.length === 0 && !fullList;

  const top = (
    <>
      <div className={x.searchWrap}>
        <label className={x.search}>
          <img src={IconMagnifier} alt="" />
          <input className={x.searchInput} type="search" placeholder="Search Events" aria-label="Search events" value={search} onChange={(e) => setSearch(e.target.value)} enterKeyHint="search" />
        </label>
      </div>
      <div className={x.filters} data-testid="filters">
        <div className={x.filterRow} ref={filterRowRef}>
          {orderedFilters.map(([label, key]) => (
            <button key={key} type="button" className={`${x.chip} ${key === filter ? x.chipActive : ''}`} aria-pressed={key === filter} onClick={() => setFilter(key)}>
              {label} ({counts ? counts[key as keyof typeof counts] ?? 0 : 0})
            </button>
          ))}
        </div>
        <span className={x.fadeLeft} aria-hidden="true" />
        <span className={x.fadeRight} aria-hidden="true" />
      </div>
    </>
  );

  const overlay = showToday && todayTarget && dates.includes(today) ? (
    <button className={x.todayFloat} onClick={() => scrollToDate(today, true)} data-testid="today-float">Today</button>
  ) : null;

  return (
    <ScreenLayout testId="updates-screen" activeTab="updates" top={top} scrollRef={listRef} onScroll={handleScroll} overlay={overlay}>
      {isError && <div className={cal.error}>Couldn’t load updates. Please try again.</div>}
      {noResults ? (
        <div className={x.noResult} data-testid="no-results">No results found</div>
      ) : (
        <>
          {dates.map((d) => {
            const date = parseYmd(d);
            const evs = byDate.get(d) ?? [];
            return (
              <section key={d} data-date={d} className={cal.section} ref={(el) => { if (el) sectionRefs.current.set(d, el); else sectionRefs.current.delete(d); }}>
                <h3 className={base.dateHeading}>{formatHeading(date)}</h3>
                {evs.length > 0
                  ? evs.map((e) => <EventCard key={e.id} event={e} onOpen={open} highlight={e.id === highlightId} />)
                  : <p className={cal.notice}>{isWeekend(date) ? 'Weekend - Facility Closed' : 'No Events'}</p>}
              </section>
            );
          })}
          {cap && <div ref={hintRef}><GateHint onClick={goToOldest} /></div>}
        </>
      )}
    </ScreenLayout>
  );
}
