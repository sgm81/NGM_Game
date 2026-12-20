import type { Phrase } from './catalog';

/** Reads phrases aloud. The implementation (device voice, recorded clips) is replaceable. */
export interface Speaker {
  /** There is a Spanish voice that can read. May turn true later (voices load lazily). */
  readonly available: boolean;
  /** Calls back when `available` changes. Returns the unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Resolves when the phrase ends or is cancelled. Never rejects. */
  speak(phrase: Phrase): Promise<void>;
  cancel(): void;
  /** Call inside a tap or click: browsers only allow sound after a gesture. */
  unlock(): void;
}

export type EffectName = 'correct' | 'incorrect' | 'done' | 'drum' | 'bell' | 'pop';

export interface Effects {
  play(name: EffectName): void;
  stop(): void;
  /** Call inside a tap or click. */
  unlock(): void;
}
