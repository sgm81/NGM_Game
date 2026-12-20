import { describe, expect, it } from 'vitest';
import { generateExercise } from './generate';
import { THEME_IDS, THEME_OBJECTS, objectInfo } from './themes';

describe('themes (D1)', () => {
  it('has four themes, each with three objects with plural and gender', () => {
    expect(THEME_IDS).toEqual(['enchanted-forest', 'floating-islands', 'magic-sea', 'ballet-stage']);
    for (const theme of THEME_IDS) {
      expect(THEME_OBJECTS[theme]).toHaveLength(3);
      for (const object of THEME_OBJECTS[theme]) {
        expect(object.plural.length).toBeGreaterThan(2);
        expect(['f', 'm']).toContain(object.gender);
      }
    }
  });

  it('the ballet stage counts dancers, ballet shoes and tutus', () => {
    expect(THEME_OBJECTS['ballet-stage'].map((o) => [o.id, o.plural, o.gender])).toEqual([
      ['dancer', 'bailarinas', 'f'],
      ['ballet-shoe', 'zapatillas de ballet', 'f'],
      ['tutu', 'tutús', 'm'],
    ]);
    expect(objectInfo('ballet-stage', 'tutu').plural).toBe('tutús');
  });

  it('Los cuatro temas aparecen: each one is 15 % to 35 % of 400 exercises', () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 400; i++) {
      const theme = generateExercise('counting', 2, 'themes-share', i).theme;
      counts.set(theme, (counts.get(theme) ?? 0) + 1);
    }
    expect([...counts.keys()].sort()).toEqual([...THEME_IDS].sort());
    for (const theme of THEME_IDS) {
      const share = (counts.get(theme) ?? 0) / 400;
      expect(share, theme).toBeGreaterThanOrEqual(0.15);
      expect(share, theme).toBeLessThanOrEqual(0.35);
    }
  });

  it('asks about the dancers in Spanish with the right gender', () => {
    const prompts = new Set<string>();
    for (let i = 0; i < 600; i++) {
      const e = generateExercise('counting', 1, 'ballet-prompts', i);
      if (e.theme === 'ballet-stage') prompts.add(e.prompt);
    }
    expect(prompts).toContain('¿Cuántas bailarinas hay?');
    expect(prompts).toContain('¿Cuántas zapatillas de ballet hay?');
    expect(prompts).toContain('¿Cuántos tutús hay?');
  });
});
