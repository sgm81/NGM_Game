import { deriveState } from '@nubo/adaptive-engine';
import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import type { Purchase } from '@nubo/points-engine';
import type { ActivitySession, AdaptiveState, Attempt } from '@nubo/shared-types';
import { loadCompletedAssessment } from '../activity/adaptive-runtime';
import type { StorageHandle } from '../storage';
import type { SessionHistory } from '../storage/learner-store';
import { wardrobeOf } from '../wardrobe/service';

export interface PanelData {
  state: AdaptiveState;
  sessions: ActivitySession[];
  attempts: Attempt[];
  /** Costume purchases, the spending side of the stars ledger (RF15). */
  purchases: Purchase[];
  /** Answers of the completed initial assessment, as the adaptation receives them (diplomas use the same replay). */
  assessment?: Attempt[];
}

/**
 * Everything the family panel shows, read from the local store and calculated from the attempts
 * (the same way as the adaptation does), so it always agrees with what the child has done (RF10).
 */
export async function loadPanelData(storage: StorageHandle): Promise<PanelData> {
  const attempts = (await storage.repository.loadAttempts(LOCAL_LEARNER_ID)).filter((a) => a.skill);
  const assessment = await loadCompletedAssessment(storage.assessment);
  const history = storage.repository as Partial<SessionHistory>;
  const sessions = history.loadSessions ? await history.loadSessions() : [];
  const purchases = await wardrobeOf(storage).loadPurchases();
  return { state: deriveState(attempts, { assessment }), sessions, attempts, purchases, assessment };
}
