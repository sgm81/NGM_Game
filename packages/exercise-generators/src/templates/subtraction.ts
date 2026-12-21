import { FULL_AREA, placeObjects } from '../layout';
import { maxValue } from '../validate';
import { numberOptions, pickAnswerMode, pickTheme, type Template } from './common';

export const SUBTRACTION_VERSION = 1;

/** «Se van algunas setas mágicas. ¿Cuántas quedan?» The quantities are in the scene, as in addition. */
export const subtractionPrompt = (gender: 'f' | 'm', plural: string): string =>
  `Se van ${gender === 'f' ? 'algunas' : 'algunos'} ${plural}. ¿${gender === 'f' ? 'Cuántas' : 'Cuántos'} quedan?`;

export const subtractionTemplate: Template = {
  skill: 'subtraction',
  version: SUBTRACTION_VERSION,
  build({ id, seed, level }, rng) {
    const { theme, object } = pickTheme(rng);
    const max = maxValue(level);
    // At least one object goes away and at least one stays: never negative, never zero.
    const a = rng.int(2, max);
    const b = rng.int(1, a - 1);
    const objects = placeObjects(rng, a, FULL_AREA);
    if (!objects) return null;
    const removed = rng.shuffle(Array.from({ length: a }, (_, i) => i)).slice(0, b).sort((x, y) => x - y);
    const result = a - b;
    const options = numberOptions(rng, result, max);
    const answerMode = pickAnswerMode(rng, level);
    return {
      id,
      template: 'subtraction',
      version: SUBTRACTION_VERSION,
      seed,
      prompt: subtractionPrompt(object.gender, object.plural),
      skill: 'subtraction',
      level,
      theme,
      objectKind: object.id,
      params: { template: 'subtraction', a, b, objects, removed },
      exposure: { mode: 'visible' },
      answerMode,
      options,
      solutionOptionId: `n${result}`,
    };
  },
};
