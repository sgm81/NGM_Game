import { THEME_OBJECTS, generateExercise } from '@nubo/exercise-generators';
import type { Exercise, ExerciseLevel, Skill, ThemeId } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { CATALOG, phraseText } from './catalog';
import { feedbackPhrase, promptPhrase } from './phrases';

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
