import { generateExercise } from '@nubo/exercise-generators';
import { describe, expect, it, vi } from 'vitest';
import { phraseText } from './catalog';
import { promptPhrase } from './phrases';
import {
  createWebSpeechSpeaker,
  pickSpanishVoice,
  type SpeechEnv,
  type SpeechSynthesisLike,
  type UtteranceLike,
  type VoiceLike,
} from './web-speech';

class FakeUtterance implements UtteranceLike {
  lang = '';
  voice: VoiceLike | null = null;
  rate = 1;
  pitch = 1;
  volume = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

function fakeEnv(initialVoices: VoiceLike[]) {
  let voices = initialVoices;
  const listeners = new Set<() => void>();
  const spoken: FakeUtterance[] = [];
  const synth: SpeechSynthesisLike = {
    getVoices: () => voices,
    speak: (u) => void spoken.push(u as FakeUtterance),
    cancel: vi.fn(),
    addEventListener: (_t, l) => void listeners.add(l),
    removeEventListener: (_t, l) => void listeners.delete(l),
  };
  const env: SpeechEnv = {
    speechSynthesis: synth,
    SpeechSynthesisUtterance: FakeUtterance,
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
    clearTimeout: (h) => globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
  };
  return {
    env,
    spoken,
    synth,
    loadVoices(next: VoiceLike[]) {
      voices = next;
      listeners.forEach((l) => l());
    },
  };
}

const phrase = promptPhrase(generateExercise('counting', 1, 'speech', 0));
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('pickSpanishVoice', () => {
  it('prefers es-ES, then any es, else null', () => {
    expect(pickSpanishVoice([{ lang: 'en-US' }, { lang: 'es-MX' }, { lang: 'es-ES' }])?.lang).toBe('es-ES');
    expect(pickSpanishVoice([{ lang: 'en-US' }, { lang: 'es_MX' }])?.lang).toBe('es_MX');
    expect(pickSpanishVoice([{ lang: 'en-US' }, { lang: 'fr-FR' }])).toBeNull();
  });
});

describe('createWebSpeechSpeaker', () => {
  it('reads the whole phrase in one utterance with the Spanish voice', async () => {
    const { env, spoken } = fakeEnv([{ lang: 'es-ES', name: 'Monica' }]);
    const speaker = createWebSpeechSpeaker(env);
    expect(speaker.available).toBe(true);
    const done = speaker.speak(phrase);
    await flush();
    expect(spoken).toHaveLength(1);
    expect(spoken[0]!.text).toBe(phraseText(phrase));
    expect(spoken[0]!.lang).toBe('es-ES');
    expect(spoken[0]!.rate).toBe(0.9);
    expect(spoken[0]!.pitch).toBe(1.1);
    spoken[0]!.onend!();
    await done;
  });

  it('without a Spanish voice it is unavailable and speak resolves at once', async () => {
    const { env, spoken } = fakeEnv([{ lang: 'en-US' }]);
    const speaker = createWebSpeechSpeaker(env);
    expect(speaker.available).toBe(false);
    vi.useFakeTimers();
    const done = speaker.speak(phrase);
    await vi.advanceTimersByTimeAsync(1000); // gives up after waiting 1 s for voices
    await done;
    vi.useRealTimers();
    expect(spoken).toHaveLength(0);
  });

  it('without speechSynthesis at all it is unavailable and silent', async () => {
    const speaker = createWebSpeechSpeaker({ setTimeout: () => 0, clearTimeout: () => undefined });
    expect(speaker.available).toBe(false);
    await speaker.speak(phrase);
    speaker.unlock();
    speaker.cancel();
  });

  it('uses voices that load later: available turns true and a pending speak waits for them', async () => {
    const fake = fakeEnv([]);
    const speaker = createWebSpeechSpeaker(fake.env);
    const changes = vi.fn();
    speaker.subscribe(changes);
    expect(speaker.available).toBe(false);
    const done = speaker.speak(phrase);
    await flush();
    expect(fake.spoken).toHaveLength(0);
    fake.loadVoices([{ lang: 'es-ES' }]);
    await flush();
    expect(speaker.available).toBe(true);
    expect(changes).toHaveBeenCalled();
    expect(fake.spoken).toHaveLength(1);
    fake.spoken[0]!.onend!();
    await done;
  });

  it('cancel resolves the phrase being read, and an utterance error resolves without throwing', async () => {
    const { env, spoken, synth } = fakeEnv([{ lang: 'es-ES' }]);
    const speaker = createWebSpeechSpeaker(env);
    const first = speaker.speak(phrase);
    await flush();
    speaker.cancel();
    await first;
    expect(synth.cancel).toHaveBeenCalled();
    const second = speaker.speak(phrase);
    await flush();
    spoken[1]!.onerror!();
    await second;
  });

  it('unlock speaks an empty, silent utterance', () => {
    const { env, spoken } = fakeEnv([{ lang: 'es-ES' }]);
    createWebSpeechSpeaker(env).unlock();
    expect(spoken).toHaveLength(1);
    expect(spoken[0]!.text).toBe('');
    expect(spoken[0]!.volume).toBe(0);
  });
});
