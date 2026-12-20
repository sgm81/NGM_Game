import { THEME_OBJECTS } from '@nubo/exercise-generators';
import { describe, expect, it } from 'vitest';
import { CATALOG, KEY_PATTERN, NUMBER_WORDS, numberWord, segment } from './catalog';

describe('catalog', () => {
  it('has kebab-case keys with a valid prefix and non-empty text', () => {
    const entries = Object.entries(CATALOG);
    expect(entries.length).toBeGreaterThan(30);
    for (const [key, text] of entries) {
      expect(key, key).toMatch(KEY_PATTERN);
      expect(text.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('has every object of every theme, with the plural of the generators', () => {
    for (const objects of Object.values(THEME_OBJECTS)) {
      for (const o of objects) expect(CATALOG[`obj-${o.id}`]).toBe(o.plural);
    }
  });

  it('has the numbers 1 to 10 in words', () => {
    for (let n = 1; n <= 10; n++) expect(CATALOG[`num-${n}`]).toBe(NUMBER_WORDS[n]);
    expect(CATALOG['num-10']).toBe('diez');
  });

  it('refuses unknown keys', () => {
    expect(() => segment('q-no-existe')).toThrow();
  });
});

describe('numbers in words (the keypad takes up to two digits)', () => {
  it('has the numbers 0 to 99, all different', () => {
    const words = Array.from({ length: 100 }, (_, n) => CATALOG[`num-${n}`]);
    expect(words.every((w) => typeof w === 'string' && w.length > 0)).toBe(true);
    expect(new Set(words).size).toBe(100);
  });

  it('says them in Spanish', () => {
    expect(numberWord(0)).toBe('cero');
    expect(numberWord(12)).toBe('doce');
    expect(numberWord(16)).toBe('dieciséis');
    expect(numberWord(21)).toBe('veintiuno');
    expect(numberWord(30)).toBe('treinta');
    expect(numberWord(47)).toBe('cuarenta y siete');
    expect(numberWord(99)).toBe('noventa y nueve');
    expect(() => numberWord(100)).toThrow();
  });
});
