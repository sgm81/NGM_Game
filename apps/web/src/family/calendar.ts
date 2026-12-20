import type { ActivitySession, Attempt } from '@nubo/shared-types';

/** Calendar day in the device's local time, as `YYYY-MM-DD`. Days are never computed by adding milliseconds. */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local midnight of a day key. */
export function parseDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

/** The day `n` calendar days away (n may be negative). Safe across daylight-saving changes. */
export function addDays(key: DayKey, n: number): DayKey {
  const d = parseDayKey(key);
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** 0 for Monday … 6 for Sunday. */
export function weekdayIndex(key: DayKey): number {
  return (parseDayKey(key).getDay() + 6) % 7;
}

/** Monday to Sunday of the week that holds the day. */
export function weekOf(key: DayKey): DayKey[] {
  const monday = addDays(key, -weekdayIndex(key));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export interface MonthCell {
  day: DayKey;
  /** Belongs to the previous or next month (filler to complete the Monday–Sunday rows). */
  outside: boolean;
}

/** Rows of seven days, Monday first, for a month (`month` is 0-based). */
export function monthGrid(year: number, month: number): MonthCell[][] {
  const first = dayKey(new Date(year, month, 1));
  const last = dayKey(new Date(year, month + 1, 0));
  const start = addDays(first, -weekdayIndex(first));
  const rows: MonthCell[][] = [];
  for (let cursor = start; cursor <= last || rows.length === 0; cursor = addDays(cursor, 7)) {
    rows.push(
      Array.from({ length: 7 }, (_, i) => {
        const day = addDays(cursor, i);
        return { day, outside: day.slice(0, 7) !== first.slice(0, 7) };
      }),
    );
  }
  return rows;
}

/** First day of the month shifted by `delta` months. */
export function shiftMonth(key: DayKey, delta: number): DayKey {
  const d = parseDayKey(key);
  return dayKey(new Date(d.getFullYear(), d.getMonth() + delta, 1));
}

export interface DaySummary {
  completedSessions: number;
  /** Active time of every practice session of the day, in milliseconds. */
  activeMs: number;
  attempts: number;
  hits: number;
}

export type DayStatus = 'completed' | 'pending' | 'future' | 'before-start';

/** Day a session counts in: when it closed, or when it was last updated if it is still open. */
export function sessionDay(session: ActivitySession): DayKey {
  return dayKey(new Date(session.completedAt ?? session.updatedAt));
}

const isHit = (a: Attempt) => a.result === 'correct' && a.firstTryUnaided;

/** Totals per local day. An attempt counts in the day of its session, or of its submission if the session is unknown. */
export function summarizeDays(
  sessions: readonly ActivitySession[],
  attempts: readonly Attempt[],
): Map<DayKey, DaySummary> {
  const days = new Map<DayKey, DaySummary>();
  const get = (key: DayKey) => {
    let summary = days.get(key);
    if (!summary) days.set(key, (summary = { completedSessions: 0, activeMs: 0, attempts: 0, hits: 0 }));
    return summary;
  };
  const dayOfSession = new Map<string, DayKey>();
  for (const session of sessions) {
    // An activity opened and left before any time or answer left no practice to show.
    if (session.status !== 'completed' && session.activeMs === 0 && session.attemptCount === 0) continue;
    const key = sessionDay(session);
    dayOfSession.set(session.id, key);
    const summary = get(key);
    summary.activeMs += session.activeMs;
    if (session.status === 'completed') summary.completedSessions += 1;
  }
  const seen = new Set<string>();
  for (const attempt of attempts) {
    if (seen.has(attempt.id)) continue;
    seen.add(attempt.id);
    const summary = get(dayOfSession.get(attempt.sessionId) ?? dayKey(new Date(attempt.submittedAt)));
    summary.attempts += 1;
    if (isHit(attempt)) summary.hits += 1;
  }
  return days;
}

/** First day with any practice, or `today` when there is none. Earlier days are not "pending". */
export function firstDayOfUse(days: ReadonlyMap<DayKey, DaySummary>, today: DayKey): DayKey {
  return [...days.keys(), today].sort()[0]!;
}

/**
 * Completed: at least one finished activity. Pending: today or earlier, not before the first day of
 * use, and without a finished activity (there is no schedule to configure yet, RF11).
 */
export function dayStatus(
  key: DayKey,
  today: DayKey,
  firstDay: DayKey,
  summary: DaySummary | undefined,
): DayStatus {
  if (summary && summary.completedSessions > 0) return 'completed';
  if (key > today) return 'future';
  if (key < firstDay) return 'before-start';
  return 'pending';
}

/** "6 min 20 s", "45 s" or "0 s". */
export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes === 0) return `${seconds} s`;
  return seconds === 0 ? `${minutes} min` : `${minutes} min ${seconds} s`;
}
