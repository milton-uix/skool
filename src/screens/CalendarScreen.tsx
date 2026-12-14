// src/screens/CalendarScreen.tsx
// Calendar tab: month/week panel + one continuous list of every date, kept in sync both ways.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import base from '@/components/CalendarScreen.module.css';
import x from '@/components/CalendarExtras.module.css';
import { ScreenLayout } from '@/components/ScreenLayout';
import { EventCard } from '@/components/EventCard';
import { GateHint } from '@/components/GateHint';
import { useAppContext, useGate, useUpdates } from '@/lib/queries';
import { toSummary, type Category, type EventSummary } from '@/lib/api';
import { tabState } from '@/lib/tabState';
import {
  addDays, addMonthsClamped, endOfMonth, formatHeading, formatMonthYear, isWeekend,
  parseYmd, startOfMonth, startOfWeekSunday, useTodayYmd, ymd,
} from '@/lib/dateutil';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DOT_ORDER: Category[] = ['School', 'In-Class', 'Occasion'];
const DOT_CLASS: Record<Category, string> = { School: base.dotSchool, 'In-Class': base.dotInClass, Occasion: base.dotOccasion };

type Mode = 'month' | 'week';
interface DayCell { date: string; day: number; inMonth: boolean }

export default function CalendarScreen() {
  const navigate = useNavigate();
  const today = useTodayYmd();
  const { data: ctx } = useAppContext();
  const { data: gate } = useGate();
  const { data: rows = [], isError } = useUpdates('all', '');
  const events = useMemo(() => rows.map(toSummary), [rows]);
  const cap = gate?.gate_active ? gate.cap_date : null; // 15-day limit

  const saved = tabState.calendar;
  const [selected, setSelected] = useState<string>(saved?.selected ?? today);
  const [mode, setMode] = useState<Mode>(saved?.mode ?? 'month');
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const lockUntil = useRef(0);
  const lastTop = useRef(0);
  const downDelta = useRef(0);
  const raf = useRef(0);
  const suppressClick = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const didInitialScroll = useRef(false);
  const latest = useRef({ selected, mode });
  latest.current = { selected, mode };

  const byDate = useMemo(() => {
    const m = new Map<string, EventSummary[]>();
    for (const e of events) {
      const arr = m.get(e.date);
      if (arr) arr.push(e); else m.set(e.date, [e]);
    }
    return m;
  }, [events]);

  // The calendar reaches one month before and one month after the school year.
  const bounds = useMemo(() => {
    const t = parseYmd(today);
    const s0 = ctx ? parseYmd(ctx.academic_year.start_date) : t;
    const e0 = ctx ? parseYmd(ctx.academic_year.end_date) : t;
    const startD = startOfMonth(addMonthsClamped(s0 < t ? s0 : t, -1));
    const endD = endOfMonth(addMonthsClamped(e0 > t ? e0 : t, 1));
    return { start: ymd(startD), end: ymd(endD) };
  }, [ctx, today]);

  const lastShown = cap && cap < bounds.end ? cap : bounds.end;
  const days = useMemo(() => {
    const out: string[] = [];
    for (let d = parseYmd(bounds.start); ymd(d) <= lastShown; d = addDays(d, 1)) out.push(ymd(d));
    return out;
  }, [bounds.start, lastShown]);

  const inBounds = useCallback((d: string) => d >= bounds.start && d <= bounds.end, [bounds]);
  const selectable = useCallback((d: string) => inBounds(d) && (!cap || d <= cap), [inBounds, cap]);

  // If today is beyond the limit, start on the last day the parent may see.
  useEffect(() => {
    if (cap && selected > cap) setSelected(cap);
  }, [cap, selected]);

  const cells: DayCell[] = useMemo(() => {
    const sel = parseYmd(selected);
    if (mode === 'week') {
      const st = startOfWeekSunday(sel);
      return Array.from({ length: 7 }, (_, i) => { const d = addDays(st, i); return { date: ymd(d), day: d.getDate(), inMonth: d.getMonth() === sel.getMonth() }; });
    }
    const first = startOfMonth(sel);
    const gridStart = startOfWeekSunday(first);
    const last = endOfMonth(sel);
    const total = Math.ceil((first.getDay() + last.getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, i) => { const d = addDays(gridStart, i); return { date: ymd(d), day: d.getDate(), inMonth: d.getMonth() === sel.getMonth() }; });
  }, [selected, mode]);

  const scrollToDate = useCallback((d: string, smooth: boolean) => {
    const el = sectionRefs.current.get(d);
    const list = listRef.current;
    if (!el || !list) return;
    lockUntil.current = Date.now() + (smooth ? 750 : 200);
    downDelta.current = 0;
    list.scrollTo({ top: el.offsetTop, behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const selectDate = useCallback((d: string) => {
    if (!selectable(d)) return;
    setSelected(d);
    scrollToDate(d, true);
  }, [selectable, scrollToDate]);

  useLayoutEffect(() => {
    if (didInitialScroll.current || days.length === 0) return;
    const list = listRef.current;
    if (!list || !sectionRefs.current.get(selected)) return;
    didInitialScroll.current = true;
    if (saved && saved.scrollTop > 0) { lockUntil.current = Date.now() + 200; list.scrollTop = saved.scrollTop; }
    else scrollToDate(selected, false);
  }, [days, selected, saved, scrollToDate]);

  useEffect(() => () => {
    tabState.calendar = { selected: latest.current.selected, mode: latest.current.mode, scrollTop: listRef.current?.scrollTop ?? 0 };
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const handleScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const list = listRef.current;
      if (!list) return;
      const top = list.scrollTop;
      const delta = top - lastTop.current;
      lastTop.current = top;
      if (Date.now() < lockUntil.current) return;
      if (delta > 0) downDelta.current += delta; else downDelta.current = 0;
      if (latest.current.mode === 'month' && downDelta.current > 24) setMode('week');
      let topDate: string | null = null;
      for (const d of days) {
        const el = sectionRefs.current.get(d);
        if (el && el.offsetTop + el.offsetHeight > top + 1) { topDate = d; break; }
      }
      if (topDate && topDate !== latest.current.selected) setSelected(topDate);
    });
  };

  const shift = (dir: 1 | -1) => {
    const cur = parseYmd(latest.current.selected);
    const next = latest.current.mode === 'month' ? addMonthsClamped(cur, dir) : addDays(cur, 7 * dir);
    let target = ymd(next);
    if (target < bounds.start) target = bounds.start;
    if (target > bounds.end) target = bounds.end;
    if (cap && target > cap) target = cap;
    if (target !== latest.current.selected) selectDate(target);
  };
  const onPointerDown = (e: React.PointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const s0 = swipe.current;
    swipe.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x;
    const dy = e.clientY - s0.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 250);
      shift(dx < 0 ? 1 : -1);
    }
  };

  const handleDown = useRef<number | null>(null);
  const expand = () => setMode('month');

  const dotsFor = (d: string): Category[] => {
    const evs = byDate.get(d);
    if (!evs) return [];
    const set = new Set(evs.map((e) => e.category));
    return DOT_ORDER.filter((c) => set.has(c));
  };

  const scrollToHint = () => hintRef.current && listRef.current?.scrollTo({ top: hintRef.current.offsetTop, behavior: 'smooth' });
  const goToOldest = () => {
    if (!gate?.oldest_unacked_event_date) return;
    selectDate(gate.oldest_unacked_event_date);
    setHighlightId(gate.oldest_unacked_update_id);
    window.setTimeout(() => setHighlightId(null), 900);
  };

  const todayVisible = selected !== today && selectable(today);
  const open = (id: string) => navigate(`/event/${id}`, { state: { from: 'calendar' } });

  const top = (
    <>
      <div className={x.headerRow}>
        <h2 key={formatMonthYear(parseYmd(selected))} className={x.monthHeading}>{formatMonthYear(parseYmd(selected))}</h2>
        {todayVisible && (
          <button className={x.todayBtn} onClick={() => selectDate(today)} data-testid="today-button">Today</button>
        )}
      </div>
      <div className={x.panel} onPointerDown={onPointerDown} onPointerUp={onPointerUp} data-testid="calendar-panel">
        <div className={base.calendarCard} data-view={mode}>
          <div className={base.weekdayRow}>
            {WEEKDAYS.map((w, i) => <span key={w} className={`${base.weekday} ${i === 0 ? base.weekdaySun : ''}`}>{w}</span>)}
          </div>
          <div className={base.calendarGrid}>
            {cells.map((c) => {
              const isSelected = c.date === selected;
              const isToday = c.date === today;
              const blocked = !!cap && c.date > cap;
              const outside = !inBounds(c.date);
              const disabled = blocked || outside;
              return (
                <button
                  key={c.date}
                  type="button"
                  className={`${base.dayCell} ${x.dayBtn} ${isSelected ? base.dayCellSelected : ''} ${disabled ? x.dayOut : ''}`}
                  data-date={c.date}
                  aria-label={formatHeading(parseYmd(c.date))}
                  aria-pressed={isSelected}
                  aria-disabled={disabled}
                  onClick={() => {
                    if (suppressClick.current) return;
                    if (blocked) { scrollToHint(); return; }
                    if (!outside) selectDate(c.date);
                  }}
                >
                  <div className={`${base.dateNumberCircle} ${!c.inMonth ? base.dateNumberOtherMonth : isSelected ? base.dateNumberSelected : isToday ? base.dateNumberToday : ''} ${isSelected ? base.dateNumberSelected : ''}`}>
                    {c.day}
                  </div>
                  <div className={base.dotsRow}>
                    {!disabled && dotsFor(c.date).map((cat) => <div key={cat} className={`${base.dot} ${DOT_CLASS[cat]}`} />)}
                  </div>
                </button>
              );
            })}
          </div>
          <div className={base.legend}>
            <div className={base.legendItem}><span className={`${base.legendDot} ${base.dotSchool}`} /><span className={base.legendText}>School</span></div>
            <div className={base.legendItem}><span className={`${base.legendDot} ${base.dotInClass}`} /><span className={base.legendText}>In-Class</span></div>
            <div className={base.legendItem}><span className={`${base.legendDot} ${base.dotOccasion}`} /><span className={base.legendText}>Occasion</span></div>
          </div>
          {mode === 'week' && (
            <div className={x.handleWrap}>
              <button
                type="button"
                className={x.handle}
                aria-label="Show full month"
                data-testid="calendar-handle"
                onClick={expand}
                onPointerDown={(e) => { e.stopPropagation(); handleDown.current = e.clientY; }}
                onPointerUp={(e) => { e.stopPropagation(); if (handleDown.current !== null && e.clientY - handleDown.current > 30) expand(); handleDown.current = null; }}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <ScreenLayout testId="calendar-screen" activeTab="calendar" top={top} scrollRef={listRef} onScroll={handleScroll}>
      {isError && <div className={x.error}>Couldn’t load updates. Please try again.</div>}
      {days.map((d) => {
        const date = parseYmd(d);
        const evs = byDate.get(d) ?? [];
        return (
          <section
            key={d}
            data-date={d}
            className={x.section}
            ref={(el) => { if (el) sectionRefs.current.set(d, el); else sectionRefs.current.delete(d); }}
          >
            <h3 className={base.dateHeading}>{formatHeading(date)}</h3>
            {evs.length > 0
              ? evs.map((e) => <EventCard key={e.id} event={e} onOpen={open} highlight={e.id === highlightId} />)
              : <p className={x.notice}>{isWeekend(date) ? 'Weekend - Facility Closed' : 'No Events'}</p>}
          </section>
        );
      })}
      {cap && <div ref={hintRef}><GateHint onClick={goToOldest} /></div>}
    </ScreenLayout>
  );
}
