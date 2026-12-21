import { describe, expect, it } from 'vitest';
import { buildFromSeed, generateExercise } from './generate';
import { objectInfo } from './themes';
import { SUBTRACTION_VERSION } from './templates/subtraction';
import { validateExercise } from './validate';
import { LEVELS, variants } from './test-helpers';

type Sub = Extract<ReturnType<typeof generateExercise>['params'], { template: 'subtraction' }>;
const params = (e: ReturnType<typeof generateExercise>): Sub => {
  if (e.params.template !== 'subtraction') throw new Error('template');
  return e.params;
};

describe('subtraction (add-subtraction D2)', () => {
  it('100 variantes por nivel: válidas, con rangos, solución a − b y sin negativos ni cero', () => {
    for (const level of LEVELS) {
      for (const e of variants('subtraction', level)) {
        expect(validateExercise(e)).toEqual([]);
        const { a, b, objects, removed } = params(e);
        expect(a).toBeGreaterThanOrEqual(2);
        expect(a).toBeLessThanOrEqual(level === 1 ? 5 : 10);
        expect(b).toBeGreaterThanOrEqual(1);
        expect(a - b).toBeGreaterThanOrEqual(1);
        expect(objects).toHaveLength(a);
        expect(removed).toHaveLength(b);
        expect(new Set(removed).size).toBe(b);
        expect(e.solutionOptionId).toBe(`n${a - b}`);
        expect(e.options).toHaveLength(4);
        expect(new Set(e.options.map((o) => o.label)).size).toBe(4);
        expect(e.exposure.mode).toBe('visible');
        expect(e.version).toBe(SUBTRACTION_VERSION);
      }
    }
  });

  it('el nivel 1 responde siempre con opciones y el nivel 2 alterna opciones y teclado', () => {
    expect(new Set(variants('subtraction', 1).map((e) => e.answerMode))).toEqual(new Set(['options']));
    const modes = variants('subtraction', 2, 200).map((e) => e.answerMode);
    const keypad = modes.filter((m) => m === 'keypad').length / modes.length;
    expect(keypad).toBeGreaterThan(0.3);
    expect(keypad).toBeLessThan(0.7);
  });

  it('el nivel 2 llega a 10 y el nivel 1 a 5, y se quitan objetos de cualquier posición', () => {
    expect(Math.max(...variants('subtraction', 2, 200).map((e) => params(e).a))).toBe(10);
    expect(Math.max(...variants('subtraction', 1, 200).map((e) => params(e).a))).toBe(5);
    const firsts = variants('subtraction', 2, 200).filter((e) => params(e).removed[0] === 0).length;
    expect(firsts).toBeGreaterThan(20);
    const lasts = variants('subtraction', 2, 200).filter((e) => params(e).removed.at(-1) === params(e).a - 1).length;
    expect(lasts).toBeGreaterThan(20);
  });

  it('el enunciado tiene género y plural correctos, sin cifras', () => {
    for (const level of LEVELS) {
      for (const e of variants('subtraction', level)) {
        const info = objectInfo(e.theme, e.objectKind);
        expect(e.prompt).toBe(
          `Se van ${info.gender === 'f' ? 'algunas' : 'algunos'} ${info.plural}. ¿${info.gender === 'f' ? 'Cuántas' : 'Cuántos'} quedan?`,
        );
        expect(e.prompt).not.toMatch(/\d/);
      }
    }
  });

  it('es reproducible por semilla y plantilla', () => {
    for (const level of LEVELS) {
      expect(buildFromSeed('subtraction', level, { id: 'x', seed: 99 })).toEqual(buildFromSeed('subtraction', level, { id: 'x', seed: 99 }));
    }
  });

  it('la validación rechaza resultados negativos, cero y quitados repetidos', () => {
    const e = variants('subtraction', 1).find((x) => params(x).a >= 3)!;
    const p = params(e);
    const bad = (patch: Partial<Sub>, solution: string) => validateExercise({ ...e, params: { ...p, ...patch }, solutionOptionId: solution });
    expect(bad({ b: p.a }, `n0`).join()).toMatch(/at least one object must stay/);
    expect(bad({ b: p.a + 1 }, `n${p.a - p.b}`).join()).toMatch(/at least one object must stay/);
    expect(bad({ removed: p.removed.map(() => 0) }, e.solutionOptionId).join()).toMatch(/distinct/);
  });
});
