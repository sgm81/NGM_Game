import type { AnswerMode, Exercise, ExerciseLevel, ExerciseOption, Skill, ThemeId } from '@nubo/shared-types';
import type { Rng } from '../prng';
import { THEME_IDS, THEME_OBJECTS, type ObjectKindInfo } from '../themes';

export interface TemplateInput {
  id: string;
  seed: number;
  level: ExerciseLevel;
  /** Practice only: lets a template draw a brief-exposure variant (RF21). The initial assessment never does. */
  brief?: boolean;
}

/** A template builds one variant from a seed. It returns null when its layout fails. */
export interface Template {
  skill: Skill;
  version: number;
  build(input: TemplateInput, rng: Rng): Exercise | null;
}

export function pickTheme(rng: Rng): { theme: ThemeId; object: ObjectKindInfo } {
  const theme = rng.pick(THEME_IDS);
  const object = rng.pick(THEME_OBJECTS[theme]);
  return { theme, object };
}

/**
 * Four distinct digits in [1, max]: the solution plus near distractors
 * (solution ± 1, ± 2), completed with the closest remaining numbers, shuffled.
 */
export function numberOptions(rng: Rng, solution: number, max: number): ExerciseOption[] {
  const near = rng
    .shuffle([solution - 1, solution + 1, solution - 2, solution + 2])
    .filter((n) => n >= 1 && n <= max);
  const rest: number[] = [];
  for (let n = 1; n <= max; n++) {
    if (n !== solution && !near.includes(n)) rest.push(n);
  }
  rest.sort((a, b) => Math.abs(a - solution) - Math.abs(b - solution) || a - b);
  const distractors = [...near, ...rest].slice(0, 3);
  return rng
    .shuffle([solution, ...distractors])
    .map((n) => ({ id: `n${n}`, label: String(n), kind: 'number' as const }));
}

/** Plural noun with the right interrogative/article for the object's gender. */
export const howMany = (o: ObjectKindInfo): string => (o.gender === 'f' ? 'Cuántas' : 'Cuántos');
export const theArticle = (o: ObjectKindInfo): string => (o.gender === 'f' ? 'las' : 'los');

/** Share of the eligible exercises that are «mira y cuenta». PENDING PEDAGOGICAL REVIEW, like the exposure time. */
export const BRIEF_SHARE = 0.4;
/** Most objects of a brief exposure: small quantities that a 5-year-old can take in at a glance (subitizing). */
export const BRIEF_MAX_COUNT = 5;

/**
 * Level 2 alternates between tapping options and typing on the keypad. It is the LAST draw of a
 * template, so the scene, the options and the solution of a seed do not depend on it.
 */
export function pickAnswerMode(rng: Rng, level: ExerciseLevel): AnswerMode {
  return level === 2 && rng.next() < 0.5 ? 'keypad' : 'options';
}
