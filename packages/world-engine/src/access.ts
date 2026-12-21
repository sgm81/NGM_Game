/** Local calendar day as `YYYY-MM-DD` (the same shape the family calendar uses). */
export type DayKey = string;

/** 0 = Monday … 6 = Sunday, as in the family calendar. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const ALL_WEEKDAYS: readonly Weekday[] = [0, 1, 2, 3, 4, 5, 6];

/**
 * How the virtual world opens (RF17). Defined here and passed in by the app, so that a later
 * family-settings change (RF11, «días de acceso al mundo virtual») only has to store and supply it.
 */
export interface WorldAccessConfig {
  /** Open only on days with a completed activity. */
  requireActivity: boolean;
  /** Days of the week on which the world may open. */
  days: readonly Weekday[];
  /** Longest single visit in ms (family settings, RF11). Absent: `WORLD_SESSION_MS`. The day's limit is twice this. */
  visitMs?: number;
}

export const DEFAULT_WORLD_ACCESS: WorldAccessConfig = { requireActivity: true, days: ALL_WEEKDAYS };

// Product decision, pending pedagogical review (RF17): how long the child may stay.
/** Longest single visit. */
export const WORLD_SESSION_MS = 5 * 60_000;
/** Most time per day the world offers, over any number of visits. */
export const WORLD_DAILY_MS = 10 * 60_000;
/** The last stretch of a visit in which the child is told, calmly, that it is ending. */
export const WORLD_WIND_DOWN_MS = 30_000;

/** The longest visit and the most time per day that a configuration allows. Without `visitMs` they are the defaults. */
export function worldLimits(config?: Pick<WorldAccessConfig, 'visitMs'>): { sessionMs: number; dailyMs: number } {
  const visit = config?.visitMs;
  if (visit === undefined || !Number.isFinite(visit) || visit <= 0) return { sessionMs: WORLD_SESSION_MS, dailyMs: WORLD_DAILY_MS };
  return { sessionMs: visit, dailyMs: visit * 2 };
}

export type WorldClosedReason = 'day-closed' | 'needs-activity' | 'rested';
export type WorldAccess = { open: true } | { open: false; reason: WorldClosedReason };

export interface WorldAccessInput {
  config: WorldAccessConfig;
  /** The local day today; the clock is read by the caller, never here. */
  today: DayKey;
  /** Days with a completed activity. */
  practiceDays: ReadonlySet<DayKey>;
  /** Time already spent in the world today. */
  usedMs: number;
}

export function weekdayOf(day: DayKey): Weekday {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return ((new Date(y, m - 1, d).getDay() + 6) % 7) as Weekday;
}

/** Is the world open now, and if not, why. Order: day not allowed, no activity yet, time of the day used up. */
export function worldAccess({ config, today, practiceDays, usedMs }: WorldAccessInput): WorldAccess {
  if (!config.days.includes(weekdayOf(today))) return { open: false, reason: 'day-closed' };
  if (config.requireActivity && !practiceDays.has(today)) return { open: false, reason: 'needs-activity' };
  if (usedMs >= worldLimits(config).dailyMs) return { open: false, reason: 'rested' };
  return { open: true };
}
