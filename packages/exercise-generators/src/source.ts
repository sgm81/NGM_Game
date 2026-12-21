import type { ExerciseSource } from '@nubo/exercise-engine';
import type { Exercise, ExerciseLevel, Skill } from '@nubo/shared-types';
import { combinationKey, generateExercise } from './generate';

/** Order in which the skills take turns. The adaptation decides the level of each turn. */
export const SKILL_ROTATION: readonly Skill[] = ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'];

/** Number of previous exercises whose combinations must not repeat (D6). */
export const NON_REPETITION_WINDOW = 5;

const MAX_CACHED_SESSIONS = 4;

export interface GeneratedSourceOptions {
  /** Skills that take turns by position. Defaults to all of them; the initial assessment leaves shapes out. */
  rotation?: readonly Skill[];
  startLevel?: Partial<Record<Skill, ExerciseLevel>>;
  /** Level to practise in the turn of a skill. Replaces the fixed start level (adaptation, D5). */
  selectLevel?: (skill: Skill) => ExerciseLevel;
  /**
   * Objective to practise in the turn of a skill. Unlike `selectLevel` it may name another skill,
   * which is how a prerequisite is recovered. Takes precedence over `selectLevel`.
   */
  selectObjective?: (turnSkill: Skill) => { skill: Skill; level: ExerciseLevel };
  /** Combination keys of the latest exercises of the session. Replaces the stateless regeneration (D5). */
  recentComboKeys?: (sessionId: string) => readonly string[];
  /** Practice: lets some exercises show their stimulus only briefly (RF21). Off for the initial assessment. */
  brief?: boolean;
}

/**
 * Exercise source backed by the generators. The skill is chosen by
 * `index % rotation length`. Non-repetition keeps no history: the previous exercises of the
 * session are regenerated deterministically (and memoized per session).
 */
export function createGeneratedExerciseSource(
  options: GeneratedSourceOptions = {},
): ExerciseSource {
  const startLevel: Record<Skill, ExerciseLevel> = {
    counting: 1,
    comparison: 1,
    addition: 1,
    shapes: 1,
    series: 1,
    letters: 1,
    sounds: 1,
    ...options.startLevel,
  };
  const rotation = options.rotation ?? SKILL_ROTATION;
  const adaptive = Boolean(options.selectLevel || options.selectObjective || options.recentComboKeys);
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
      const skill = rotation[i % rotation.length]!;
      list.push(
        generateExercise(skill, startLevel[skill], sessionId, i, {
          brief: options.brief,
          reject: (candidate) => recent.has(combinationKey(candidate)),
        }),
      );
    }
    return list[index]!;
  }

  /** Adaptive mode: level and recent combinations come from outside, nothing is regenerated. */
  function adaptiveExercise(sessionId: string, index: number): Exercise {
    const turn = rotation[index % rotation.length]!;
    const chosen = options.selectObjective?.(turn) ?? {
      skill: turn,
      level: options.selectLevel?.(turn) ?? startLevel[turn],
    };
    const recent = new Set((options.recentComboKeys?.(sessionId) ?? []).slice(-NON_REPETITION_WINDOW));
    return generateExercise(chosen.skill, chosen.level, sessionId, index, {
      brief: options.brief,
      reject: (candidate) => recent.has(combinationKey(candidate)),
    });
  }

  return {
    next: async ({ sessionId, index }) =>
      adaptive ? adaptiveExercise(sessionId, index) : exerciseAt(sessionId, index),
  };
}
