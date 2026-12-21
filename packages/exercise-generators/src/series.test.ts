import type { Exercise, SeriesItem } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { MAX_SEQUENCE, MIN_SEQUENCE, SERIES_KINDS, isUnambiguous, letters, readingsOf, seriesItemLabel, valueOf } from './series';
import { SERIES_PROMPTS, SERIES_VERSION } from './templates/series';
import { variants } from './test-helpers';
import { validateExercise } from './validate';

type SeriesParams = Extract<Exercise['params'], { template: 'series' }>;
const seriesOf = (e: Exercise): SeriesParams => {
  if (e.params.template !== 'series') throw new Error('template');
  return e.params;
};

/** 100 variants of one level and task (found by scanning positions). */
function byTask(level: 1 | 2, task: SeriesParams['task'], n = 100): Exercise[] {
  const found: Exercise[] = [];
  for (let i = 0; found.length < n && i < 5000; i++) {
    const e = generateExercise('series', level, `series-${level}-${task}`, i);
    if (seriesOf(e).task === task) found.push(e);
  }
  expect(found).toHaveLength(n);
  return found;
}

const groups: Array<[1 | 2, SeriesParams['task']]> = [[1, 'next'], [2, 'next'], [2, 'missing']];

describe('series: 100 variantes por nivel y tarea (D3)', () => {
  for (const [level, task] of groups) {
    it(`Cien variantes válidas: nivel ${level}, ${task}`, () => {
      for (const e of byTask(level, task)) {
        const p = seriesOf(e);
        expect(validateExercise(e), e.id).toEqual([]);
        expect(e.skill).toBe('series');
        expect(e.template).toBe('series');
        expect(e.version).toBe(SERIES_VERSION);
        expect(e.answerMode).toBe('options');
        expect(e.exposure).toEqual({ mode: 'visible' });
        expect(e.prompt).toBe(SERIES_PROMPTS[task]);
        expect(e.options).toHaveLength(3);
        expect(e.options.every((o) => o.kind === 'item')).toBe(true);
        expect(new Set(e.options.map((o) => o.id)).size).toBe(3);
        expect(new Set(e.options.map((o) => o.label)).size).toBe(3);
        expect(e.options.filter((o) => o.id === e.solutionOptionId)).toHaveLength(1);
        // The solution is the figure of the hidden place.
        const right = e.options.find((o) => o.id === e.solutionOptionId)!;
        expect(right.label).toBe(seriesItemLabel(p.sequence[p.gap]!, p.attribute));
      }
    });

    it(`Una sola dimensión y sin ambigüedad: nivel ${level}, ${task}`, () => {
      for (const e of byTask(level, task)) {
        const p = seriesOf(e);
        const all: SeriesItem[] = [...p.sequence, ...p.choices];
        // Shape OR colour changes; never both.
        if (p.attribute === 'shape') expect(new Set(all.map((f) => f.color)).size).toBe(1);
        else expect(new Set(all.map((f) => f.kind)).size).toBe(1);
        const values = p.sequence.map((f) => valueOf(f, p.attribute));
        expect(letters(values)).toBe(Array.from({ length: values.length }, (_, i) => p.pattern[i % p.pattern.length]).join(''));
        // Every reading with two visible repetitions gives the solution and at least one exists.
        const readings = readingsOf(values, p.gap);
        expect(readings.length).toBeGreaterThan(0);
        expect(readings.every((r) => r.fill === values[p.gap])).toBe(true);
        expect(isUnambiguous(values, p.gap, values[p.gap]!)).toBe(true);
        // Two full repetitions are on view and a whole unit sits before a gap in the middle.
        expect(values.length - 1).toBeGreaterThanOrEqual(2 * p.pattern.length);
        if (task === 'missing') {
          expect(p.gap).toBeGreaterThanOrEqual(p.pattern.length);
          expect(p.gap).toBeLessThan(values.length - 1);
        } else expect(p.gap).toBe(values.length - 1);
      }
    });
  }

  it('el nivel 1 solo continúa un patrón AB, con series de 5 a 7 figuras', () => {
    const lengths = new Set<number>();
    for (const e of variants('series', 1, 200)) {
      const p = seriesOf(e);
      expect(p.pattern).toBe('AB');
      expect(p.task).toBe('next');
      expect(p.sequence.length).toBeGreaterThanOrEqual(MIN_SEQUENCE);
      expect(p.sequence.length).toBeLessThanOrEqual(MAX_SEQUENCE);
      lengths.add(p.sequence.length);
    }
    expect([...lengths].sort()).toEqual([5, 6, 7]);
  });

  it('el nivel 2 reparte ABB, ABC y AAB, y continuar y completar, a partes parecidas', () => {
    const patterns = new Map<string, number>();
    const tasks = new Map<string, number>();
    for (const e of variants('series', 2, 300)) {
      const p = seriesOf(e);
      patterns.set(p.pattern, (patterns.get(p.pattern) ?? 0) + 1);
      tasks.set(p.task, (tasks.get(p.task) ?? 0) + 1);
      expect(p.sequence).toHaveLength(7);
    }
    expect([...patterns.keys()].sort()).toEqual(['AAB', 'ABB', 'ABC']);
    for (const n of [...patterns.values(), ...tasks.values()]) expect(n).toBeGreaterThan(60);
  });

  it('usa las dos dimensiones y las cinco figuras, y las opciones incluyen los demás valores del patrón', () => {
    const attributes = new Set<string>();
    const kinds = new Set<string>();
    for (const e of variants('series', 1, 200).concat(variants('series', 2, 200))) {
      const p = seriesOf(e);
      attributes.add(p.attribute);
      p.sequence.forEach((f) => kinds.add(f.kind));
      const inPattern = new Set(p.sequence.map((f) => valueOf(f, p.attribute)));
      const choices = p.choices.map((c) => valueOf(c, p.attribute));
      // At least the other value(s) of the pattern are on offer as tempting wrong answers.
      expect(choices.filter((c) => inPattern.has(c)).length).toBe(Math.min(3, inPattern.size));
    }
    expect([...attributes].sort()).toEqual(['color', 'shape']);
    expect(kinds.size).toBe(SERIES_KINDS.length);
  });

  it('la misma semilla da el mismo ejercicio', () => {
    for (const level of [1, 2] as const) {
      expect(generateExercise('series', level, 'same', 7)).toEqual(generateExercise('series', level, 'same', 7));
      expect(generateExercise('series', level, 'same', 7)).not.toEqual(generateExercise('series', level, 'same', 8));
    }
  });

  it('una batida amplia no genera ninguna serie inválida', () => {
    for (const level of [1, 2] as const) {
      for (let i = 0; i < 1000; i++) expect(validateExercise(generateExercise('series', level, 'sweep', i))).toEqual([]);
    }
  });
});

describe('series: lecturas del patrón (D3)', () => {
  const v = (s: string) => s.split('');

  it('ABAB… no tiene otra lectura que cambie la solución', () => {
    // A B A B A ? : only the period 2 reads it.
    expect(readingsOf(v('ABABA?'), 5)).toEqual([{ period: 2, fill: 'B' }]);
    expect(isUnambiguous(v('ABABA?'), 5, 'B')).toBe(true);
    // A B A B A B ? : the period 3 is not a reading (A B A ≠ B A B).
    expect(readingsOf(v('ABABAB?'), 6).map((r) => r.period)).toEqual([2]);
  });

  it('una serie con otra lectura posible que da otra figura se rechaza', () => {
    // A A B A A B ? : only the period 3 fits, and it says A.
    expect(readingsOf(v('AABAAB?'), 6)).toEqual([{ period: 3, fill: 'A' }]);
    // Only two figures are visible per unit: with fewer than two repetitions there is no reading at all.
    expect(readingsOf(v('AABAA?'), 5)).toEqual([]);
    // A solution that no reading gives (here «C») is rejected.
    expect(isUnambiguous(v('ABABA?'), 5, 'C')).toBe(false);
    // A B A A B A ? is read with the period 3 only (it says A); the period 2 does not fit.
    expect(isUnambiguous(v('ABAABA?'), 6, 'A')).toBe(true);
    expect(isUnambiguous(v('ABAB?'), 4, 'B')).toBe(false); // the only reading says A
  });

  it('una serie de un solo valor, o sin lectura, no vale', () => {
    expect(isUnambiguous(v('AAAAA?'), 5, 'A')).toBe(true); // reading exists but is not a pattern…
    // …which the pattern rule rejects: two letters of the pattern must differ.
    const e = generateExercise('series', 1, 'rule', 1);
    const p = seriesOf(e);
    const same = { ...e, params: { ...p, sequence: p.sequence.map(() => p.sequence[0]!) } } as Exercise;
    expect(validateExercise(same).length).toBeGreaterThan(0);
    // No reading: A B C D with the gap does not repeat anything twice.
    expect(isUnambiguous(v('ABC?'), 3, 'D')).toBe(false);
  });

  it('el validador rechaza mezclar color y forma, una serie corta, un hueco en mal sitio y opciones repetidas', () => {
    const base = generateExercise('series', 2, 'mutate', 3);
    const p = seriesOf(base);
    const mutate = (change: Partial<SeriesParams>): string[] => validateExercise({ ...base, params: { ...p, ...change } } as Exercise);
    expect(validateExercise(base)).toEqual([]);
    // Both properties change at once.
    const other = p.attribute === 'shape' ? { color: 'berry' as const } : { kind: 'star' as const };
    expect(mutate({ sequence: p.sequence.map((f, i) => (i === 0 ? { ...f, ...other, ...(f.color === 'berry' && p.attribute === 'shape' ? { color: 'gold' as const } : {}) } : f)) }).length).toBeGreaterThan(0);
    expect(mutate({ sequence: p.sequence.slice(0, 4), gap: 3 }).length).toBeGreaterThan(0);
    expect(mutate({ gap: p.task === 'next' ? 3 : p.sequence.length - 1 }).length).toBeGreaterThan(0);
    expect(mutate({ choices: [p.choices[0]!, p.choices[0]!, p.choices[2]!] }).length).toBeGreaterThan(0);
  });
});
