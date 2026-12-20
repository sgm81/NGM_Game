import {
  createNarrator,
  createWebAudioEffects,
  createWebSpeechSpeaker,
  type AudioContextLike,
  type Narrator,
  type SpeechEnv,
  type Speaker,
} from '@nubo/audio-engine';

export interface AudioRuntime {
  speaker: Speaker;
  narrator: Narrator;
}

/** Wires the device voice and Web Audio effects to a narrator. Tests pass a fake runtime instead. */
export function createBrowserAudio(): AudioRuntime {
  const speaker = createWebSpeechSpeaker({
    speechSynthesis: window.speechSynthesis as unknown as SpeechEnv['speechSynthesis'],
    SpeechSynthesisUtterance: window.SpeechSynthesisUtterance as unknown as SpeechEnv['SpeechSynthesisUtterance'],
    setTimeout: (fn, ms) => window.setTimeout(fn, ms),
    clearTimeout: (h) => window.clearTimeout(h as number),
  });
  const effects = createWebAudioEffects(() => {
    const Ctor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    return Ctor ? (new Ctor() as unknown as AudioContextLike) : null;
  });
  return { speaker, narrator: createNarrator({ speaker, effects }) };
}
