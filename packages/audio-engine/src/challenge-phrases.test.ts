import { describe, expect, it } from 'vitest';
import { KEY_PATTERN, phraseText } from './catalog';
import { challengeDonePhrase, challengeLeftPhrase, messagePhrase } from './phrases';

describe('phrases of messages and challenges (RF13, RF14)', () => {
  it('reads the adult text as written', () => {
    expect(phraseText(messagePhrase('¡Qué bien bailas, Nubo!'))).toBe('¡Qué bien bailas, Nubo!');
  });
  it('celebrates and then says the challenge message', () => {
    expect(phraseText(challengeDonePhrase('¡Tres días con Nubo!'))).toBe('¡Lo conseguiste! ¡Tres días con Nubo!');
  });
  it('says what is left, in singular and plural', () => {
    expect(phraseText(challengeLeftPhrase('days', 1))).toBe('Te falta un día.');
    expect(phraseText(challengeLeftPhrase('days', 2))).toBe('Te faltan dos días.');
    expect(phraseText(challengeLeftPhrase('stars', 1))).toBe('Te falta una estrella.');
    expect(phraseText(challengeLeftPhrase('stars', 12))).toBe('Te faltan doce estrellas.');
    expect(phraseText(challengeLeftPhrase('stars', 250))).toBe('Te faltan 250 estrellas.');
  });
  it('every key is valid', () => {
    for (const s of [...challengeDonePhrase('x'), ...challengeLeftPhrase('days', 3), ...messagePhrase('x')]) {
      expect(s.key).toMatch(KEY_PATTERN);
    }
  });
});
