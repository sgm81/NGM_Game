import {
  RULE_V1,
  applyAttempt,
  deriveState,
  nextObjective,
  parseObjective,
} from '@nubo/adaptive-engine';
import { LOCAL_LEARNER_ID, type ExerciseSource, type SessionRepository } from '@nubo/exercise-engine';
import { createGeneratedExerciseSource } from '@nubo/exercise-generators';
import type { ActivitySession, AdaptiveState, Attempt, LearnerProgress, Skill } from '@nubo/shared-types';
import type { LearnerStore } from '../storage/learner-store';

export const NON_REPETITION = 5;

/** Progress as it is stored: the adaptive state plus learner, rule version and time. */
export function toProgress(state: AdaptiveState, updatedAt: string, learnerId = LOCAL_LEARNER_ID): LearnerProgress {
  return { learnerId, ruleVersion: RULE_V1.version, ...structuredClone(state), updatedAt };
}

/**
 * Reads the learner's attempts, derives the state and, when the stored progress is
 * missing or was computed with another rule version, stores the recalculated one (D7).
 */
export async function loadAdaptiveHistory(
  store: LearnerStore,
  now: () => Date = () => new Date(),
  assessmentStore?: SessionRepository & LearnerStore,
) {
  const attempts = (await store.loadAttempts(LOCAL_LEARNER_ID)).filter((a) => a.skill);
  const assessment = await loadCompletedAssessment(assessmentStore);
  const state = deriveState(attempts, { assessment });
  const saved = await store.loadProgress(LOCAL_LEARNER_ID);
  if (!saved || saved.ruleVersion !== RULE_V1.version) {
    await store.saveProgress(toProgress(state, now().toISOString()));
  }
  return { attempts, assessment, state };
}

/** Answers of the initial assessment, only once it is completed: an unfinished one places nothing (D3). */
export async function loadCompletedAssessment(
  store?: SessionRepository & LearnerStore,
): Promise<Attempt[]> {
  if (!store) return [];
  const session = await store.loadActive();
  if (session?.status !== 'completed') return [];
  return (await store.loadAttempts(LOCAL_LEARNER_ID)).filter((a) => a.skill);
}

export interface AdaptiveRuntime {
  /** Repository to give the engine: records attempts and keeps the adaptation up to date. */
  repository: SessionRepository;
  exerciseSource: ExerciseSource;
  getState(): AdaptiveState;
}

/**
 * Connects the adaptation to one learner (D6): every recorded attempt is applied to the
 * state, so a decision taken mid-activity changes the next exercise of that skill. Progress
 * is stored when a window closes and when an activity ends.
 */
export function createAdaptiveRuntime(
  store: SessionRepository & LearnerStore,
  history: { attempts: Attempt[]; assessment?: Attempt[]; state: AdaptiveState },
  now: () => Date = () => new Date(),
): AdaptiveRuntime {
  let state = history.state;
  const attempts = [...history.attempts];
  const assessment = history.assessment ?? [];
  const known = new Set(attempts.map((a) => a.id));

  const saveProgress = (derived: AdaptiveState) =>
    store.saveProgress(toProgress(derived, now().toISOString())).catch(() => undefined);

  const repository: SessionRepository = {
    saveSession: async (session: ActivitySession) => {
      await store.saveSession(session);
      // At the end of an activity the saved progress equals a full recalculation.
      if (session.status === 'completed') {
        state = deriveState(attempts, { assessment });
        await saveProgress(state);
      }
    },
    loadActive: () => store.loadActive(),
    recordAttempt: async (attempt: Attempt) => {
      if (!known.has(attempt.id)) {
        known.add(attempt.id);
        attempts.push(attempt);
        const before = state.decisions.length;
        state = applyAttempt(state, attempt);
        if (state.decisions.length > before) void saveProgress(state);
      }
      await store.recordAttempt(attempt);
    },
  };

  const exerciseSource = createGeneratedExerciseSource({
    // Practice may ask for memory (brief exposure, RF21); the initial assessment never does.
    brief: true,
    selectObjective: (turn: Skill) => parseObjective(nextObjective(state, turn)),
    recentComboKeys: (sessionId) =>
      attempts
        .filter((a) => a.sessionId === sessionId)
        .sort((a, b) => a.order - b.order)
        .slice(-NON_REPETITION)
        .map((a) => a.comboKey),
  });

  return { repository, exerciseSource, getState: () => state };
}
