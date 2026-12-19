import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { overlappingPairs } from './layout';
import { validateExercise } from './validate';

const base = (): Exercise => generateExercise('counting', 1, 'v', 0);

describe('validators (D5)', () => {
  it('accepts a generated exercise', () => {
    expect(validateExercise(base())).toEqual([]);
  });

  it('detects a hand-made overlapping layout', () => {
    const exercise = base();
    const count = exercise.params.template === 'counting' ? exercise.params.count : 0;
    expect(count).toBeGreaterThan(0);
    const bad: Exercise = {
      ...exercise,
      params: {
        template: 'counting',
        count: 2,
        objects: [
          { x: 0.5, y: 0.5 },
          { x: 0.51, y: 0.5 },
        ],
      },
      solutionOptionId: 'n2',
      options: [1, 2, 3, 4].map((n) => ({ id: `n${n}`, label: String(n), kind: 'number' as const })),
    };
    expect(overlappingPairs([{ x: 0.5, y: 0.5 }, { x: 0.51, y: 0.5 }])).toEqual([[0, 1]]);
    expect(validateExercise(bad)).toContain('objects overlap');
  });

  it('detects an object outside the margins', () => {
    const exercise = base();
    const bad: Exercise = {
      ...exercise,
      params: { template: 'counting', count: 1, objects: [{ x: 0.001, y: 0.5 }] },
      solutionOptionId: 'n1',
      options: [1, 2, 3, 4].map((n) => ({ id: `n${n}`, label: String(n), kind: 'number' as const })),
    };
    expect(validateExercise(bad)).toContain('an object is outside its area or margins');
  });

  it('detects a duplicated option', () => {
    const exercise = base();
    const options = exercise.options.map((o, i) => (i === 0 ? { ...exercise.options[1]! } : o));
    expect(validateExercise({ ...exercise, options })).toContain('options are not distinct');
  });

  it('detects options out of range, a wrong solution and a tie', () => {
    const exercise = base();
    const outOfRange = exercise.options.map((o, i) =>
      i === 0 ? { id: 'n9', label: '9', kind: 'number' as const } : o,
    );
    expect(validateExercise({ ...exercise, options: outOfRange }).join()).toMatch(/out of range/);
    expect(validateExercise({ ...exercise, solutionOptionId: 'n99' }).join()).toMatch(/solution/);
    const cmp = generateExercise('comparison', 1, 'v', 1);
    if (cmp.params.template !== 'comparison') throw new Error('unexpected');
    const tie: Exercise = {
      ...cmp,
      params: { ...cmp.params, right: cmp.params.left, rightObjects: cmp.params.leftObjects },
    };
    expect(validateExercise(tie)).toContain('tie in comparison');
  });
});
