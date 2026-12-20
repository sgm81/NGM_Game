import { phraseText, type Phrase } from './catalog';
import type { Speaker } from './ports';

/** The parts of the browser's speech synthesis that Nubo uses, so tests can inject a fake. */
export interface VoiceLike {
  lang: string;
  name?: string;
}
export interface UtteranceLike {
  text: string;
  lang: string;
  voice: VoiceLike | null;
  rate: number;
  pitch: number;
  volume: number;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
export interface SpeechSynthesisLike {
  getVoices(): VoiceLike[];
  speak(utterance: UtteranceLike): void;
  cancel(): void;
  addEventListener(type: 'voiceschanged', listener: () => void): void;
  removeEventListener(type: 'voiceschanged', listener: () => void): void;
}
export interface SpeechEnv {
  speechSynthesis?: SpeechSynthesisLike;
  SpeechSynthesisUtterance?: new (text: string) => UtteranceLike;
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** How long `speak` waits for lazily loaded voices before giving up and staying silent (D4). */
export const VOICE_WAIT_MS = 1000;
/** Some browsers never fire `end`; a phrase is considered over after this long at most. */
const maxSpeakMs = (text: string) => 4000 + text.length * 120;

/** Picks `es-ES` first, then any `es`. */
export function pickSpanishVoice(voices: readonly VoiceLike[]): VoiceLike | null {
  const lang = (v: VoiceLike) => v.lang.replace('_', '-').toLowerCase();
  return voices.find((v) => lang(v).startsWith('es-es')) ?? voices.find((v) => /^es(-|$)/.test(lang(v))) ?? null;
}

/** Speaker backed by the device's voice (Web Speech API). Silent when there is no Spanish voice. */
export function createWebSpeechSpeaker(env: SpeechEnv): Speaker {
  const synth = env.speechSynthesis;
  const Utterance = env.SpeechSynthesisUtterance;
  const listeners = new Set<() => void>();
  let voice: VoiceLike | null = null;
  let available = false;
  let cancelCurrent: (() => void) | null = null;

  const refresh = () => {
    const found = synth ? pickSpanishVoice(synth.getVoices()) : null;
    const next = found !== null && Utterance !== undefined;
    voice = found;
    if (next !== available) {
      available = next;
      listeners.forEach((l) => l());
    }
  };
  if (synth && Utterance) {
    refresh();
    synth.addEventListener('voiceschanged', refresh);
  }

  /** Resolves with the voice, waiting up to VOICE_WAIT_MS if voices are still loading. */
  const voiceReady = (): Promise<VoiceLike | null> => {
    if (voice || !synth) return Promise.resolve(voice);
    return new Promise((resolve) => {
      const done = () => {
        env.clearTimeout(timer);
        synth.removeEventListener('voiceschanged', onChange);
        resolve(voice);
      };
      const onChange = () => {
        refresh();
        if (voice) done();
      };
      const timer = env.setTimeout(done, VOICE_WAIT_MS);
      synth.addEventListener('voiceschanged', onChange);
    });
  };

  return {
    get available() {
      return available;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async speak(phrase: Phrase) {
      if (!synth || !Utterance) return;
      const chosen = await voiceReady();
      if (!chosen) return;
      const text = phraseText(phrase);
      await new Promise<void>((resolve) => {
        const utterance = new Utterance(text);
        utterance.voice = chosen as VoiceLike;
        utterance.lang = chosen.lang;
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          env.clearTimeout(guard);
          if (cancelCurrent === finish) cancelCurrent = null;
          resolve();
        };
        const guard = env.setTimeout(finish, maxSpeakMs(text));
        utterance.onend = finish;
        utterance.onerror = finish;
        cancelCurrent = finish;
        try {
          synth.speak(utterance);
        } catch {
          finish();
        }
      });
    },
    cancel() {
      try {
        synth?.cancel();
      } catch {
        /* nothing to cancel */
      }
      cancelCurrent?.();
    },
    unlock() {
      if (!synth || !Utterance) return;
      try {
        const utterance = new Utterance('');
        utterance.volume = 0;
        synth.speak(utterance);
      } catch {
        /* unlocking is best effort */
      }
    },
  };
}
