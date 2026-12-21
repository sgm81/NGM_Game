import type { ExerciseOption, SeriesAttribute, SeriesItem, SeriesKind, SeriesPattern, SeriesTask, ShapeColor } from '@nubo/shared-types';
import type { Rng } from '../prng';
import { ALL_COLORS, MAX_SEQUENCE, SERIES_KINDS, seriesItemLabel, valueOf } from '../series';
import type { Template } from './common';

export const SERIES_VERSION = 1;

export const SERIES_PROMPTS: Record<SeriesTask, string> = {
  next: '¿Qué va después? Toca la figura.',
  missing: '¿Qué falta? Toca la figura.',
};

/** Units of level 2. The pattern AB is the whole of level 1. */
const LEVEL_2_PATTERNS: readonly SeriesPattern[] = ['ABB', 'ABC', 'AAB'];

const CHOICES = 3;

/** One figure with the value `value` of the changing property, and the fixed property of the exercise. */
function itemOf(attribute: SeriesAttribute, value: string, fixed: SeriesKind | ShapeColor): SeriesItem {
  return attribute === 'shape'
    ? { kind: value as SeriesKind, color: fixed as ShapeColor }
    : { kind: fixed as SeriesKind, color: value as ShapeColor };
}

export function buildSeries(rng: Rng, level: 1 | 2): {
  task: SeriesTask;
  pattern: SeriesPattern;
  attribute: SeriesAttribute;
  sequence: SeriesItem[];
  gap: number;
  choices: SeriesItem[];
  solution: number;
} {
  const pattern: SeriesPattern = level === 1 ? 'AB' : rng.pick(LEVEL_2_PATTERNS);
  const task: SeriesTask = level === 1 ? 'next' : rng.next() < 0.5 ? 'next' : 'missing';
  const length = level === 1 ? rng.int(5, MAX_SEQUENCE) : MAX_SEQUENCE;
  // `missing` never hides the first or the last one and leaves a whole unit before the gap.
  const gap = task === 'next' ? length - 1 : rng.int(pattern.length, length - 2);
  const attribute: SeriesAttribute = rng.next() < 0.5 ? 'shape' : 'color';

  const letterCount = new Set(pattern).size;
  const pool: readonly string[] = attribute === 'shape' ? SERIES_KINDS : ALL_COLORS;
  const values = rng.shuffle(pool);
  const fixed = attribute === 'shape' ? rng.pick(ALL_COLORS) : rng.pick(SERIES_KINDS);
  const byLetter = new Map([...new Set(pattern)].map((l, i) => [l, values[i]!] as const));
  const sequence = Array.from({ length }, (_, i) => itemOf(attribute, byLetter.get(pattern[i % pattern.length]!)!, fixed));

  // Options: the right one, then the other values of the pattern (tempting), then new values of the property.
  const right = valueOf(sequence[gap]!, attribute);
  const inPattern = values.slice(0, letterCount).filter((v) => v !== right);
  const fresh = values.slice(letterCount);
  const choiceValues = rng.shuffle([right, ...[...inPattern, ...fresh].slice(0, CHOICES - 1)]);
  const choices = choiceValues.map((v) => itemOf(attribute, v, fixed));
  return { task, pattern, attribute, sequence, gap, choices, solution: choiceValues.indexOf(right) };
}

export const seriesTemplate: Template = {
  skill: 'series',
  version: SERIES_VERSION,
  build({ id, seed, level }, rng) {
    const s = buildSeries(rng, level);
    const options: ExerciseOption[] = s.choices.map((c, i) => ({ id: `s${i}`, label: seriesItemLabel(c, s.attribute), kind: 'item' }));
    return {
      id,
      template: 'series',
      version: SERIES_VERSION,
      seed,
      prompt: SERIES_PROMPTS[s.task],
      skill: 'series',
      level,
      // The figures hang in the circus tent, not in one of the object themes.
      theme: 'ballet-stage',
      objectKind: 'series',
      params: { template: 'series', task: s.task, pattern: s.pattern, attribute: s.attribute, sequence: s.sequence, gap: s.gap, choices: s.choices },
      exposure: { mode: 'visible' },
      answerMode: 'options',
      options,
      solutionOptionId: `s${s.solution}`,
    };
  },
};
