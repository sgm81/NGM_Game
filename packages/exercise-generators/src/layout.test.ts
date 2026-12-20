import { describe, expect, it } from 'vitest';
import { buildFromSeed } from './generate';
import { COMPARISON_OBJECT_RADIUS, OBJECT_RADIUS, FULL_AREA, LEFT_AREA, insideMargins, overlappingPairs, placeObjects } from './layout';
import { createRng } from './prng';
import { LEVELS, SKILLS } from './test-helpers';
import { validateExercise } from './validate';

describe('object size (D2)', () => {
  it('objects are bigger than before, and comparison never below 0.07', () => {
    expect(OBJECT_RADIUS).toBeGreaterThan(0.065);
    expect(COMPARISON_OBJECT_RADIUS).toBeGreaterThanOrEqual(0.07);
    expect(COMPARISON_OBJECT_RADIUS).toBeLessThanOrEqual(OBJECT_RADIUS);
  });

  it('ten objects always fit in a full scene and in one half of it', () => {
    for (let seed = 0; seed < 300; seed++) {
      const full = placeObjects(createRng(seed), 10, FULL_AREA);
      expect(full).not.toBeNull();
      expect(overlappingPairs(full!)).toEqual([]);
      expect(full!.every((p) => insideMargins(p, FULL_AREA))).toBe(true);
      const half = placeObjects(createRng(seed), 10, LEFT_AREA, COMPARISON_OBJECT_RADIUS);
      expect(half).not.toBeNull();
      expect(overlappingPairs(half!, COMPARISON_OBJECT_RADIUS)).toEqual([]);
      expect(half!.every((p) => insideMargins(p, LEFT_AREA, COMPARISON_OBJECT_RADIUS))).toBe(true);
    }
  });

  it('nine objects of an addend fit in a half at the counting radius', () => {
    for (let seed = 0; seed < 300; seed++) {
      const half = placeObjects(createRng(seed), 9, LEFT_AREA);
      expect(half).not.toBeNull();
      expect(overlappingPairs(half!)).toEqual([]);
    }
  });

  it('is deterministic for a seed', () => {
    expect(placeObjects(createRng(7), 10, FULL_AREA)).toEqual(placeObjects(createRng(7), 10, FULL_AREA));
  });

  it('needs five tries or fewer on average to lay out a valid variant, per template and level', () => {
    for (const skill of SKILLS) {
      for (const level of LEVELS) {
        let tries = 0;
        const runs = 300;
        for (let seed = 1; seed <= runs; seed++) {
          let attempt = 0;
          for (;;) {
            attempt++;
            const e = buildFromSeed(skill, level, { id: 'x', seed: seed * 1000 + attempt });
            if (e && validateExercise(e).length === 0) break;
            if (attempt > 50) throw new Error(`${skill} ${level} never lays out`);
          }
          tries += attempt;
        }
        expect(tries / runs, `${skill} level ${level}`).toBeLessThanOrEqual(5);
      }
    }
  });
});
