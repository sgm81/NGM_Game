import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { buildFromSeed, generateValidated, MAX_ATTEMPTS } from './generate';
import { attemptSeed } from './prng';
import { validateExercise } from './validate';

/** Same exercise with two objects on top of each other. */
function overlapped(exercise: Exercise): Exercise {
  return {
    ...exercise,
    params: {
      template: 'counting',
      count: 2,
      objects: [
        { x: 0.5, y: 0.5 },
        { x: 0.5, y: 0.5 },
      ],
    },
    solutionOptionId: 'n2',
    options: [1, 2, 3, 4].map((n) => ({ id: `n${n}`, label: String(n), kind: 'number' as const })),
  };
}

describe('regeneration (RF19)', () => {
  it('Una variante inválida no llega al niño', () => {
    const attempts: number[] = [];
    const exercise = generateValidated({
      sessionId: 's',
      index: 0,
      build: (attempt, seed) => {
        attempts.push(attempt);
        const e = buildFromSeed('counting', 1, { id: 's-ex-0', seed });
        // The seed of attempt 0 is forced to produce an overlapped layout.
        return attempt === 0 && e ? overlapped(e) : e;
      },
    });
    expect(attempts.slice(0, 2)).toEqual([0, 1]);
    expect(validateExercise(exercise)).toEqual([]);
    expect(exercise.seed).toBe(attemptSeed('s', 0, 1));
  });

  it('skips variants that cannot be laid out (null)', () => {
    const exercise = generateValidated({
      sessionId: 's',
      index: 3,
      build: (attempt, seed) =>
        attempt < 3 ? null : buildFromSeed('addition', 2, { id: 'x', seed }),
    });
    expect(exercise.seed).toBe(attemptSeed('s', 3, 3));
  });

  it('throws after the maximum attempts when nothing is valid', () => {
    expect(() =>
      generateValidated({ sessionId: 's', index: 0, build: () => null }),
    ).toThrow(String(MAX_ATTEMPTS));
  });
});
