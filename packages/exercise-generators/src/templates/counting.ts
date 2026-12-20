import { FULL_AREA, placeObjects } from '../layout';
import { maxValue } from '../validate';
import { howMany, numberOptions, pickTheme, type Template } from './common';

export const COUNTING_VERSION = 2;

export const countingTemplate: Template = {
  skill: 'counting',
  version: COUNTING_VERSION,
  build({ id, seed, level }, rng) {
    const { theme, object } = pickTheme(rng);
    const max = maxValue(level);
    const count = rng.int(1, max);
    const objects = placeObjects(rng, count, FULL_AREA);
    if (!objects) return null;
    return {
      id,
      template: 'counting',
      version: COUNTING_VERSION,
      seed,
      prompt: `¿${howMany(object)} ${object.plural} hay?`,
      skill: 'counting',
      level,
      theme,
      objectKind: object.id,
      params: { template: 'counting', count, objects },
      exposure: { mode: 'visible' },
      options: numberOptions(rng, count, max),
      solutionOptionId: `n${count}`,
    };
  },
};
