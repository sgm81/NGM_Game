import { ASSESSMENT_SKILLS, assessmentLevel, deriveState } from '@nubo/adaptive-engine';
import type { ExerciseSource, SessionRepository } from '@nubo/exercise-engine';
import { NON_REPETITION_WINDOW, createGeneratedExerciseSource } from '@nubo/exercise-generators';
import type { ActivitySession, Attempt, Skill } from '@nubo/shared-types';
import type { LearnerStore } from '../storage/learner-store';
import { toProgress } from './adaptive-runtime';

export interface AssessmentRuntime {
  /** Repository to give the engine: records the answers apart from practice and stores the progress at the end. */
  repository: SessionRepository;
  exerciseSource: ExerciseSource;
  /** Answers given so far, in memory (also the ones read from storage after a reload). */
  answers(): readonly Attempt[];
}

/**
 * Connects the initial assessment to one learner (design D5): the level of each question follows
 * the staircase over the answers already given, and when the session completes the progress
 * stored includes the placement.
 */
export function createAssessmentRuntime(
  store: SessionRepository & LearnerStore,
  history: { attempts: Attempt[] },
  now: () => Date = () => new Date(),
): AssessmentRuntime {
  const answers = [...history.attempts];
  const known = new Set(answers.map((a) => a.id));

  const repository: SessionRepository = {
    saveSession: async (session: ActivitySession) => {
      await store.saveSession(session);
      if (session.status === 'completed') {
        const state = deriveState([], { assessment: answers });
        await store.saveProgress(toProgress(state, now().toISOString())).catch(() => undefined);
      }
    },
    loadActive: () => store.loadActive(),
    recordAttempt: async (attempt: Attempt) => {
      if (!known.has(attempt.id)) {
        known.add(attempt.id);
        answers.push(attempt);
      }
      await store.recordAttempt(attempt);
    },
  };

  const exerciseSource = createGeneratedExerciseSource({
    rotation: ASSESSMENT_SKILLS,
    selectObjective: (turn: Skill) => ({ skill: turn, level: assessmentLevel(answers, turn) }),
    recentComboKeys: (sessionId) =>
      answers
        .filter((a) => a.sessionId === sessionId)
        .sort((a, b) => a.order - b.order)
        .slice(-NON_REPETITION_WINDOW)
        .map((a) => a.comboKey),
  });

  return { repository, exerciseSource, answers: () => answers };
}
