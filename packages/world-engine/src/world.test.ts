import { describe, expect, it } from 'vitest';
import {
  ALL_WEEKDAYS,
  DEFAULT_WORLD_ACCESS,
  WORLD_DAILY_MS,
  WORLD_SESSION_MS,
  WORLD_WIND_DOWN_MS,
  addUsage,
  usedToday,
  visitLengthMs,
  worldLimits,
  visitState,
  weekdayOf,
  worldAccess,
  type WorldAccessConfig,
} from './index';

const TUESDAY = '2026-03-03';
const SATURDAY = '2026-03-07';
const base = { config: DEFAULT_WORLD_ACCESS, today: TUESDAY, practiceDays: new Set([TUESDAY]), usedMs: 0 };

describe('access rule (RF17)', () => {
  it('knows the weekday from the date components (Monday is 0)', () => {
    expect(weekdayOf('2026-03-02')).toBe(0);
    expect(weekdayOf(TUESDAY)).toBe(1);
    expect(weekdayOf('2026-03-08')).toBe(6);
  });

  it('opens by default on a day with a completed activity, and is closed without one', () => {
    expect(worldAccess(base)).toEqual({ open: true });
    expect(worldAccess({ ...base, practiceDays: new Set(['2026-03-02']) })).toEqual({ open: false, reason: 'needs-activity' });
    expect(DEFAULT_WORLD_ACCESS.days).toEqual(ALL_WEEKDAYS);
  });

  it('is closed on a day that is not allowed', () => {
    const weekend: WorldAccessConfig = { requireActivity: true, days: [5, 6] };
    expect(worldAccess({ ...base, config: weekend })).toEqual({ open: false, reason: 'day-closed' });
    expect(worldAccess({ ...base, config: weekend, today: SATURDAY, practiceDays: new Set([SATURDAY]) })).toEqual({ open: true });
  });

  it('opens without an activity when the config does not require one', () => {
    const config: WorldAccessConfig = { requireActivity: false, days: ALL_WEEKDAYS };
    expect(worldAccess({ ...base, config, practiceDays: new Set() })).toEqual({ open: true });
  });

  it('closes when the time of the day is used up, and says so last', () => {
    expect(worldAccess({ ...base, usedMs: WORLD_DAILY_MS })).toEqual({ open: false, reason: 'rested' });
    expect(worldAccess({ ...base, usedMs: WORLD_DAILY_MS - 1 })).toEqual({ open: true });
    // the other reasons come first
    expect(worldAccess({ ...base, practiceDays: new Set(), usedMs: WORLD_DAILY_MS })).toEqual({ open: false, reason: 'needs-activity' });
    expect(worldAccess({ ...base, config: { requireActivity: true, days: [5] }, usedMs: WORLD_DAILY_MS })).toEqual({ open: false, reason: 'day-closed' });
  });

  it('gives the same answer every time and does not read the clock', () => {
    const input = { ...base, usedMs: 1234 };
    expect(worldAccess(input)).toEqual(worldAccess(input));
    const real = Date.now;
    Date.now = () => {
      throw new Error('the rule must not read the clock');
    };
    try {
      expect(worldAccess(input)).toEqual({ open: true });
    } finally {
      Date.now = real;
    }
  });
});

describe('visit limits (RF17)', () => {
  const MIN = 60_000;
  it('lasts 5 minutes, what is left of the day, or nothing', () => {
    expect(visitLengthMs(0)).toBe(5 * MIN);
    expect(visitLengthMs(7 * MIN)).toBe(3 * MIN);
    expect(visitLengthMs(10 * MIN)).toBe(0);
    expect(visitLengthMs(99 * MIN)).toBe(0);
    expect(visitLengthMs(-5)).toBe(WORLD_SESSION_MS);
  });

  it('warns in the last 30 seconds and is over at the end', () => {
    const length = WORLD_SESSION_MS;
    expect(visitState(1000, length, 1000)).toEqual({ elapsedMs: 0, remainingMs: length, phase: 'playing' });
    expect(visitState(1000, length, 1000 + length - WORLD_WIND_DOWN_MS - 1).phase).toBe('playing');
    expect(visitState(1000, length, 1000 + length - WORLD_WIND_DOWN_MS).phase).toBe('winding-down');
    expect(visitState(1000, length, 1000 + length)).toEqual({ elapsedMs: length, remainingMs: 0, phase: 'over' });
  });

  it('does not stop when the tab is hidden: 6 minutes later the visit is over', () => {
    expect(visitState(0, WORLD_SESSION_MS, 6 * MIN).phase).toBe('over');
    expect(visitState(0, WORLD_SESSION_MS, 6 * MIN).elapsedMs).toBe(WORLD_SESSION_MS);
  });

  it('does not rewind when the clock goes back', () => {
    expect(visitState(10_000, WORLD_SESSION_MS, 2_000)).toEqual({ elapsedMs: 0, remainingMs: WORLD_SESSION_MS, phase: 'playing' });
  });

  it('counts usage of another day as nothing', () => {
    expect(usedToday({ day: '2026-03-02', usedMs: 10 * MIN }, TUESDAY)).toBe(0);
    expect(usedToday({ day: TUESDAY, usedMs: 90_000 }, TUESDAY)).toBe(90_000);
    expect(usedToday(null, TUESDAY)).toBe(0);
    expect(usedToday({ day: TUESDAY, usedMs: Number.NaN }, TUESDAY)).toBe(0);
  });

  it('adds the time of a visit, never more than its length or the day', () => {
    expect(addUsage(null, TUESDAY, 90_000, WORLD_SESSION_MS)).toEqual({ day: TUESDAY, usedMs: 90_000 });
    expect(addUsage({ day: TUESDAY, usedMs: 90_000 }, TUESDAY, 60_000, WORLD_SESSION_MS)).toEqual({ day: TUESDAY, usedMs: 150_000 });
    expect(addUsage(null, TUESDAY, 20 * MIN, 3 * MIN).usedMs).toBe(3 * MIN);
    expect(addUsage({ day: TUESDAY, usedMs: 9 * MIN }, TUESDAY, 5 * MIN, 5 * MIN).usedMs).toBe(WORLD_DAILY_MS);
    expect(addUsage({ day: '2026-03-02', usedMs: 9 * MIN }, TUESDAY, 1000, 5 * MIN)).toEqual({ day: TUESDAY, usedMs: 1000 });
    expect(addUsage(null, TUESDAY, -5, 5 * MIN).usedMs).toBe(0);
  });
});

describe('visit length from the family settings (RF11)', () => {
  it('without a configured length everything is as before', () => {
    expect(worldLimits()).toEqual({ sessionMs: WORLD_SESSION_MS, dailyMs: WORLD_DAILY_MS });
    expect(worldLimits(DEFAULT_WORLD_ACCESS)).toEqual({ sessionMs: WORLD_SESSION_MS, dailyMs: WORLD_DAILY_MS });
    expect(worldLimits({ visitMs: -1 })).toEqual({ sessionMs: WORLD_SESSION_MS, dailyMs: WORLD_DAILY_MS });
  });

  it('a shorter visit shortens the day too (twice the visit)', () => {
    const config = { ...DEFAULT_WORLD_ACCESS, visitMs: 3 * 60_000 };
    expect(visitLengthMs(0, config)).toBe(3 * 60_000);
    expect(visitLengthMs(5 * 60_000, config)).toBe(60_000);
    expect(visitLengthMs(6 * 60_000, config)).toBe(0);
    expect(worldAccess({ ...base, config, usedMs: 6 * 60_000 })).toEqual({ open: false, reason: 'rested' });
    expect(worldAccess({ ...base, config, usedMs: 5 * 60_000 })).toEqual({ open: true });
    expect(addUsage(null, TUESDAY, 10 * 60_000, 10 * 60_000, config).usedMs).toBe(6 * 60_000);
  });

  it('a longer visit lengthens it', () => {
    const config = { ...DEFAULT_WORLD_ACCESS, visitMs: 8 * 60_000 };
    expect(visitLengthMs(0, config)).toBe(8 * 60_000);
    expect(visitLengthMs(8 * 60_000, config)).toBe(8 * 60_000);
  });
});
