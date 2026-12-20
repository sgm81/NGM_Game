import { THEME_OBJECTS } from '@nubo/exercise-generators';
import { describe, expect, it } from 'vitest';
import { CATALOG, KEY_PATTERN, NUMBER_WORDS, segment } from './catalog';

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
