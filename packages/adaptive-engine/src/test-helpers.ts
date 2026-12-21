import type { Attempt, ExerciseLevel, Skill } from '@nubo/shared-types';
import { SKILLS } from './objectives';

let counter = 0;

/** Builds attempts with increasing timestamps, for tests. */
export function makeAttempts(
  skill: Skill,
  level: ExerciseLevel,
  results: boolean[],
  options: { sessionId?: string; startOrder?: number; startSecond?: number; turn?: Skill } = {},
): Attempt[] {
  const sessionId = options.sessionId ?? 's1';
  return results.map((ok, i) => {
    // With `turn`, the attempt is answered in that skill's turn (positions 1, 2, 3, 4… rotate by skill).
    const turnIndex = SKILLS.indexOf(options.turn ?? skill);
    const order = options.turn
      ? ((options.startOrder ?? 1) - 1 + i) * SKILLS.length + turnIndex + 1
      : (options.startOrder ?? 1) + i;
    const second = (options.startSecond ?? 0) + i;
    return {
      id: `${sessionId}-${skill}-${level}-${++counter}`,
      learnerId: 'local',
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
      activeMsAtSubmit: second * 1000,
      submittedAt: new Date(Date.UTC(2026, 0, 1, 10, 0, second)).toISOString(),
    };
  });
}

/** `n` correct answers followed by `5 - n` wrong ones. */
export const window5 = (correct: number): boolean[] =>
  Array.from({ length: 5 }, (_, i) => i < correct);
