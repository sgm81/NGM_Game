import type { EffectName } from '../ports';

/**
 * Sound effects of Nubo, described as notes and synthesized by code (see web-effects.ts).
 * Original work for Nubo, registered in assets/REGISTRO.md. No audio files.
 */
export interface Note {
  /** Frequency in Hz. */
  hz: number;
  /** Start, in seconds after the effect starts. */
  at: number;
  /** Length in seconds. */
  length: number;
}
export interface EffectSpec {
  wave: 'sine' | 'triangle';
  /** Peak gain of each note (0..1). */
  peak: number;
  notes: readonly Note[];
}

// C major pentatonic: friendly, never dissonant.
const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;
const A4 = 440;
const F4 = 349.23;
const G4 = 392;
const C4 = 261.63;
const G6 = 1568;

export const EFFECT_SPECS: Readonly<Record<EffectName, EffectSpec>> = {
  // Rising arpeggio, ~0.4 s.
  correct: {
    wave: 'triangle',
    peak: 0.22,
    notes: [
      { hz: C5, at: 0, length: 0.14 },
      { hz: E5, at: 0.11, length: 0.14 },
      { hz: G5, at: 0.22, length: 0.2 },
    ],
  },
  // Two soft, slow, gently falling notes on a pure sine, quieter than the success: a "hm?", not a buzzer.
  incorrect: {
    wave: 'sine',
    peak: 0.12,
    notes: [
      { hz: A4, at: 0, length: 0.16 },
      { hz: F4, at: 0.15, length: 0.2 },
    ],
  },
  // Longer, brighter arpeggio, ~1 s.
  done: {
    wave: 'triangle',
    peak: 0.22,
    notes: [
      { hz: C5, at: 0, length: 0.2 },
      { hz: E5, at: 0.16, length: 0.2 },
      { hz: G5, at: 0.32, length: 0.2 },
      { hz: C6, at: 0.48, length: 0.5 },
    ],
  },
  // The virtual world (RF17): three soft sounds for the circus props, quieter than the success.
  // A round, low «pum-pum».
  drum: {
    wave: 'sine',
    peak: 0.2,
    notes: [
      { hz: C4, at: 0, length: 0.18 },
      { hz: G4, at: 0.16, length: 0.22 },
    ],
  },
  // A small bell: a high, clear note and its fifth, ringing.
  bell: {
    wave: 'sine',
    peak: 0.16,
    notes: [
      { hz: C6, at: 0, length: 0.6 },
      { hz: G6, at: 0.02, length: 0.45 },
    ],
  },
  // A short, light «pop» that rises.
  pop: {
    wave: 'triangle',
    peak: 0.16,
    notes: [
      { hz: G5, at: 0, length: 0.1 },
      { hz: C6, at: 0.07, length: 0.14 },
    ],
  },
};
