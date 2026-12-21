import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { addDays, summarizeDays, type DayKey } from './calendar';

/** The last seven local days, today included (RF11, «Avisos de resultados»). */
export interface WeeklySummary {
  from: DayKey;
  to: DayKey;
  /** Activities completed in the period. */
  activities: number;
  /** Days with at least one completed activity. */
  practiceDays: number;
  /** Answers given and hits on the first try, as the calendar counts them. */
  answers: number;
  hits: number;
}

export const SUMMARY_DAYS = 7;

/** Calculated from the stored practice with the day passed in: the clock is read by the caller. */
export function weeklySummary(sessions: readonly ActivitySession[], attempts: readonly Attempt[], today: DayKey): WeeklySummary {
  const from = addDays(today, -(SUMMARY_DAYS - 1));
  const summary: WeeklySummary = { from, to: today, activities: 0, practiceDays: 0, answers: 0, hits: 0 };
  for (const [day, s] of summarizeDays(sessions, attempts)) {
    if (day < from || day > today) continue;
    summary.activities += s.completedSessions;
    if (s.completedSessions > 0) summary.practiceDays += 1;
    summary.answers += s.attempts;
    summary.hits += s.hits;
  }
  return summary;
}
