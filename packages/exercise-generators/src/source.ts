import type { ExerciseSource } from '@nubo/exercise-engine';
import type { Exercise, ExerciseLevel, Skill } from '@nubo/shared-types';
import { combinationKey, generateExercise } from './generate';

/** Order in which skills rotate until adaptation exists (D7, RF06 later). */
export const SKILL_ROTATION: readonly Skill[] = ['counting', 'comparison', 'addition'];

/** Number of previous exercises whose combinations must not repeat (D6). */
export const NON_REPETITION_WINDOW = 5;

const MAX_CACHED_SESSIONS = 4;

export interface GeneratedSourceOptions {
  startLevel?: Partial<Record<Skill, ExerciseLevel>>;
}

/**
 * Exercise source backed by the generators. The skill is chosen by
 * `index % 3`. Non-repetition keeps no history: the previous exercises of the
 * session are regenerated deterministically (and memoized per session).
 */
export function createGeneratedExerciseSource(
  options: GeneratedSourceOptions = {},
): ExerciseSource {
  const startLevel: Record<Skill, ExerciseLevel> = {
    counting: 1,
    comparison: 1,
    addition: 1,
    ...options.startLevel,
  };
  const cache = new Map<string, Exercise[]>();

  function sessionExercises(sessionId: string): Exercise[] {
    let list = cache.get(sessionId);
    if (!list) {
      list = [];
      cache.set(sessionId, list);
      while (cache.size > MAX_CACHED_SESSIONS) cache.delete(cache.keys().next().value!);
    }
    return list;
  }

  function exerciseAt(sessionId: string, index: number): Exercise {
    const list = sessionExercises(sessionId);
    // Always computed from 0 so that the result never depends on how the
    // session was reached (fresh start or reload).
    for (let i = list.length; i <= index; i++) {
      const recent = new Set(list.slice(-NON_REPETITION_WINDOW).map(combinationKey));
      const skill = SKILL_ROTATION[i % SKILL_ROTATION.length]!;
      list.push(
        generateExercise(skill, startLevel[skill], sessionId, i, {
          reject: (candidate) => recent.has(combinationKey(candidate)),
        }),
      );
    }
    return list[index]!;
  }

  return {
    next: async ({ sessionId, index }) => exerciseAt(sessionId, index),
  };
}
