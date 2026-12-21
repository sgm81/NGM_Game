import type { ExerciseOption, WordId } from '@nubo/shared-types';
import type { Rng } from '../prng';
import { MODEL_WORDS, TWO_SYLLABLE_WORDS, WORDS, WORD_IDS, initialLetter, partnersOf, SECOND_SYLLABLES, wordOfSyllables } from '../reading';
import type { Template } from './common';

export const SOUNDS_VERSION = 1;

export const initialPrompt = (target: WordId): string => `¿Cuál empieza como ${WORDS[target].text}? Toca el dibujo.`;
export const syllablePrompt = (word: WordId): string => `¿Qué sílaba falta en ${WORDS[word].text}? Toca la sílaba.`;

/** Level 1: the picture that starts like the model, and two that start with other letters (and not with each other's). */
export function buildInitial(rng: Rng): { target: WordId; words: WordId[]; solution: WordId } {
  const target = rng.pick(MODEL_WORDS);
  const solution = rng.pick(partnersOf(target));
  const letters = new Set([initialLetter(target), initialLetter(solution)]);
  const distractors: WordId[] = [];
  for (const w of rng.shuffle(WORD_IDS)) {
    if (distractors.length === 2) break;
    if (letters.has(initialLetter(w))) continue;
    letters.add(initialLetter(w));
    distractors.push(w);
  }
  return { target, words: rng.shuffle([solution, ...distractors]), solution };
}

/** Level 2: the second syllable of a word, among others that start with other letters and do not make another word. */
export function buildSyllable(rng: Rng): { word: WordId; syllables: string[]; solution: string } {
  const word = rng.pick(TWO_SYLLABLE_WORDS);
  const [first, solution] = WORDS[word].syllables as [string, string];
  const letters = new Set([solution[0]]);
  const distractors: string[] = [];
  for (const s of rng.shuffle(SECOND_SYLLABLES)) {
    if (distractors.length === 2) break;
    if (letters.has(s[0]!) || wordOfSyllables(first, s) !== null) continue;
    letters.add(s[0]!);
    distractors.push(s);
  }
  return { word, syllables: rng.shuffle([solution, ...distractors]), solution };
}

export const soundsTemplate: Template = {
  skill: 'sounds',
  version: SOUNDS_VERSION,
  build({ id, seed, level }, rng) {
    const base = { id, template: 'sounds', version: SOUNDS_VERSION, seed, skill: 'sounds' as const, level, theme: 'ballet-stage' as const, objectKind: 'sounds', exposure: { mode: 'visible' as const }, answerMode: 'options' as const };
    if (level === 1) {
      const s = buildInitial(rng);
      const options: ExerciseOption[] = s.words.map((w, i) => ({ id: `w${i}`, label: WORDS[w].text, kind: 'word' }));
      return {
        ...base,
        prompt: initialPrompt(s.target),
        params: { template: 'sounds', task: 'initial', target: s.target, words: s.words },
        options,
        solutionOptionId: `w${s.words.indexOf(s.solution)}`,
      };
    }
    const s = buildSyllable(rng);
    const options: ExerciseOption[] = s.syllables.map((y, i) => ({ id: `y${i}`, label: y, kind: 'syllable' }));
    return {
      ...base,
      prompt: syllablePrompt(s.word),
      params: { template: 'sounds', task: 'syllable', word: s.word, first: WORDS[s.word].syllables[0], syllables: s.syllables },
      options,
      solutionOptionId: `y${s.syllables.indexOf(s.solution)}`,
    };
  },
};
