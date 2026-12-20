import { phraseText, type Phrase } from './catalog';
import type { EffectName, Effects, Speaker } from './ports';

export interface FakeSpeaker extends Speaker {
  /** Keys of every phrase started, in order. */
  readonly spoken: string[][];
  /** Text of every phrase started, in order. */
  readonly spokenText: string[];
  /** Number of calls to `cancel`. */
  cancels: number;
  unlocked: number;
  /** Is a phrase being read right now. */
  readonly speaking: boolean;
  /** Ends the phrase being read, as if the voice had finished. */
  finish(): void;
  setAvailable(value: boolean): void;
}

/** Speaker for tests: records what would be said and lets the test decide when each phrase ends. */
export function createFakeSpeaker(available = true): FakeSpeaker {
  const spoken: string[][] = [];
  const spokenText: string[] = [];
  const listeners = new Set<() => void>();
  let current: (() => void) | null = null;
  let isAvailable = available;
  const fake: FakeSpeaker = {
    get available() {
      return isAvailable;
    },
    get spoken() {
      return spoken;
    },
    get spokenText() {
      return spokenText;
    },
    cancels: 0,
    unlocked: 0,
    get speaking() {
      return current !== null;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    speak(phrase: Phrase) {
      if (!isAvailable) return Promise.resolve();
      spoken.push(phrase.map((s) => s.key));
      spokenText.push(phraseText(phrase));
      return new Promise<void>((resolve) => {
        current = () => {
          current = null;
          resolve();
        };
      });
    },
    cancel() {
      fake.cancels++;
      current?.();
    },
    unlock() {
      fake.unlocked++;
    },
    finish() {
      current?.();
    },
    setAvailable(value) {
      isAvailable = value;
      listeners.forEach((l) => l());
    },
  };
  return fake;
}

export interface FakeEffects extends Effects {
  readonly played: EffectName[];
  stops: number;
  unlocked: number;
}

export function createFakeEffects(): FakeEffects {
  const played: EffectName[] = [];
  const fake: FakeEffects = {
    get played() {
      return played;
    },
    stops: 0,
    unlocked: 0,
    play: (name) => void played.push(name),
    stop: () => void fake.stops++,
    unlock: () => void fake.unlocked++,
  };
  return fake;
}
