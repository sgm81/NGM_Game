import type { ExerciseOption, LetterId } from '@nubo/shared-types';
import type { Rng } from '../prng';
import { CONSONANTS, LETTERS, LETTER_NAMES, VOWELS, areConfusable } from '../reading';
import type { Template } from './common';

export const LETTERS_VERSION = 1;

/** The question says the letter by its name; the child finds it among capitals. */
export const lettersPrompt = (target: LetterId): string => `Busca la letra ${LETTER_NAMES[target]}. Toca la letra.`;

export function buildLetters(rng: Rng, level: 1 | 2): { target: LetterId; letters: LetterId[] } {
  if (level === 1) {
    const letters = rng.shuffle(VOWELS).slice(0, 3);
    return { target: rng.pick(letters), letters };
  }
  // Level 2: half of the times the letter asked for is a consonant; there is always a consonant among the four.
  const target = rng.next() < 0.5 ? rng.pick(CONSONANTS) : rng.pick(VOWELS);
  const chosen: LetterId[] = [target];
  for (const candidate of rng.shuffle(LETTERS)) {
    if (chosen.length === 4) break;
    if (chosen.includes(candidate) || chosen.some((c) => areConfusable(c, candidate))) continue;
    // Keep a consonant in the set: the last place goes to one if none has come yet.
    if (chosen.length === 3 && !chosen.some((c) => CONSONANTS.includes(c)) && !CONSONANTS.includes(candidate)) continue;
    chosen.push(candidate);
  }
  return { target, letters: rng.shuffle(chosen) };
}

export const lettersTemplate: Template = {
  skill: 'letters',
  version: LETTERS_VERSION,
  build({ id, seed, level }, rng) {
    const { target, letters } = buildLetters(rng, level);
    const options: ExerciseOption[] = letters.map((l, i) => ({ id: `l${i}`, label: LETTER_NAMES[l], kind: 'letter' }));
    return {
      id,
      template: 'letters',
      version: LETTERS_VERSION,
      seed,
      prompt: lettersPrompt(target),
      skill: 'letters',
      level,
      theme: 'ballet-stage',
      objectKind: 'letters',
      params: { template: 'letters', target, letters },
      exposure: { mode: 'visible' },
      answerMode: 'options',
      options,
      solutionOptionId: `l${letters.indexOf(target)}`,
    };
  },
};
