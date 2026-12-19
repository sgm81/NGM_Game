import { describe, expect, it } from 'vitest';
import { buildFromSeed, generateExercise } from './generate';
import { LEVELS, SKILLS } from './test-helpers';

describe('reproducibility (RF19)', () => {
  it('Misma semilla, mismo ejercicio', () => {
    for (const skill of SKILLS) {
      for (const level of LEVELS) {
        for (let i = 0; i < 20; i++) {
          const first = generateExercise(skill, level, 'repro', i);
          const second = generateExercise(skill, level, 'repro', i);
          expect(second).toEqual(first);
          const again = buildFromSeed(skill, level, { id: first.id, seed: first.seed });
          expect(again).toEqual(first);
          expect(JSON.stringify(again)).toBe(JSON.stringify(first));
        }
      }
    }
  });

  it('different positions give different seeds', () => {
    const a = generateExercise('counting', 1, 'repro', 0);
    const b = generateExercise('counting', 1, 'repro', 1);
    expect(a.seed).not.toBe(b.seed);
  });
});
