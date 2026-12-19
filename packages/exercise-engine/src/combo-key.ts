import type { Exercise } from '@nubo/shared-types';

/** Learner id used while there is a single local learner (RF01 comes later). */
export const LOCAL_LEARNER_ID = 'local';

/** Combination used to avoid close repetitions: template, level and values. */
export function comboKeyOf(exercise: Exercise): string {
  const p = exercise.params;
  const values =
    p.template === 'counting'
      ? [p.count]
      : p.template === 'comparison'
        ? [p.left, p.right]
        : [p.a, p.b];
  return `${p.template}:${exercise.level}:${values.join(',')}`;
}
