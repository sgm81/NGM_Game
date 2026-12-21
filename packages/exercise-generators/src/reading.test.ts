import type { Exercise, LetterId, WordId } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import {
  CONFUSABLE_LETTERS,
  CONSONANTS,
  LETTERS,
  LETTER_NAMES,
  MODEL_WORDS,
  TWO_SYLLABLE_WORDS,
  VOWELS,
  WORDS,
  WORD_IDS,
  areConfusable,
  initialLetter,
  partnersOf,
  wordOfSyllables,
} from './reading';
import { LETTERS_VERSION } from './templates/letters';
import { SOUNDS_VERSION } from './templates/sounds';
import { variants } from './test-helpers';
import { validateExercise } from './validate';

type Letters = Extract<Exercise['params'], { template: 'letters' }>;
type Sounds = Extract<Exercise['params'], { template: 'sounds' }>;
const lettersOf = (e: Exercise): Letters => {
  if (e.params.template !== 'letters') throw new Error('template');
  return e.params;
};
const soundsOf = (e: Exercise): Sounds => {
  if (e.params.template !== 'sounds') throw new Error('template');
  return e.params;
};

describe('vocabulario de lectura (D4)', () => {
  it('es cerrado: 13 palabras con sílabas coherentes', () => {
    expect(WORD_IDS).toHaveLength(13);
    for (const id of WORD_IDS) {
      const w = WORDS[id];
      expect(w.id).toBe(id);
      // The syllables make the word, except «sol», whose only syllable is the word itself.
      expect(w.syllables.join('')).toBe(w.text);
      expect(w.text.startsWith(w.start)).toBe(true);
      expect(w.text).toBe(w.text.toLowerCase());
    }
  });

  it('seis pares comparten la sílaba inicial y tomate no tiene pareja', () => {
    expect(MODEL_WORDS).toHaveLength(12);
    expect(partnersOf('tomate')).toEqual([]);
    expect(partnersOf('sol')).toEqual(['sopa']);
    expect(partnersOf('luna')).toEqual(['lupa']);
  });

  it('las palabras de dos sílabas son las del nivel 2 y ninguna sílaba se confunde con otra palabra', () => {
    expect(TWO_SYLLABLE_WORDS).not.toContain('sol');
    expect(TWO_SYLLABLE_WORDS).not.toContain('tomate');
    expect(wordOfSyllables('pa', 'la')).toBe('pala');
    expect(wordOfSyllables('pa', 'na')).toBeNull();
  });

  it('las letras son diez, con el nombre que dice la voz, y los pares confundibles son simétricos', () => {
    expect(LETTERS).toEqual([...VOWELS, ...CONSONANTS]);
    expect(LETTERS.map((l) => LETTER_NAMES[l])).toEqual(['a', 'e', 'i', 'o', 'u', 'eme', 'pe', 'ese', 'ele', 'te']);
    expect(areConfusable('I', 'L')).toBe(true);
    expect(areConfusable('L', 'I')).toBe(true);
    expect(areConfusable('A', 'E')).toBe(false);
    expect(CONFUSABLE_LETTERS.length).toBeGreaterThan(5);
  });
});

describe('letras: 100 variantes por nivel (D5)', () => {
  for (const level of [1, 2] as const) {
    it(`Cien variantes válidas: nivel ${level}`, () => {
      for (const e of variants('letters', level)) {
        const p = lettersOf(e);
        expect(validateExercise(e), e.id).toEqual([]);
        expect(e.skill).toBe('letters');
        expect(e.version).toBe(LETTERS_VERSION);
        expect(e.answerMode).toBe('options');
        expect(e.exposure).toEqual({ mode: 'visible' });
        expect(e.options).toHaveLength(level === 1 ? 3 : 4);
        expect(new Set(p.letters).size).toBe(p.letters.length);
        expect(e.options.every((o) => o.kind === 'letter')).toBe(true);
        expect(e.options.find((o) => o.id === e.solutionOptionId)!.label).toBe(LETTER_NAMES[p.target]);
        expect(e.prompt).toBe(`Busca la letra ${LETTER_NAMES[p.target]}. Toca la letra.`);
      }
    });
  }

  it('el nivel 1 solo usa vocales y el nivel 2 siempre incluye una consonante', () => {
    for (const e of variants('letters', 1)) expect(lettersOf(e).letters.every((l) => VOWELS.includes(l))).toBe(true);
    const targets = new Set<LetterId>();
    for (const e of variants('letters', 2, 200)) {
      const p = lettersOf(e);
      expect(p.letters.some((l) => CONSONANTS.includes(l))).toBe(true);
      targets.add(p.target);
    }
    // Every letter is asked for at some point.
    expect(targets.size).toBe(10);
  });

  it('nunca van juntas dos letras confundibles', () => {
    for (const level of [1, 2] as const) {
      for (const e of variants('letters', level, 300)) {
        const { letters } = lettersOf(e);
        for (const a of letters) for (const b of letters) expect(areConfusable(a, b), `${a} ${b}`).toBe(false);
      }
    }
  });

  it('la misma semilla da el mismo ejercicio y la validación rechaza una letra confundible', () => {
    expect(generateExercise('letters', 2, 's', 3)).toEqual(generateExercise('letters', 2, 's', 3));
    const e = generateExercise('letters', 2, 's', 3);
    const p = lettersOf(e);
    const bad: Exercise = {
      ...e,
      params: { ...p, target: 'I', letters: ['I', 'L', 'A', 'M'] },
      options: ['I', 'L', 'A', 'M'].map((l, i) => ({ id: `l${i}`, label: LETTER_NAMES[l as LetterId], kind: 'letter' as const })),
      solutionOptionId: 'l0',
      prompt: 'Busca la letra i. Toca la letra.',
    };
    expect(validateExercise(bad).join()).toContain('look alike');
  });
});

describe('sonidos: 100 variantes por nivel (D5)', () => {
  it('Cien variantes válidas de nivel 1: la que empieza como el modelo y dos de otras letras', () => {
    for (const e of variants('sounds', 1)) {
      const p = soundsOf(e);
      const target = p.target!;
      const words = p.words!;
      expect(validateExercise(e), e.id).toEqual([]);
      expect(e.skill).toBe('sounds');
      expect(e.version).toBe(SOUNDS_VERSION);
      expect(e.options).toHaveLength(3);
      expect(e.options.every((o) => o.kind === 'word')).toBe(true);
      expect(e.prompt).toBe(`¿Cuál empieza como ${WORDS[target].text}? Toca el dibujo.`);
      expect(words).not.toContain(target);
      // Only one starts like the model, and no other starts with the model's letter.
      const same = words.filter((w) => WORDS[w].start === WORDS[target].start);
      expect(same).toHaveLength(1);
      expect(e.options.find((o) => o.id === e.solutionOptionId)!.label).toBe(WORDS[same[0]!].text);
      expect(words.filter((w) => initialLetter(w) === initialLetter(target))).toEqual(same);
      // No two options share an initial letter.
      expect(new Set(words.map(initialLetter)).size).toBe(3);
    }
  });

  it('Cien variantes válidas de nivel 2: la sílaba que falta, sin otra que forme palabra', () => {
    for (const e of variants('sounds', 2)) {
      const p = soundsOf(e);
      const word = p.word!;
      expect(validateExercise(e), e.id).toEqual([]);
      expect(e.options).toHaveLength(3);
      expect(e.options.every((o) => o.kind === 'syllable')).toBe(true);
      expect(e.prompt).toBe(`¿Qué sílaba falta en ${WORDS[word].text}? Toca la sílaba.`);
      expect(p.first).toBe(WORDS[word].syllables[0]);
      const [first, second] = WORDS[word].syllables as [string, string];
      expect(e.options.find((o) => o.id === e.solutionOptionId)!.label).toBe(second);
      expect(p.syllables!.filter((s) => wordOfSyllables(first, s) !== null)).toEqual([second]);
      expect(new Set(p.syllables!.map((s) => s[0])).size).toBe(3);
    }
  });

  it('todas las palabras salen como modelo y como dibujo', () => {
    const models = new Set<WordId>();
    for (const e of variants('sounds', 1, 300)) models.add(soundsOf(e).target!);
    expect(models.size).toBe(MODEL_WORDS.length);
    const drawn = new Set<WordId>();
    for (const e of variants('sounds', 2, 300)) drawn.add(soundsOf(e).word!);
    expect(drawn.size).toBe(TWO_SYLLABLE_WORDS.length);
  });

  it('la misma semilla da el mismo ejercicio y la validación rechaza una pareja equivocada', () => {
    for (const level of [1, 2] as const) expect(generateExercise('sounds', level, 's', 5)).toEqual(generateExercise('sounds', level, 's', 5));
    const e = generateExercise('sounds', 2, 'bad', 0);
    const p = soundsOf(e);
    const [first, second] = WORDS[p.word!].syllables as [string, string];
    // Replace a distractor with a syllable that makes another word.
    const other = TWO_SYLLABLE_WORDS.find((w) => w !== p.word && WORDS[w].syllables[0] === first);
    if (other) {
      const wrong = WORDS[other].syllables[1]!;
      const syllables = [second, wrong, p.syllables!.find((s) => s !== second && s !== wrong)!];
      const bad: Exercise = { ...e, params: { ...p, syllables }, options: syllables.map((s, i) => ({ id: `y${i}`, label: s, kind: 'syllable' as const })), solutionOptionId: 'y0' };
      expect(validateExercise(bad).join()).toContain('makes another word');
    }
  });
});
