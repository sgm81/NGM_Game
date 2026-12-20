import { LEFT_AREA, RIGHT_AREA, placeObjects } from '../layout';
import { maxValue } from '../validate';
import { howMany, numberOptions, pickAnswerMode, pickTheme, theArticle, type Template } from './common';

export const ADDITION_VERSION = 3;

export const additionTemplate: Template = {
  skill: 'addition',
  version: ADDITION_VERSION,
  build({ id, seed, level }, rng) {
    const { theme, object } = pickTheme(rng);
    const max = maxValue(level);
    const total = rng.int(2, max);
    const a = rng.int(1, total - 1);
    const b = total - a;
    const aObjects = placeObjects(rng, a, LEFT_AREA);
    const bObjects = placeObjects(rng, b, RIGHT_AREA);
    if (!aObjects || !bObjects) return null;
    const options = numberOptions(rng, total, max);
    const answerMode = pickAnswerMode(rng, level);
    return {
      id,
      template: 'addition',
      version: ADDITION_VERSION,
      seed,
      prompt: `Juntamos ${theArticle(object)} ${object.plural}. ¿${howMany(object)} hay en total?`,
      skill: 'addition',
      level,
      theme,
      objectKind: object.id,
      params: { template: 'addition', a, b, aObjects, bObjects },
      exposure: { mode: 'visible' },
      answerMode,
      options,
      solutionOptionId: `n${total}`,
    };
  },
};
