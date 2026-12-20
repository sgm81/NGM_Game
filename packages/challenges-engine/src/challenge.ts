import type { DayKey } from './days';
import type { Challenge, ProgressInput } from './types';

export type ChallengeStatus = 'active' | 'completed' | 'expired' | 'cancelled';

export interface ChallengeState {
  status: ChallengeStatus;
  /** Raw progress, capped at the target. */
  progress: number;
  target: number;
  /** First day on which the target was reached, for completed challenges. */
  completedDay: DayKey | null;
}

function amountOn(challenge: Challenge, input: ProgressInput, day: DayKey): number {
  if (challenge.kind === 'days') return input.practiceDays.has(day) ? 1 : 0;
  return input.starsByDay.get(day) ?? 0;
}

/** Days that can count: from the creation day to the deadline or today, whichever comes first (both inclusive). */
function lastCountingDay(challenge: Challenge, today: DayKey): DayKey {
  return challenge.deadline !== null && challenge.deadline < today ? challenge.deadline : today;
}

/**
 * Progress, status and completion day of a challenge as of `today` (an injected local day).
 * Everything is derived from the data, so a reload or a repeated save gives the same answer. A
 * practice day counts once however many activities were completed in it.
 */
export function challengeState(challenge: Challenge, input: ProgressInput, today: DayKey): ChallengeState {
  const candidates = new Set<DayKey>();
  if (challenge.kind === 'days') for (const day of input.practiceDays) candidates.add(day);
  else for (const day of input.starsByDay.keys()) candidates.add(day);
  const last = lastCountingDay(challenge, today);

  let total = 0;
  let completedDay: DayKey | null = null;
  for (const day of [...candidates].sort()) {
    if (day < challenge.startDay || day > last) continue;
    total += amountOn(challenge, input, day);
    if (completedDay === null && total >= challenge.target) completedDay = day;
  }
  const progress = Math.min(total, challenge.target);
  const base = { progress, target: challenge.target, completedDay };
  if (challenge.cancelledAt !== null) return { ...base, status: 'cancelled' };
  if (completedDay !== null) return { ...base, status: 'completed' };
  if (challenge.deadline !== null && today > challenge.deadline) return { ...base, status: 'expired' };
  return { ...base, status: 'active' };
}

/** Whether the adult can still edit or cancel it. */
export const isOpen = (state: ChallengeState) => state.status === 'active';

/** Display order: active first, then done, expired, cancelled; newest first inside each group. */
const GROUP: Record<ChallengeStatus, number> = { active: 0, completed: 1, expired: 2, cancelled: 3 };

export function sortChallenges<T extends { challenge: Challenge; state: ChallengeState }>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) =>
      GROUP[a.state.status] - GROUP[b.state.status] ||
      (a.challenge.createdAt < b.challenge.createdAt ? 1 : a.challenge.createdAt > b.challenge.createdAt ? -1 : a.challenge.id < b.challenge.id ? 1 : -1),
  );
}

/** Reached and not yet celebrated: the child should see the celebration. */
export function pendingCelebrations<T extends { challenge: Challenge; state: ChallengeState }>(items: readonly T[]): T[] {
  return sortChallenges(items).filter((i) => i.state.status === 'completed' && i.challenge.celebratedAt === null);
}

/** The active challenge shown to the child: the one closest to done, then the newest. */
export function activeChallenge<T extends { challenge: Challenge; state: ChallengeState }>(items: readonly T[]): T | null {
  const active = items.filter((i) => i.state.status === 'active');
  active.sort(
    (a, b) =>
      b.state.progress / b.state.target - a.state.progress / a.state.target ||
      (a.challenge.createdAt < b.challenge.createdAt ? 1 : -1),
  );
  return active[0] ?? null;
}
