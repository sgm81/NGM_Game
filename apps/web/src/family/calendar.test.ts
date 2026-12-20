import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addDays,
  dayKey,
  dayStatus,
  firstDayOfUse,
  formatDuration,
  monthGrid,
  shiftMonth,
  summarizeDays,
  weekOf,
} from './calendar';
import { makeAnswers, makeSession } from './fixtures';

const originalTz = process.env.TZ;
beforeAll(() => {
  process.env.TZ = 'Europe/Madrid';
});
afterAll(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe('weeks and months (Monday to Sunday, local time)', () => {
  it('the week starts on Monday', () => {
    // 2026-01-07 is a Wednesday.
    expect(weekOf('2026-01-07')).toEqual([
      '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08', '2026-01-09', '2026-01-10', '2026-01-11',
    ]);
    // A Sunday belongs to the week that began the Monday before; a Monday starts its own.
    expect(weekOf('2026-01-11')[0]).toBe('2026-01-05');
    expect(weekOf('2026-01-12')[0]).toBe('2026-01-12');
  });

  it('a month is padded with the neighbouring months, in rows of Monday to Sunday', () => {
    const rows = monthGrid(2026, 0); // January 2026 starts on Thursday
    expect(rows.every((r) => r.length === 7)).toBe(true);
    expect(rows[0]!.map((c) => c.day)).toEqual([
      '2025-12-29', '2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04',
    ]);
    expect(rows[0]!.map((c) => c.outside)).toEqual([true, true, true, false, false, false, false]);
    expect(rows.at(-1)!.at(-1)!.day).toBe('2026-02-01');
    expect(rows.at(-1)!.map((c) => c.outside)).toEqual([false, false, false, false, false, false, true]);
  });

  it('a month that starts on Monday has no leading filler', () => {
    const rows = monthGrid(2026, 5); // June 2026 starts on Monday
    expect(rows[0]![0]).toEqual({ day: '2026-06-01', outside: false });
  });

  it('February of a leap year has 29 days, each exactly once', () => {
    const days = monthGrid(2028, 1).flat().filter((c) => !c.outside).map((c) => c.day);
    expect(days).toHaveLength(29);
    expect(days.at(-1)).toBe('2028-02-29');
    expect(new Set(days).size).toBe(29);
    expect(monthGrid(2026, 1).flat().filter((c) => !c.outside)).toHaveLength(28);
  });

  it('December to January and back', () => {
    expect(shiftMonth('2026-12-15', 1)).toBe('2027-01-01');
    expect(shiftMonth('2027-01-31', -1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(weekOf('2026-12-31').at(-1)).toBe('2027-01-03');
  });

  it('days do not repeat or vanish when the clocks change', () => {
    // Madrid: 2026-03-29 has 23 hours and 2026-10-25 has 25.
    expect(Array.from({ length: 5 }, (_, i) => addDays('2026-03-27', i))).toEqual([
      '2026-03-27', '2026-03-28', '2026-03-29', '2026-03-30', '2026-03-31',
    ]);
    expect(Array.from({ length: 5 }, (_, i) => addDays('2026-10-23', i))).toEqual([
      '2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27',
    ]);
    expect(weekOf('2026-03-29')).toHaveLength(7);
    expect(weekOf('2026-03-29')[0]).toBe('2026-03-23');
    expect(weekOf('2026-10-25')[0]).toBe('2026-10-19');
    expect(new Set(monthGrid(2026, 9).flat().map((c) => c.day)).size).toBe(monthGrid(2026, 9).flat().length);
  });

  it('works in a far time zone too', () => {
    process.env.TZ = 'Pacific/Auckland';
    try {
      expect(dayKey(new Date('2026-03-01T12:30:00Z'))).toBe('2026-03-02');
      expect(weekOf('2026-04-05')[0]).toBe('2026-03-30'); // DST ends there on 2026-04-05
      expect(addDays('2026-09-26', 2)).toBe('2026-09-28'); // DST starts on 2026-09-27
    } finally {
      process.env.TZ = 'Europe/Madrid';
    }
  });
});

describe('days of practice', () => {
  const sessions = [
    makeSession('s1', { completedAt: '2026-03-02T10:10:00.000Z', activeMs: 600_000 }), // Mon
    makeSession('s2', { completedAt: '2026-03-04T10:10:00.000Z', activeMs: 300_000 }), // Wed, two activities
    makeSession('s3', { completedAt: '2026-03-04T17:10:00.000Z', activeMs: 120_000 }),
    makeSession('s4', { completedAt: null, activeMs: 40_000, updatedAt: '2026-03-05T09:00:00.000Z' }), // Thu, unfinished
    makeSession('s5', { completedAt: null, activeMs: 0, updatedAt: '2026-03-06T09:00:00.000Z' }), // Fri, opened and left
  ];
  const attempts = [
    ...makeAnswers('counting', 1, [true, true, false], { sessionId: 's1', at: '2026-03-02T10:00:00.000Z' }),
    ...makeAnswers('counting', 1, [true, false], { sessionId: 's2', at: '2026-03-04T10:00:00.000Z' }),
    ...makeAnswers('addition', 1, [true], { sessionId: 's3', at: '2026-03-04T17:00:00.000Z' }),
    ...makeAnswers('counting', 1, [false, true], { sessionId: 's4', at: '2026-03-05T08:55:00.000Z' }),
  ];
  const days = summarizeDays(sessions, attempts);

  it('day with one completed activity', () => {
    expect(days.get('2026-03-02')).toEqual({ completedSessions: 1, activeMs: 600_000, attempts: 3, hits: 2 });
  });

  it('two activities on the same day add up and count the day once', () => {
    expect(days.get('2026-03-04')).toEqual({ completedSessions: 2, activeMs: 420_000, attempts: 3, hits: 2 });
    expect(dayStatus('2026-03-04', '2026-03-06', '2026-03-02', days.get('2026-03-04'))).toBe('completed');
  });

  it('an unfinished activity does not complete the day, and one opened and left is not practice', () => {
    expect(days.get('2026-03-05')).toEqual({ completedSessions: 0, activeMs: 40_000, attempts: 2, hits: 1 });
    expect(days.has('2026-03-06')).toBe(false);
    expect(dayStatus('2026-03-05', '2026-03-06', '2026-03-02', days.get('2026-03-05'))).toBe('pending');
  });

  it('pending versus completed, future and before the first use', () => {
    const today = '2026-03-06';
    const first = firstDayOfUse(days, today);
    expect(first).toBe('2026-03-02');
    const status = (k: string) => dayStatus(k, today, first, days.get(k));
    expect(status('2026-03-02')).toBe('completed');
    expect(status('2026-03-03')).toBe('pending'); // no session at all
    expect(status('2026-03-06')).toBe('pending'); // today without a finished activity
    expect(status('2026-03-07')).toBe('future');
    expect(status('2026-02-27')).toBe('before-start');
  });

  it('without any practice today is the first day and pending', () => {
    const none = summarizeDays([], []);
    const first = firstDayOfUse(none, '2026-03-06');
    expect(dayStatus('2026-03-06', '2026-03-06', first, none.get('2026-03-06'))).toBe('pending');
    expect(dayStatus('2026-03-05', '2026-03-06', first, undefined)).toBe('before-start');
  });

  it('a session closed at 23:30 UTC counts in the next local day', () => {
    const late = summarizeDays([makeSession('late', { completedAt: '2026-03-02T23:30:00.000Z' })], []);
    expect([...late.keys()]).toEqual(['2026-03-03']);
  });

  it('answers follow their session; unknown sessions fall back to the submission day; duplicates count once', () => {
    const orphan = makeAnswers('counting', 1, [true], { sessionId: 'gone', at: '2026-03-10T22:30:00.000Z' });
    const dup = [...orphan, ...orphan];
    const result = summarizeDays([], dup);
    expect(result.get('2026-03-10')).toEqual({ completedSessions: 0, activeMs: 0, attempts: 1, hits: 1 });
  });

  it('formats durations', () => {
    expect(formatDuration(600_000)).toBe('10 min');
    expect(formatDuration(380_000)).toBe('6 min 20 s');
    expect(formatDuration(45_000)).toBe('45 s');
    expect(formatDuration(0)).toBe('0 s');
  });
});
