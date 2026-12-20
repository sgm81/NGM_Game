import type { DayKey } from './days';

export type ChallengeKind = 'days' | 'stars';

/** A challenge the adult set (RF13). Status and progress are derived, never stored. */
export interface Challenge {
  id: string;
  learnerId: string;
  kind: ChallengeKind;
  /** Days of practice, or stars earned, to reach. */
  target: number;
  /** What the child sees and hears. */
  message: string;
  /** Day it was created: counting starts here (inclusive). */
  startDay: DayKey;
  /** Last day it counts (inclusive), or null for no deadline. */
  deadline: DayKey | null;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  /** When the child saw the celebration after reaching it. */
  celebratedAt: string | null;
}

/** A motivational message with a validity window (RF14). */
export interface Message {
  id: string;
  learnerId: string;
  text: string;
  /** First day it is shown (inclusive). */
  startDay: DayKey;
  /** Last day it is shown (inclusive). */
  endDay: DayKey;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

/** What the app reduces its stored data to, so this module needs no calendar or ledger of its own. */
export interface ProgressInput {
  /** Local days on which an activity was completed (the family calendar's «Hecho»). A set: a day counts once. */
  practiceDays: ReadonlySet<DayKey>;
  /** Stars earned per local day (positive ledger movements only: spending never subtracts). */
  starsByDay: ReadonlyMap<DayKey, number>;
}
