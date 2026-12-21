import { comboKeyOf } from '@nubo/exercise-engine';
import type { Exercise, ExerciseLevel, Skill } from '@nubo/shared-types';
import { attemptSeed, createRng } from './prng';
import { additionTemplate } from './templates/addition';
import type { Template, TemplateInput } from './templates/common';
import { comparisonTemplate } from './templates/comparison';
import { countingTemplate } from './templates/counting';
import { lettersTemplate } from './templates/letters';
import { seriesTemplate } from './templates/series';
import { shapesTemplate } from './templates/shapes';
import { soundsTemplate } from './templates/sounds';
import { validateExercise } from './validate';

export const TEMPLATES: Record<Skill, Template> = {
  counting: countingTemplate,
  comparison: comparisonTemplate,
  addition: additionTemplate,
  shapes: shapesTemplate,
  series: seriesTemplate,
  letters: lettersTemplate,
  sounds: soundsTemplate,
};

/** Maximum generation attempts for one exercise (D5). */
export const MAX_ATTEMPTS = 20;

/**
 * Builds the exercise of a template, level and seed. Same inputs, same exercise.
 * Returns null when the variant cannot be laid out; it is NOT validated here.
 */
export function buildFromSeed(
  skill: Skill,
  level: ExerciseLevel,
  input: Omit<TemplateInput, 'level'>,
): Exercise | null {
  return TEMPLATES[skill].build({ ...input, level }, createRng(input.seed));
}

/** Combination used to avoid close repetitions: template, level and values (D6). */
export const combinationKey = comboKeyOf;

export interface RegenerationRequest {
  sessionId: string;
  index: number;
  /** Attempt to start from. */
  fromAttempt?: number;
  /** Builds the variant of one attempt; null means it could not be laid out. */
  build: (attempt: number, seed: number) => Exercise | null;
  /** Extra rejection rule, e.g. recent repetitions. */
  reject?: (exercise: Exercise) => boolean;
}

/**
 * Tries attempt 0, 1, 2… (`intento + 1`) until a variant is valid and accepted.
 * An invalid variant is never returned. Running out of attempts is a
 * programming error (D5): the property tests must make it impossible.
 * When only the `reject` rule keeps failing, the last valid variant is
 * returned because there are no alternatives left.
 */
export function generateValidated(request: RegenerationRequest): Exercise {
  let fallback: Exercise | null = null;
  const first = request.fromAttempt ?? 0;
  for (let attempt = first; attempt < first + MAX_ATTEMPTS; attempt++) {
    const seed = attemptSeed(request.sessionId, request.index, attempt);
    const exercise = request.build(attempt, seed);
    if (!exercise || validateExercise(exercise).length > 0) continue;
    if (!request.reject?.(exercise)) return exercise;
    fallback ??= exercise;
  }
  if (fallback) return fallback;
  throw new Error(
    `No valid exercise after ${MAX_ATTEMPTS} attempts (session ${request.sessionId}, index ${request.index})`,
  );
}

/** Generates a valid exercise of a template and level for a session position. */
export function generateExercise(
  skill: Skill,
  level: ExerciseLevel,
  sessionId: string,
  index: number,
  options: { reject?: (exercise: Exercise) => boolean; brief?: boolean } = {},
): Exercise {
  return generateValidated({
    sessionId,
    index,
    reject: options.reject,
    build: (_attempt, seed) =>
      buildFromSeed(skill, level, { id: `${sessionId}-ex-${index}`, seed, brief: options.brief }),
  });
}
