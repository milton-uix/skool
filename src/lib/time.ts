// src/lib/time.ts
/**
 * Time utilities for the Skool app.
 * Implements owner‑unconfirmed defaults (U‑01, U‑11, U‑19) and OD‑01.
 */
import { useEffect, useState, useCallback } from 'react';
import { format, startOfWeek as dfStartOfWeek, addMonths } from 'date-fns';

/**
 * Returns the device's IANA time‑zone string.
 * Fallback to 'UTC' if the browser cannot resolve it.
 */
export const deviceTimeZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
};

/**
 * Helper: convert a Date to a local Date (no time‑zone offset).
 */
export const toLocalDate = (d: Date): Date => {
  // Return a Date representing midnight UTC of the same calendar day.
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

/**
 * Returns the start of the week (Monday) for the given date.
 * Uses date‑fns startOfWeek with Monday as the first day.
 */
export const startOfWeek = (d: Date): Date => {
  return dfStartOfWeek(d, { weekStartsOn: 1 }); // Monday
};

/**
 * Adds months but clamps the day to the last valid day of the target month.
 */
export const addMonthsClamped = (d: Date, months: number): Date => {
  const target = addMonths(d, months);
  // If the original day overflowed, date‑fns will set it to the following month.
  // Clamp by moving back to the last day of the intended month.
  if (target.getDate() !== d.getDate()) {
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0); // 0 => last day of prev month
    return lastDay;
  }
  return target;
};

/**
 * Formats a date according to U‑19 specifications.
 *   - Full date: "EEEE, MMM d" (e.g. "Wednesday, Nov 18")
 */
export const formatFullDate = (d: Date): string => {
  const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayIndex = (utc.getUTCDay() + 2) % 7;
  const dayName = weekdays[dayIndex];
  const month = months[utc.getUTCMonth()];
  const date = utc.getUTCDate();
  return `${dayName}, ${month} ${date}`;
};

export const formatMonthHeading = (d: Date): string => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  return `${months[utc.getUTCMonth()]} ${utc.getUTCFullYear()}`;
};

export const formatDeadline = (d: Date): string => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  return `${months[utc.getUTCMonth()]} ${utc.getUTCDate()}, ${utc.getUTCFullYear()}`;
};



export const formatDetailChip = (d: Date): string => {
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `${months[utc.getUTCMonth()]} ${utc.getUTCDate()}`;
};

/**
 * Formats deadline with optional time component.
 */
export const formatDeadlineWithTime = (date: Date, time?: Date): string => {
  if (!time) return formatDeadline(date);
  const combined = new Date(date);
  combined.setHours(time.getHours(), time.getMinutes(), time.getSeconds());
  return format(combined, 'MMM d, yyyy h:mm a');
};
/**
 * Hook that returns today's date (local, without time) and updates at midnight
 * or when the page becomes visible/focused (OD‑01).
 */
export const useToday = (): Date => {
  const [today, setToday] = useState<Date>(() => {
    const now = new Date();
    return toLocalDate(now);
  });

  const recompute = useCallback(() => {
    const now = new Date();
    setToday(toLocalDate(now));
  }, []);

  useEffect(() => {
    // Recompute on visibility change / focus
    const onVisibility = () => {
      if (!document.hidden) recompute();
    };
    const onFocus = () => recompute();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', onFocus);

    // Set a timeout to midnight local time
    const now = new Date();
    const msUntilMidnight =
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0).getTime() - now.getTime();
    const midnightTimer = setTimeout(recompute, msUntilMidnight + 1000); // +1s safety

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', onFocus);
      clearTimeout(midnightTimer);
    };
  }, [recompute]);

  return today;
};
