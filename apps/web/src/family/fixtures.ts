import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import type { ActivitySession, Attempt, Skill } from '@nubo/shared-types';

let n = 0;

export function makeSession(
  id: string,
  patch: Partial<ActivitySession> & { completedAt?: string | null } = {},
): ActivitySession {
  const completedAt = patch.completedAt === undefined ? '2026-03-02T10:10:00.000Z' : patch.completedAt;
  return {
    id,
    status: completedAt ? 'completed' : 'in_progress',
    activeMs: completedAt ? 600_000 : 0,
    currentExercise: null,
    phase: null,
    exercisesPresented: 0,
    attemptCount: 0,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: '2026-03-02T10:00:00.000Z',
    updatedAt: completedAt ?? '2026-03-02T10:05:00.000Z',
    ...patch,
    completedAt,
  };
}

/** Practice answers in a session, one per entry of `results` (true = hit), a second apart. */
export function makeAnswers(
  skill: Skill,
  level: 1 | 2,
  results: boolean[],
  options: { sessionId?: string; at?: string; startOrder?: number } = {},
): Attempt[] {
  const sessionId = options.sessionId ?? 's1';
  const base = Date.parse(options.at ?? '2026-03-02T10:00:00.000Z');
  return results.map((ok, i) => {
    const order = (options.startOrder ?? 1) + i;
    return {
      id: `fx-${++n}`,
      learnerId: LOCAL_LEARNER_ID,
      sessionId,
      exerciseId: `${sessionId}-ex-${order}`,
      skill,
      level,
      template: skill,
      comboKey: `${skill}:${level}:${order}`,
      answerOptionId: 'n1',
      result: ok ? 'correct' : 'incorrect',
      firstTryUnaided: true,
      order,
      activeMsAtSubmit: order * 1000,
      submittedAt: new Date(base + i * 1000).toISOString(),
    };
  });
}
