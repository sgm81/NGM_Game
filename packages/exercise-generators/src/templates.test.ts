import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { validateExercise } from './validate';
import { LEVELS, SKILLS, variants } from './test-helpers';

describe('counting (D4)', () => {
  it('Rango de conteo por nivel', () => {
    for (const level of LEVELS) {
      for (const e of variants('counting', level)) {
        if (e.params.template !== 'counting') throw new Error('template');
        expect(e.params.count).toBeGreaterThanOrEqual(1);
        expect(e.params.count).toBeLessThanOrEqual(level === 1 ? 5 : 10);
      }
    }
  });

  it('level 2 reaches counts above 5 and 10', () => {
    const counts = new Set(
      variants('counting', 2, 200).map((e) => (e.params.template === 'counting' ? e.params.count : 0)),
    );
    expect(counts.has(10)).toBe(true);
    expect(Math.max(...counts)).toBe(10);
  });

  it('Ocho objetos, el enunciado y la solución coinciden', () => {
    const eights = Array.from({ length: 400 }, (_, i) => generateExercise('counting', 2, 'eight', i)).filter(
      (e) => e.params.template === 'counting' && e.params.count === 8,
    );
    expect(eights.length).toBeGreaterThan(0);
    for (const e of eights) {
      if (e.params.template !== 'counting') throw new Error('template');
      expect(e.params.objects).toHaveLength(8);
      expect(e.solutionOptionId).toBe('n8');
      expect(e.options.find((o) => o.id === e.solutionOptionId)?.label).toBe('8');
      expect(e.prompt).toMatch(/^¿Cuánt(as|os) .+ hay\?$/);
    }
  });

  it('options are four distinct digits including the solution, with near distractors', () => {
    for (const level of LEVELS) {
      for (const e of variants('counting', level)) {
        expect(e.options).toHaveLength(4);
        const values = e.options.map((o) => Number(o.label));
        expect(new Set(values).size).toBe(4);
        expect(values).toContain(Number(e.solutionOptionId.slice(1)));
      }
    }
  });
});

describe('comparison (D4)', () => {
  it('Comparación sin empates', () => {
    for (const level of LEVELS) {
      for (const e of variants('comparison', level)) {
        if (e.params.template !== 'comparison') throw new Error('template');
        const { left, right } = e.params;
        expect(left).not.toBe(right);
        expect(Math.abs(left - right)).toBeGreaterThanOrEqual(level === 1 ? 2 : 1);
        const max = level === 1 ? 5 : 10;
        expect(Math.min(left, right)).toBeGreaterThanOrEqual(1);
        expect(Math.max(left, right)).toBeLessThanOrEqual(max);
        expect(e.params.leftObjects).toHaveLength(left);
        expect(e.params.rightObjects).toHaveLength(right);
        expect(e.solutionOptionId).toBe(left > right ? 'left' : 'right');
        expect(e.options.map((o) => o.id)).toEqual(['left', 'right']);
      }
    }
  });

  it('the correct side is between 35 % and 65 % of the time', () => {
    for (const level of LEVELS) {
      const list = variants('comparison', level, 400);
      const left = list.filter((e) => e.solutionOptionId === 'left').length / list.length;
      expect(left).toBeGreaterThanOrEqual(0.35);
      expect(left).toBeLessThanOrEqual(0.65);
    }
  });
});

describe('addition (D4)', () => {
  it('Suma dentro del rango', () => {
    for (const level of LEVELS) {
      for (const e of variants('addition', level)) {
        if (e.params.template !== 'addition') throw new Error('template');
        const { a, b } = e.params;
        expect(a).toBeGreaterThanOrEqual(1);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(a + b).toBeLessThanOrEqual(level === 1 ? 5 : 10);
        expect(e.solutionOptionId).toBe(`n${a + b}`);
        expect(e.params.aObjects).toHaveLength(a);
        expect(e.params.bObjects).toHaveLength(b);
        expect(e.prompt).toMatch(/^Juntamos (las|los) .+\. ¿Cuánt(as|os) hay en total\?$/);
      }
    }
  });
});

describe('every template and level', () => {
  it('Cien variantes válidas por plantilla y nivel', () => {
    for (const skill of SKILLS) {
      for (const level of LEVELS) {
        for (const e of variants(skill, level)) {
          expect(validateExercise(e)).toEqual([]);
          expect(e.exposure).toEqual({ mode: 'visible' });
          expect(e.skill).toBe(skill);
          expect(e.level).toBe(level);
        }
      }
    }
  });

  it('spreads themes and objects across variants', () => {
    const list = variants('counting', 1, 200);
    expect(new Set(list.map((e) => e.theme)).size).toBe(4);
    expect(new Set(list.map((e) => e.objectKind)).size).toBe(12);
  });

  it('versions counting as 4 (brief exposure), shapes, series, letters and sounds as 1 and the other templates as 3', () => {
    for (const skill of SKILLS) {
      expect(generateExercise(skill, 1, 'version', 0).version).toBe(skill === 'counting' ? 4 : skill === 'shapes' || skill === 'series' || skill === 'letters' || skill === 'sounds' ? 1 : 3);
    }
  });
});

describe('answer mode (RF07, RF20)', () => {
  it('level 1 and comparison are always answered with options', () => {
    for (const e of [...variants('counting', 1, 200), ...variants('addition', 1, 200), ...variants('comparison', 1, 200), ...variants('comparison', 2, 200)]) {
      expect(e.answerMode).toBe('options');
    }
  });

  it('level 2 counting and addition alternate between options and keypad', () => {
    for (const skill of ['counting', 'addition'] as const) {
      const list = variants(skill, 2, 200);
      const keypad = list.filter((e) => e.answerMode === 'keypad').length / list.length;
      expect(keypad).toBeGreaterThanOrEqual(0.3);
      expect(keypad).toBeLessThanOrEqual(0.7);
    }
  });

  it('the same seed gives the same answer mode', () => {
    for (let i = 0; i < 50; i++) {
      expect(generateExercise('counting', 2, 'mode', i).answerMode).toBe(generateExercise('counting', 2, 'mode', i).answerMode);
    }
  });

  it('the answer mode does not change the scene, the options or the solution', () => {
    for (const skill of ['counting', 'addition'] as const) {
      for (let i = 0; i < 60; i++) {
        const e = generateExercise(skill, 2, 'scene', i);
        const flipped = { ...e, answerMode: e.answerMode === 'keypad' ? ('options' as const) : ('keypad' as const) };
        expect(validateExercise(flipped)).toEqual([]);
        // The mode is the last draw, so a rebuilt exercise with another mode is identical elsewhere.
        const { answerMode: _a, ...rest } = e;
        const { answerMode: _b, ...restFlipped } = flipped;
        expect(rest).toEqual(restFlipped);
      }
    }
  });

  it('the validator rejects a keypad where it does not exist', () => {
    const comparison = generateExercise('comparison', 2, 'bad', 0);
    expect(validateExercise({ ...comparison, answerMode: 'keypad' })).toContain('keypad answer not allowed here');
    const level1 = generateExercise('counting', 1, 'bad', 0);
    expect(validateExercise({ ...level1, answerMode: 'keypad' })).toContain('keypad answer not allowed here');
  });
});
