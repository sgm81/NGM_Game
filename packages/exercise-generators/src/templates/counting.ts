import { FULL_AREA, placeObjects } from '../layout';
import { maxValue } from '../validate';
import { BRIEF_EXPOSURE_MS } from '@nubo/exercise-engine';
import type { ExerciseExposure } from '@nubo/shared-types';
import {
  BRIEF_MAX_COUNT,
  BRIEF_SHARE,
  howMany,
  numberOptions,
  pickAnswerMode,
  pickTheme,
  theArticle,
  type Template,
} from './common';

export const COUNTING_VERSION = 4;

export const countingTemplate: Template = {
  skill: 'counting',
  version: COUNTING_VERSION,
  build({ id, seed, level, brief }, rng) {
    const { theme, object } = pickTheme(rng);
    const max = maxValue(level);
    const count = rng.int(1, max);
    const objects = placeObjects(rng, count, FULL_AREA);
    if (!objects) return null;
    const options = numberOptions(rng, count, max);
    const answerMode = pickAnswerMode(rng, level);
    // «Mira y cuenta»: a LAST draw, and only when it can apply, so nothing else of a seed depends on it.
    const memory = brief === true && level === 2 && count <= BRIEF_MAX_COUNT && rng.next() < BRIEF_SHARE;
    const exposure: ExerciseExposure = memory ? { mode: 'brief', durationMs: BRIEF_EXPOSURE_MS } : { mode: 'visible' };
    return {
      id,
      template: 'counting',
      version: COUNTING_VERSION,
      seed,
      prompt: memory
        ? `Mira ${theArticle(object)} ${object.plural}. ¿${howMany(object)} había?`
        : `¿${howMany(object)} ${object.plural} hay?`,
      skill: 'counting',
      level,
      theme,
      objectKind: object.id,
      params: { template: 'counting', count, objects },
      exposure,
      answerMode,
      options,
      solutionOptionId: `n${count}`,
    };
  },
};
