// src/lib/dateutil.ts
// Small, timezone-safe date helpers. All dates are LOCAL (device) dates,
// written as "yyyy-MM-dd" strings. Names are spelled out so output never
// depends on the browser's locale data.
import { useEffect, useState } from 'react';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number): string => String(n).padStart(2, '0');

export const ymd = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseYmd = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const startOfMonth = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), 1);
export const endOfMonth = (d: Date): Date => new Date(d.getFullYear(), d.getMonth() + 1, 0);
export const startOfWeekSunday = (d: Date): Date => addDays(d, -d.getDay());
export const isWeekend = (d: Date): boolean => d.getDay() === 0 || d.getDay() === 6;

/** Move by whole months, keeping the day number but never spilling into the next month. */
export const addMonthsClamped = (d: Date, months: number): Date => {
  const first = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = endOfMonth(first).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), lastDay));
};

/** "Wednesday, Nov 18" */
export const formatHeading = (d: Date): string =>
  `${WEEKDAYS[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;

/** "Nov 2026" */
export const formatMonthYear = (d: Date): string => `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;

/** "Nov 13, 2026" */
export const formatShortDate = (s: string): string => {
  const d = parseYmd(s);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

/** "November 13, 2026" */
export const formatLongDate = (s: string): string => {
  const d = parseYmd(s);
  return `${MONTHS_LONG[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

/** "November 13" */
export const formatChipDate = (s: string): string => {
  const d = parseYmd(s);
  return `${MONTHS_LONG[d.getMonth()]} ${d.getDate()}`;
};

/** "10:00 AM, Nov 16" from an ISO timestamp (device zone). */
export const formatAckStamp = (iso: string): string => {
  const d = new Date(iso);
  let h = d.getHours();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${pad(d.getMinutes())} ${ap}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
};

/** Whole days from `from` to `to` (both "yyyy-MM-dd"). */
export const daysBetween = (from: string, to: string): number => {
  const a = parseYmd(from);
  const b = parseYmd(to);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
};

/** Today's local date as "yyyy-MM-dd"; re-checks every 30 s and when the tab becomes visible. */
export const useTodayYmd = (): string => {
  const [today, setToday] = useState<string>(() => ymd(new Date()));
  useEffect(() => {
    const check = () => setToday((prev) => {
      const now = ymd(new Date());
      return now === prev ? prev : now;
    });
    const id = window.setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
};

/** "Nov 12, 8:42 AM" from an ISO timestamp (device zone). */
export const formatLogged = (iso: string): string => {
  const d = new Date(iso);
  let h = d.getHours();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${h}:${pad(d.getMinutes())} ${ap}`;
};
