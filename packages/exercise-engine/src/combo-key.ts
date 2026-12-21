import type { Exercise } from '@nubo/shared-types';

/** Learner id used while there is a single local learner (RF01 comes later). */
export const LOCAL_LEARNER_ID = 'local';

/** Combination used to avoid close repetitions: template, level and values. */
export function comboKeyOf(exercise: Exercise): string {
  const p = exercise.params;
  const values: Array<string | number> =
    p.template === 'counting'
      ? [p.count]
      : p.template === 'comparison'
        ? [p.left, p.right]
        : p.template === 'addition' || p.template === 'subtraction'
          ? [p.a, p.b]
          : p.template === 'series'
            ? [p.task, p.pattern, p.attribute, ...p.sequence.map((s) => `${s.kind}/${s.color}`)]
            : [p.task, p.model?.kind ?? p.target ?? '', ...p.shapes.map((s) => s.kind)];
  return `${p.template}:${exercise.level}:${values.join(',')}`;
}
