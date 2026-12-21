import { describe, expect, it } from 'vitest';
import { CATALOG, KEY_PATTERN, phraseText } from './catalog';
import { EFFECT_SPECS } from './assets/effect-specs';
import { createNarrator } from './narrator';
import { WORLD_PHRASE_NAMES, worldPhrase } from './phrases';
import { createFakeEffects, createFakeSpeaker } from './testing';

describe('phrases of the virtual world (RF17)', () => {
  it('builds every phrase from catalog fragments with text', () => {
    expect(WORLD_PHRASE_NAMES.length).toBeGreaterThanOrEqual(14);
    for (const name of WORLD_PHRASE_NAMES) {
      const phrase = worldPhrase(name);
      expect(phrase.length, name).toBeGreaterThan(0);
      for (const s of phrase) {
        expect(s.key).toMatch(KEY_PATTERN);
        expect(CATALOG[s.key], s.key).toBe(s.text);
        expect(s.text.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('says the welcome and the goodbye', () => {
    expect(phraseText(worldPhrase('welcome'))).toBe('Este es tu rincón del circo. ¡Toca lo que quieras!');
    expect(phraseText(worldPhrase('goodbye'))).toBe('¡Qué rato tan bonito! Hasta pronto.');
  });
});

describe('effects of the props', () => {
  it('are soft: not louder than the success sound', () => {
    for (const name of ['drum', 'bell', 'pop'] as const) {
      expect(EFFECT_SPECS[name].peak, name).toBeLessThanOrEqual(EFFECT_SPECS.correct.peak);
      expect(EFFECT_SPECS[name].notes.length).toBeGreaterThan(0);
      expect(Math.max(...EFFECT_SPECS[name].notes.map((n) => n.at + n.length))).toBeLessThan(1);
    }
  });

  it('narrator.play plays an effect, and nothing with the sound off', () => {
    const effects = createFakeEffects();
    const narrator = createNarrator({ speaker: createFakeSpeaker(), effects });
    narrator.play('bell');
    narrator.setEnabled(false);
    narrator.play('drum');
    narrator.setEnabled(true);
    narrator.play('pop');
    expect(effects.played).toEqual(['bell', 'pop']);
  });
});
