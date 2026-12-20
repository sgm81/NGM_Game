import { COMPARISON_OBJECT_RADIUS, LEFT_AREA, RIGHT_AREA, placeObjects } from '../layout';
import { maxValue } from '../validate';
import { pickTheme, type Template } from './common';

export const COMPARISON_VERSION = 3;

export const comparisonTemplate: Template = {
  skill: 'comparison',
  version: COMPARISON_VERSION,
  build({ id, seed, level }, rng) {
    const { theme, object } = pickTheme(rng);
    const max = maxValue(level);
    const minDiff = level === 1 ? 2 : 1;
    const small = rng.int(1, max - minDiff);
    const big = rng.int(small + minDiff, max);
    // The side holding the larger group is a fair coin (50 %).
    const bigOnLeft = rng.next() < 0.5;
    const left = bigOnLeft ? big : small;
    const right = bigOnLeft ? small : big;
    const leftObjects = placeObjects(rng, left, LEFT_AREA, COMPARISON_OBJECT_RADIUS);
    const rightObjects = placeObjects(rng, right, RIGHT_AREA, COMPARISON_OBJECT_RADIUS);
    if (!leftObjects || !rightObjects) return null;
    return {
      id,
      template: 'comparison',
      version: COMPARISON_VERSION,
      seed,
      prompt: `¿Dónde hay más ${object.plural}? Toca el grupo.`,
      skill: 'comparison',
      level,
      theme,
      objectKind: object.id,
      params: { template: 'comparison', left, right, leftObjects, rightObjects, ask: 'more' },
      exposure: { mode: 'visible' },
      answerMode: 'options',
      options: [
        { id: 'left', label: 'Izquierda', kind: 'group' },
        { id: 'right', label: 'Derecha', kind: 'group' },
      ],
      solutionOptionId: bigOnLeft ? 'left' : 'right',
    };
  },
};
