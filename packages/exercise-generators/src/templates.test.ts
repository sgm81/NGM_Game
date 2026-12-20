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

  it('versions every template as 2 (the object radius changed)', () => {
    for (const skill of SKILLS) expect(generateExercise(skill, 1, 'version', 0).version).toBe(2);
  });
});
