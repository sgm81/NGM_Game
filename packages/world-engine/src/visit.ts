import { WORLD_WIND_DOWN_MS, worldLimits, type DayKey, type WorldAccessConfig } from './access';

/** Length of the visit that starts now: a full visit, or what is left of the day. */
export function visitLengthMs(usedMs: number, config?: Pick<WorldAccessConfig, 'visitMs'>): number {
  const { sessionMs, dailyMs } = worldLimits(config);
  return Math.min(sessionMs, Math.max(0, dailyMs - Math.max(0, usedMs)));
}

export type VisitPhase = 'playing' | 'winding-down' | 'over';

export interface VisitState {
  elapsedMs: number;
  remainingMs: number;
  phase: VisitPhase;
}

/** Where a visit is. Wall-clock time: a hidden tab does not stop it, and a clock going back does not rewind it. */
export function visitState(startedAtMs: number, lengthMs: number, nowMs: number): VisitState {
  const elapsedMs = Math.min(lengthMs, Math.max(0, nowMs - startedAtMs));
  const remainingMs = lengthMs - elapsedMs;
  const phase: VisitPhase = remainingMs <= 0 ? 'over' : remainingMs <= WORLD_WIND_DOWN_MS ? 'winding-down' : 'playing';
  return { elapsedMs, remainingMs, phase };
}

/** Time spent in the world on one day. */
export interface WorldUsage {
  day: DayKey;
  usedMs: number;
}

/** What has been used today: usage of another day counts as nothing. */
export function usedToday(usage: WorldUsage | null | undefined, today: DayKey): number {
  if (!usage || usage.day !== today) return 0;
  return Number.isFinite(usage.usedMs) ? Math.max(0, usage.usedMs) : 0;
}

/** Adds the time of a visit to today's usage; a visit is never charged for more than its length. */
export function addUsage(usage: WorldUsage | null | undefined, today: DayKey, spentMs: number, lengthMs: number, config?: Pick<WorldAccessConfig, 'visitMs'>): WorldUsage {
  const spent = Math.min(lengthMs, Math.max(0, Number.isFinite(spentMs) ? spentMs : 0));
  return { day: today, usedMs: Math.min(worldLimits(config).dailyMs, usedToday(usage, today) + Math.round(spent)) };
}
