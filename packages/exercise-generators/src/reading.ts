import type { LetterId, WordId } from '@nubo/shared-types';

/** The ten letters of the reading skills: the five vowels and the frequent consonants (D5). */
export const VOWELS: readonly LetterId[] = ['A', 'E', 'I', 'O', 'U'];
export const CONSONANTS: readonly LetterId[] = ['M', 'P', 'S', 'L', 'T'];
export const LETTERS: readonly LetterId[] = [...VOWELS, ...CONSONANTS];

/**
 * Name of each letter, as the voice says it and as it is written for screen readers. The voice never says
 * an isolated phoneme («/m/»): only the name of the letter («eme»).
 */
export const LETTER_NAMES: Record<LetterId, string> = {
  A: 'a',
  E: 'e',
  I: 'i',
  O: 'o',
  U: 'u',
  M: 'eme',
  P: 'pe',
  S: 'ese',
  L: 'ele',
  T: 'te',
};

/** Pairs of capital letters that look alike at a glance: they never come together in an exercise (D5). */
export const CONFUSABLE_LETTERS: ReadonlyArray<readonly [string, string]> = [
  ['I', 'L'],
  ['I', 'T'],
  ['M', 'N'],
  ['P', 'R'],
  ['P', 'B'],
  ['E', 'F'],
  ['O', 'Q'],
  ['O', 'C'],
  ['O', 'D'],
  ['U', 'V'],
  ['M', 'W'],
  ['S', 'Z'],
];

export function areConfusable(a: string, b: string): boolean {
  return CONFUSABLE_LETTERS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

export interface WordInfo {
  id: WordId;
  /** The word as it is written and said. */
  text: string;
  /** Syllables in lower case. */
  syllables: readonly string[];
  /** The syllable (or sound) it starts with. «sol» and «sopa» both start with `so`. */
  start: string;
  gender: 'm' | 'f';
}

/**
 * The closed vocabulary (D4): concrete things a 5-year-old sees every day, easy to draw. Six pairs share their first
 * syllable (the only possible models of level 1); «tomate» has no partner and only ever appears as a distractor.
 */
export const WORDS: Record<WordId, WordInfo> = {
  luna: { id: 'luna', text: 'luna', syllables: ['lu', 'na'], start: 'lu', gender: 'f' },
  lupa: { id: 'lupa', text: 'lupa', syllables: ['lu', 'pa'], start: 'lu', gender: 'f' },
  casa: { id: 'casa', text: 'casa', syllables: ['ca', 'sa'], start: 'ca', gender: 'f' },
  cama: { id: 'cama', text: 'cama', syllables: ['ca', 'ma'], start: 'ca', gender: 'f' },
  pato: { id: 'pato', text: 'pato', syllables: ['pa', 'to'], start: 'pa', gender: 'm' },
  pala: { id: 'pala', text: 'pala', syllables: ['pa', 'la'], start: 'pa', gender: 'f' },
  sol: { id: 'sol', text: 'sol', syllables: ['sol'], start: 'so', gender: 'm' },
  sopa: { id: 'sopa', text: 'sopa', syllables: ['so', 'pa'], start: 'so', gender: 'f' },
  mano: { id: 'mano', text: 'mano', syllables: ['ma', 'no'], start: 'ma', gender: 'f' },
  mapa: { id: 'mapa', text: 'mapa', syllables: ['ma', 'pa'], start: 'ma', gender: 'm' },
  oso: { id: 'oso', text: 'oso', syllables: ['o', 'so'], start: 'o', gender: 'm' },
  ojo: { id: 'ojo', text: 'ojo', syllables: ['o', 'jo'], start: 'o', gender: 'm' },
  tomate: { id: 'tomate', text: 'tomate', syllables: ['to', 'ma', 'te'], start: 'to', gender: 'm' },
};

export const WORD_IDS = Object.keys(WORDS) as WordId[];

/** Words of exactly two syllables: the ones of level 2 (the second syllable is the missing one). */
export const TWO_SYLLABLE_WORDS: readonly WordId[] = WORD_IDS.filter((w) => WORDS[w].syllables.length === 2);

/** Initial capital letter of a word. Two options of an exercise never share it unless it is the point (the pair). */
export const initialLetter = (word: WordId): string => WORDS[word].text[0]!.toUpperCase();

/** Words (other than itself) that start with the same syllable as `word`. */
export const partnersOf = (word: WordId): WordId[] => WORD_IDS.filter((w) => w !== word && WORDS[w].start === WORDS[word].start);

/** Words that can be the model of level 1: the ones that have a partner. */
export const MODEL_WORDS: readonly WordId[] = WORD_IDS.filter((w) => partnersOf(w).length > 0);

/** The word these two syllables make, if they make one of the vocabulary. */
export const wordOfSyllables = (first: string, second: string): WordId | null =>
  TWO_SYLLABLE_WORDS.find((w) => WORDS[w].syllables[0] === first && WORDS[w].syllables[1] === second) ?? null;

/** The second syllables of the vocabulary, the pool of the options of level 2. */
export const SECOND_SYLLABLES: readonly string[] = [...new Set(TWO_SYLLABLE_WORDS.map((w) => WORDS[w].syllables[1]!))];
