import type { Exercise, ExerciseLevel, Skill } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { createGeneratedExerciseSource } from './source';
import { LEVELS, SKILLS } from './test-helpers';
import { validateExercise } from './validate';

const make = (skill: Skill, level: ExerciseLevel, n: number, brief: boolean): Exercise[] =>
  Array.from({ length: n }, (_, i) => generateExercise(skill, level, `exp-${skill}-${level}`, i, { brief }));

describe('«Mira y cuenta» (RF21)', () => {
  it('solo contar de nivel 2 con 5 objetos o menos puede ser breve, y alguno lo es', () => {
    for (const skill of SKILLS) {
      for (const level of LEVELS) {
        const list = make(skill, level, 100, true);
        const briefs = list.filter((e) => e.exposure.mode === 'brief');
        if (skill === 'counting' && level === 2) {
          expect(briefs.length).toBeGreaterThan(0);
          for (const e of briefs) expect(e.params.template === 'counting' && e.params.count <= 5).toBe(true);
        } else {
          expect(briefs).toHaveLength(0);
        }
        for (const e of list) expect(validateExercise(e), e.id).toEqual([]);
      }
    }
  });

  it('el nivel 2 con pocos objetos alterna: entre el 30 % y el 50 % de los elegibles', () => {
    const eligible = make('counting', 2, 1000, true).filter((e) => e.params.template === 'counting' && e.params.count <= 5);
    const share = eligible.filter((e) => e.exposure.mode === 'brief').length / eligible.length;
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.5);
  });

  it('sin permitirlo todo es visible y no cambia respecto a lo de antes', () => {
    const withBrief = make('counting', 2, 200, true);
    const without = make('counting', 2, 200, false);
    expect(without.every((e) => e.exposure.mode === 'visible' && e.exposure.durationMs === undefined)).toBe(true);
    withBrief.forEach((e, i) => {
      const plain = without[i]!;
      // Same seed: the exposure is the last draw, so scene, options and solution are the same.
      expect({ ...e, exposure: plain.exposure, prompt: plain.prompt }).toEqual(plain);
    });
  });

  it('misma semilla, misma exposición y mismo enunciado', () => {
    const a = make('counting', 2, 100, true);
    const b = make('counting', 2, 100, true);
    expect(a).toEqual(b);
  });

  it('el enunciado de memoria concuerda con el género del objeto', () => {
    const memory = make('counting', 2, 400, true).filter((e) => e.exposure.mode === 'brief');
    expect(memory.length).toBeGreaterThan(20);
    for (const e of memory) {
      expect(e.exposure.durationMs).toBe(4000);
      expect(e.prompt).toMatch(/^Mira (los|las) .+\. ¿(Cuántos|Cuántas) había\?$/);
      expect(e.prompt.includes('Mira las') ? e.prompt.includes('Cuántas') : e.prompt.includes('Cuántos')).toBe(true);
    }
  });

  it('la validación rechaza exposiciones imposibles', () => {
    const base = make('counting', 2, 200, true).find((e) => e.exposure.mode === 'brief')!;
    const check = (e: Exercise) => validateExercise(e).length > 0;
    expect(check({ ...base, exposure: { mode: 'brief', durationMs: 20_000 } })).toBe(true);
    expect(check({ ...base, exposure: { mode: 'brief' } })).toBe(true);
    expect(check({ ...base, exposure: { mode: 'visible', durationMs: 4000 } })).toBe(true);
    const comparison = generateExercise('comparison', 2, 'x', 0);
    expect(check({ ...comparison, exposure: { mode: 'brief', durationMs: 4000 } })).toBe(true);
    const six = make('counting', 2, 400, false).find((e) => e.params.template === 'counting' && e.params.count === 6)!;
    expect(check({ ...six, exposure: { mode: 'brief', durationMs: 4000 } })).toBe(true);
    // A hand-made hidden exercise is valid (the generator does not produce it yet).
    expect(validateExercise({ ...base, exposure: { mode: 'hidden', durationMs: 4000 } })).toEqual([]);
  });
});

describe('la fuente de ejercicios', () => {
  const run = async (brief: boolean) => {
    const source = createGeneratedExerciseSource({ brief, selectObjective: (turn) => ({ skill: turn, level: 2 }) });
    const list: Exercise[] = [];
    for (let i = 0; i < 90; i++) list.push(await source.next({ sessionId: 's1', index: i }));
    return list;
  };

  it('con brief (práctica) ofrece ejercicios breves', async () => {
    expect((await run(true)).some((e) => e.exposure.mode === 'brief')).toBe(true);
  });

  it('sin brief (diagnóstico) todos son visibles', async () => {
    expect((await run(false)).every((e) => e.exposure.mode === 'visible')).toBe(true);
  });
});
