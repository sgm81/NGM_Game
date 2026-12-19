import type { Exercise } from '@nubo/shared-types';
import type { ExerciseSource } from './ports';

/**
 * Deterministic "tap the number N" exercise. Option order depends only on the
 * index, so the same index always gives the same exercise. Placeholder until
 * real generators exist (RF19).
 */
export function buildStubExercise(sessionId: string, index: number): Exercise {
  const target = (index % 5) + 1;
  const numbers = [1, 2, 3, 4, 5];
  const rotated = numbers.map((_, i) => numbers[(i + index) % numbers.length]!);
  return {
    id: `${sessionId}-ex-${index}`,
    template: 'stub-tap-number',
    version: 1,
    seed: index,
    prompt: `Toca el número ${target}`,
    skill: 'counting',
    level: 1,
    theme: 'enchanted-forest',
    objectKind: 'mushroom',
    params: { template: 'counting', count: target, objects: [] },
    exposure: { mode: 'visible' },
    options: rotated.map((n) => ({ id: `n${n}`, label: String(n), kind: 'number' as const })),
    solutionOptionId: `n${target}`,
  };
}

export const stubExerciseSource: ExerciseSource = {
  next: async ({ sessionId, index }) => buildStubExercise(sessionId, index),
};
