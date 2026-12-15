import { describe, expect, it } from 'vitest';
import { deviceTimeZone, toLocalDate, startOfWeek, addMonthsClamped, formatFullDate, formatMonthHeading, formatDeadline, formatDetailChip, useToday } from '@/lib/time';

describe('Time utilities', () => {
  it('deviceTimeZone returns a non‑empty string', () => {
    const tz = deviceTimeZone();
    expect(typeof tz).toBe('string');
    expect(tz.length).toBeGreaterThan(0);
  });

  it('toLocalDate strips time component', () => {
    const now = new Date('2026-11-24T15:30:00Z');
    const local = toLocalDate(now);
    expect(local.getUTCHours()).toBe(0);
    expect(local.getUTCMinutes()).toBe(0);
    expect(local.getUTCSeconds()).toBe(0);
  });

  it('startOfWeek returns Monday', () => {
    const wednesday = new Date('2026-11-24'); // Tuesday? actually 24th is Tuesday 2026-11-24
    const weekStart = startOfWeek(wednesday);
    expect(weekStart.getDay()).toBe(1); // Monday = 1
  });

  it('addMonthsClamped handles end‑of‑month overflow', () => {
    const jan31 = new Date('2026-01-31');
    const feb = addMonthsClamped(jan31, 1);
    // 2026 is not a leap year, Feb has 28 days
    expect(feb.getDate()).toBe(28);
    expect(feb.getMonth()).toBe(1); // February (0‑based)
  });

  it('formatters produce expected strings', () => {
    const date = new Date('2026-12-05');
    expect(formatFullDate(date)).toBe('Monday, Dec 5');
    expect(formatMonthHeading(date)).toBe('Dec 2026');
    expect(formatDeadline(date)).toBe('Dec 5, 2026');
    expect(formatDetailChip(date)).toBe('December 5');
  });
});

// Hook test – not a full render test, just sanity check that it returns a Date.
import { renderHook } from '@testing-library/react';
describe('useToday hook', () => {
  it('returns a Date object for today', () => {
    const { result } = renderHook(() => useToday());
    expect(result.current).toBeInstanceOf(Date);
  });
});
