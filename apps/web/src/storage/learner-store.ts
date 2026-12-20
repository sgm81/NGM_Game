import type { ActivitySession, Attempt, LearnerProgress } from '@nubo/shared-types';

/** What the adaptation needs from storage: the learner's attempts and the progress derived from them. */
export interface LearnerStore {
  /** All stored attempts of a learner (attempts saved before version 2 have no learner and are not included). */
  loadAttempts(learnerId: string): Promise<Attempt[]>;
  loadProgress(learnerId: string): Promise<LearnerProgress | null>;
  saveProgress(progress: LearnerProgress): Promise<void>;
}

/** Practice sessions of the device, for the family panel's calendar (RF09). Read only. */
export interface SessionHistory {
  loadSessions(): Promise<ActivitySession[]>;
}
