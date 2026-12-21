import { THEME_OBJECTS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, ExerciseLevel, Skill, ThemeId } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { CATALOG, phraseText } from './catalog';
import { feedbackPhrase, promptPhrase, selectedPhrase } from './phrases';

const SKILLS: Skill[] = ['counting', 'comparison', 'addition'];
const LEVELS: ExerciseLevel[] = [1, 2];
const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();

describe('Lo que se oye coincide con lo escrito', () => {
  for (const skill of SKILLS) {
    for (const level of LEVELS) {
      it(`${skill} nivel ${level}: 100 variantes reales`, () => {
        const themes = new Set<ThemeId>();
        const kinds = new Set<string>();
        for (let i = 0; i < 100; i++) {
          const exercise = generateExercise(skill, level, 'phrases', i);
          themes.add(exercise.theme);
          kinds.add(exercise.objectKind);
          expect(normalize(phraseText(promptPhrase(exercise))), exercise.prompt).toBe(normalize(exercise.prompt));
        }
        expect(themes.size).toBe(4);
        expect(kinds.size).toBeGreaterThanOrEqual(8);
      });
    }
  }
});

/** The same exercise with every object of every theme and every possible solution. */
function allCombinations(): Exercise[] {
  const result: Exercise[] = [];
  for (const skill of SKILLS) {
    const base = generateExercise(skill, 2, 'combos', 0);
    for (const [theme, objects] of Object.entries(THEME_OBJECTS) as Array<[ThemeId, typeof THEME_OBJECTS[ThemeId]]>) {
      for (const object of objects) {
        const solutions =
          skill === 'comparison' ? ['left', 'right'] : Array.from({ length: 10 }, (_, i) => `n${i + 1}`);
        for (const solutionOptionId of solutions) {
          result.push({ ...base, theme, objectKind: object.id, solutionOptionId });
        }
      }
    }
  }
  return result;
}

describe('Catálogo completo', () => {
  it('cada fragmento usado existe en el catálogo con texto no vacío', () => {
    const combos = allCombinations();
    expect(combos.length).toBe(12 * 10 * 2 + 12 * 2);
    for (const exercise of combos) {
      const phrases = [
        promptPhrase(exercise),
        feedbackPhrase(exercise, 'correct'),
        feedbackPhrase(exercise, 'incorrect'),
      ];
      for (const phrase of phrases) {
        expect(phrase.length).toBeGreaterThan(0);
        for (const s of phrase) {
          expect(CATALOG[s.key], s.key).toBe(s.text);
          expect(s.text.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('Correcciones', () => {
  const addition = (solution: string): Exercise => ({ ...generateExercise('addition', 2, 'fb', 0), solutionOptionId: solution });

  it('acierto: «¡Magia!»', () => {
    expect(phraseText(feedbackPhrase(addition('n3'), 'correct'))).toBe('¡Magia!');
  });

  it('error con número: «¡Casi! Era el diez. ¡Vamos con otro!»', () => {
    expect(phraseText(feedbackPhrase(addition('n10'), 'incorrect'))).toBe('¡Casi! Era el diez. ¡Vamos con otro!');
  });

  it('error al comparar: dice el grupo', () => {
    const comparison = generateExercise('comparison', 1, 'fb', 0);
    expect(phraseText(feedbackPhrase({ ...comparison, solutionOptionId: 'left' }, 'incorrect'))).toBe(
      '¡Casi! Era el grupo de la izquierda. ¡Vamos con otro!',
    );
    expect(phraseText(feedbackPhrase({ ...comparison, solutionOptionId: 'right' }, 'incorrect'))).toBe(
      '¡Casi! Era el grupo de la derecha. ¡Vamos con otro!',
    );
  });
});

describe('La misma frase para el mismo ejercicio', () => {
  it('da la misma secuencia de claves al construirla dos veces, también con un ejercicio regenerado', () => {
    for (const skill of SKILLS) {
      for (let i = 0; i < 20; i++) {
        const a = generateExercise(skill, 2, 'same', i);
        const b = generateExercise(skill, 2, 'same', i);
        const keys = (e: Exercise) => promptPhrase(e).map((s) => s.key);
        expect(keys(a)).toEqual(keys(b));
        expect(keys(a)).toEqual(keys(structuredClone(a)));
      }
    }
  });
});

describe('«Mira y cuenta» (RF21)', () => {
  const memory: Exercise[] = [];
  for (let i = 0; memory.length < 120 && i < 3000; i++) {
    const e = generateExercise('counting', 2, 'mira', i, { brief: true });
    if (e.exposure.mode === 'brief') memory.push(e);
  }

  it('lo que se oye coincide con lo escrito en 100 variantes de todos los temas', () => {
    expect(memory.length).toBeGreaterThanOrEqual(100);
    expect(new Set(memory.map((e) => e.theme)).size).toBe(4);
    for (const e of memory) {
      expect(normalize(phraseText(promptPhrase(e))), e.prompt).toBe(normalize(e.prompt));
      for (const s of promptPhrase(e)) expect(CATALOG[s.key], s.key).toBe(s.text);
    }
  });

  it('con perlas: «Mira las perlas. ¿Cuántas había?»', () => {
    const base = memory[0]!;
    const pearls = { ...base, theme: 'magic-sea' as const, objectKind: 'pearl' };
    expect(phraseText(promptPhrase(pearls))).toBe('Mira las perlas. ¿Cuántas había?');
  });

  it('con un objeto masculino concuerda: «Mira los … ¿Cuántos había?»', () => {
    const male = memory.find((e) => e.prompt.startsWith('Mira los'))!;
    expect(phraseText(promptPhrase(male))).toMatch(/^Mira los .+\. ¿Cuántos había\?$/);
  });
});

describe('diploma phrase (RF16)', () => {
  it('says the new diploma sentence from catalog segments', async () => {
    const { diplomaPhrase } = await import('./phrases');
    expect(diplomaPhrase().map((s) => s.text).join(' ')).toBe('¡Tienes un diploma nuevo!');
  });
});

describe('Formas: lo que se oye coincide con lo escrito, con el género correcto', () => {
  for (const level of [1, 2] as const) {
    it(`nivel ${level}: 100 variantes reales`, () => {
      const prompts = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const exercise = generateExercise('shapes', level, 'phrases-shapes', i);
        expect(normalize(phraseText(promptPhrase(exercise))), exercise.prompt).toBe(normalize(exercise.prompt));
        for (const s of promptPhrase(exercise)) expect(CATALOG[s.key], s.key).toBe(s.text);
        prompts.add(exercise.prompt);
      }
      expect(prompts.size).toBeGreaterThanOrEqual(level === 1 ? 4 : 2);
    });
  }

  it('«¿Dónde está el círculo? Toca la figura.» y las frases de nivel 2', () => {
    const named = (kind: string) => {
      for (let i = 0; i < 500; i++) {
        const e = generateExercise('shapes', 1, 'named', i);
        if (e.params.template === 'shapes' && e.params.target === kind) return e;
      }
      throw new Error(kind);
    };
    expect(phraseText(promptPhrase(named('circle')))).toBe('¿Dónde está el círculo? Toca la figura.');
    expect(phraseText(promptPhrase(named('rectangle')))).toBe('¿Dónde está el rectángulo? Toca la figura.');
    const prompts = new Set(Array.from({ length: 40 }, (_, i) => phraseText(promptPhrase(generateExercise('shapes', 2, 'lvl2', i)))));
    expect([...prompts].sort()).toEqual([
      '¿Cuál tiene la misma forma que el modelo? Toca la figura.',
      '¿Cuál tiene una forma distinta? Toca la figura.',
    ]);
  });

  it('la corrección dice la forma: «¡Casi! Era el cuadrado. ¡Vamos con otro!»', () => {
    let found: Exercise | null = null;
    for (let i = 0; i < 500 && !found; i++) {
      const e = generateExercise('shapes', 1, 'fbshape', i);
      if (e.params.template === 'shapes' && e.params.target === 'square') found = e;
    }
    expect(phraseText(feedbackPhrase(found!, 'incorrect'))).toBe('¡Casi! Era el cuadrado. ¡Vamos con otro!');
    expect(phraseText(feedbackPhrase(found!, 'correct'))).toBe('¡Magia!');
  });

  it('al tocar una figura se dice su nombre, y «Toca ¡Listo!» la primera vez', () => {
    const e = generateExercise('shapes', 1, 'sel', 3);
    if (e.params.template !== 'shapes') throw new Error('template');
    const name = (i: number) => ({ circle: 'círculo', square: 'cuadrado', triangle: 'triángulo', rectangle: 'rectángulo' })[e.params.template === 'shapes' ? e.params.shapes[i]!.kind : 'circle'];
    expect(phraseText(selectedPhrase('f0', true, e)!)).toBe(`${name(0)}. Toca ¡Listo!`);
    expect(phraseText(selectedPhrase('f1', false, e)!)).toBe(name(1));
    expect(selectedPhrase('f0', true)).toBeNull();
  });

  it('el catálogo tiene las cuatro formas y sus fragmentos de pregunta', () => {
    expect(['sh-circle', 'sh-square', 'sh-triangle', 'sh-rectangle'].map((k) => CATALOG[k])).toEqual(['círculo', 'cuadrado', 'triángulo', 'rectángulo']);
    for (const key of ['q-donde-esta-el', 'q-misma-forma', 'q-forma-distinta', 'q-toca-la-figura']) expect(CATALOG[key]).toBeTruthy();
  });
});

describe('Series: lo que se oye coincide con lo escrito, con el género correcto', () => {
  const seriesParams = (e: Exercise) => {
    if (e.params.template !== 'series') throw new Error('template');
    return e.params;
  };

  for (const level of [1, 2] as const) {
    it(`nivel ${level}: 100 variantes reales`, () => {
      const prompts = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const exercise = generateExercise('series', level, 'phrases-series', i);
        expect(normalize(phraseText(promptPhrase(exercise))), exercise.prompt).toBe(normalize(exercise.prompt));
        for (const s of promptPhrase(exercise)) expect(CATALOG[s.key], s.key).toBe(s.text);
        // Every option and the correction use only catalog words.
        for (const o of exercise.options) {
          for (const s of selectedPhrase(o.id, true, exercise)!) expect(CATALOG[s.key], s.key).toBe(s.text);
        }
        for (const s of feedbackPhrase(exercise, 'incorrect')) expect(CATALOG[s.key], s.key).toBe(s.text);
        prompts.add(exercise.prompt);
      }
      expect(prompts.size).toBe(level === 1 ? 1 : 2);
    });
  }

  it('«¿Qué va después? Toca la figura.» y «¿Qué falta? Toca la figura.»', () => {
    const texts = new Set<string>();
    for (let i = 0; i < 60; i++) texts.add(phraseText(promptPhrase(generateExercise('series', 2, 'prompts', i))));
    expect([...texts].sort()).toEqual(['¿Qué falta? Toca la figura.', '¿Qué va después? Toca la figura.']);
  });

  it('la corrección concuerda en género: «la estrella», «el corazón», «el celeste»', () => {
    const seen = new Map<string, string>();
    for (const level of [1, 2] as const) {
      for (let i = 0; i < 400; i++) {
        const e = generateExercise('series', level, 'fbseries', i);
        const p = seriesParams(e);
        const right = p.choices[Number(e.solutionOptionId.slice(1))]!;
        const word = p.attribute === 'shape' ? right.kind : right.color;
        seen.set(word, phraseText(feedbackPhrase(e, 'incorrect')));
      }
    }
    expect(seen.get('star')).toBe('¡Casi! Era la estrella. ¡Vamos con otro!');
    expect(seen.get('heart')).toBe('¡Casi! Era el corazón. ¡Vamos con otro!');
    expect(seen.get('circle')).toBe('¡Casi! Era el círculo. ¡Vamos con otro!');
    expect(seen.get('sky')).toBe('¡Casi! Era el celeste. ¡Vamos con otro!');
    expect(seen.get('orange')).toBe('¡Casi! Era el teja. ¡Vamos con otro!');
  });

  it('al tocar una opción se dice su figura o su color, y «Toca ¡Listo!» la primera vez', () => {
    const e = generateExercise('series', 1, 'sel', 3);
    const p = seriesParams(e);
    const word = (i: number) =>
      p.attribute === 'shape'
        ? { circle: 'círculo', square: 'cuadrado', triangle: 'triángulo', star: 'estrella', heart: 'corazón' }[p.choices[i]!.kind]
        : { berry: 'granate', gold: 'dorado', sky: 'celeste', mint: 'menta', violet: 'violeta', orange: 'teja' }[p.choices[i]!.color];
    expect(phraseText(selectedPhrase('s0', true, e)!)).toBe(`${word(0)}. Toca ¡Listo!`);
    expect(phraseText(selectedPhrase('s1', false, e)!)).toBe(word(1));
    expect(selectedPhrase('s0', true)).toBeNull();
  });

  it('el catálogo tiene las figuras, los colores y los fragmentos nuevos', () => {
    expect(['sr-circle', 'sr-square', 'sr-triangle', 'sr-star', 'sr-heart'].map((k) => CATALOG[k])).toEqual(['círculo', 'cuadrado', 'triángulo', 'estrella', 'corazón']);
    expect(['sr-berry', 'sr-gold', 'sr-sky', 'sr-mint', 'sr-violet', 'sr-orange'].map((k) => CATALOG[k])).toEqual(['granate', 'dorado', 'celeste', 'menta', 'violeta', 'teja']);
    for (const key of ['q-que-va-despues', 'q-que-falta', 'fb-casi-era-la']) expect(CATALOG[key]).toBeTruthy();
  });
});

describe('Lectura: lo que se oye coincide con lo escrito y nunca es un fonema suelto', () => {
  const cases: Array<['letters' | 'sounds', ExerciseLevel]> = [['letters', 1], ['letters', 2], ['sounds', 1], ['sounds', 2]];
  /** Everything the voice may say in the reading skills: a letter name, a word, a syllable, or a fixed sentence. */
  const keysOf = (exercise: Exercise) => {
    const keys = new Set<string>();
    for (const s of promptPhrase(exercise)) keys.add(s.key);
    for (const o of exercise.options) for (const s of selectedPhrase(o.id, true, exercise)!) keys.add(s.key);
    for (const s of feedbackPhrase(exercise, 'incorrect')) keys.add(s.key);
    return keys;
  };

  for (const [skill, level] of cases) {
    it(`${skill} nivel ${level}: 100 variantes reales`, () => {
      for (let i = 0; i < 100; i++) {
        const exercise = generateExercise(skill, level, 'phrases-reading', i);
        expect(normalize(phraseText(promptPhrase(exercise))), exercise.prompt).toBe(normalize(exercise.prompt));
        for (const key of keysOf(exercise)) expect(CATALOG[key], key).toBeTruthy();
        for (const s of promptPhrase(exercise)) expect(CATALOG[s.key], s.key).toBe(s.text);
      }
    });
  }

  it('ningún fragmento de lectura es un sonido suelto: solo letras con su nombre, palabras y sílabas', () => {
    // A phoneme would be a single consonant letter or a «mmm»; the names of the consonants are whole words.
    for (const [key, text] of Object.entries(CATALOG)) {
      if (!/^(lt|wr|sy)-/.test(key)) continue;
      expect(text, key).not.toMatch(/^[bcdfghjklmnñpqrstvwxyz]$|^\/|(.)\1\1/i);
    }
    expect(['lt-a', 'lt-m', 'lt-s', 'lt-l', 'lt-p', 'lt-t'].map((k) => CATALOG[k])).toEqual(['a', 'eme', 'ese', 'ele', 'pe', 'te']);
  });

  it('el enunciado de letras dice el nombre y el de sonidos dice la palabra entera', () => {
    const letters = generateExercise('letters', 2, 'say', 0);
    const target = letters.params.template === 'letters' ? letters.params.target : 'A';
    expect(phraseText(promptPhrase(letters))).toBe(`Busca la letra ${CATALOG[`lt-${target.toLowerCase()}`]}. Toca la letra.`);
    const initial = generateExercise('sounds', 1, 'say', 0);
    expect(phraseText(promptPhrase(initial))).toMatch(/^¿Cuál empieza como \w+\? Toca el dibujo\.$/);
    const syllable = generateExercise('sounds', 2, 'say', 0);
    expect(phraseText(promptPhrase(syllable))).toMatch(/^¿Qué sílaba falta en \w+\? Toca la sílaba\.$/);
  });

  it('al tocar una opción se dice su letra, su palabra o su sílaba, y «Toca ¡Listo!» la primera vez', () => {
    const letters = generateExercise('letters', 2, 'sel', 1);
    const p = letters.params.template === 'letters' ? letters.params : null!;
    expect(phraseText(selectedPhrase('l0', true, letters)!)).toBe(`${CATALOG[`lt-${p.letters[0]!.toLowerCase()}`]}. Toca ¡Listo!`);
    const words = generateExercise('sounds', 1, 'sel', 1);
    const w = words.params.template === 'sounds' ? words.params.words![1]! : null!;
    expect(phraseText(selectedPhrase('w1', false, words)!)).toBe(w);
    const syllables = generateExercise('sounds', 2, 'sel', 1);
    const y = syllables.params.template === 'sounds' ? syllables.params.syllables![2]! : null!;
    expect(phraseText(selectedPhrase('y2', false, syllables)!)).toBe(y);
  });

  it('la corrección dice la solución: «la eme» con artículo, la palabra y la sílaba sin él', () => {
    const seen = new Map<string, string>();
    for (const [skill, level] of cases) {
      for (let i = 0; i < 200; i++) {
        const e = generateExercise(skill, level, 'fbreading', i);
        seen.set(`${skill}${level}`, phraseText(feedbackPhrase(e, 'incorrect')));
        if (skill === 'letters' && e.params.template === 'letters' && e.params.target === 'M') seen.set('M', phraseText(feedbackPhrase(e, 'incorrect')));
      }
    }
    expect(seen.get('M')).toBe('¡Casi! Era la eme. ¡Vamos con otro!');
    expect(seen.get('sounds1')).toMatch(/^¡Casi! Era \w+\. ¡Vamos con otro!$/);
    expect(seen.get('sounds2')).toMatch(/^¡Casi! Era \w{2}\. ¡Vamos con otro!$/);
  });
});
