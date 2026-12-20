import type { ProgressInput } from '@nubo/challenges-engine';
import { earnedMovements } from '@nubo/points-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { summarizeDays } from '../family/calendar';

/**
 * Reduces the stored practice to what a challenge needs. A practice day is a day the family
 * calendar marks «Hecho»: an activity closed that local day (RF10). Stars come from the same ledger
 * rules as the «Estrellas» section (earnings only: spending never subtracts, RF15).
 */
export function progressInputOf(sessions: readonly ActivitySession[], attempts: readonly Attempt[]): ProgressInput {
  const practiceDays = new Set<string>();
  for (const [day, summary] of summarizeDays(sessions, attempts)) if (summary.completedSessions > 0) practiceDays.add(day);
  const starsByDay = new Map<string, number>();
  for (const movement of earnedMovements(attempts, sessions)) {
    if (movement.delta > 0) starsByDay.set(movement.day, (starsByDay.get(movement.day) ?? 0) + movement.delta);
  }
  return { practiceDays, starsByDay };
}
