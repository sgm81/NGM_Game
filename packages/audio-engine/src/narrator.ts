import type { AttemptResult, Exercise } from '@nubo/shared-types';
import type { Phrase } from './catalog';
import type { EffectName, Effects, Speaker } from './ports';
import { acknowledgePhrase, feedbackPhrase, promptPhrase, selectedPhrase } from './phrases';

export interface Narrator {
  /** An exercise is on screen (also when resuming). Reads its prompt after anything already being read. */
  presented(exercise: Exercise): void;
  /**
   * The child chose an option or typed a number: says it (and «Toca ¡Listo!» the first time in the
   * exercise). Replaces the prompt and earlier choices being read; never accumulates.
   */
  selected(selection: string, first: boolean, exercise?: Exercise): void;
  /** The child asked to hear the prompt again. */
  replay(exercise: Exercise): void;
  /** The child answered: effect plus correction. */
  answered(exercise: Exercise, result: AttemptResult): void;
  /**
   * Initial assessment: the child answered. A neutral thanks, the same for a hit and a miss: no
   * effect, no solution.
   */
  acknowledged(): void;
  /** Reads a phrase after anything already being read (welcome and end of the assessment). */
  say(phrase: Phrase): void;
  /** Plays a sound effect on its own (the virtual world's props). Silent when sound is off. */
  play(name: EffectName): void;
  /** Paused or hidden: silence now and forget what was pending. */
  stopped(): void;
  /** The activity finished: silence, then the completion effect once. */
  completed(): void;
  setEnabled(enabled: boolean): void;
  /**
   * Family setting «Lectura automática» (RF11). Off: the prompt, the choices and the correction are not read by
   * themselves (the effects still sound); `replay` and `say`, which answer a tap, still speak.
   */
  setAutoVoice(auto: boolean): void;
  /** Call inside a tap or click. */
  unlock(): void;
}

interface Item {
  kind: 'prompt' | 'feedback' | 'selection';
  phrase: Phrase;
}

/** Decides what sounds and when (design D6). Voice and effects are injected ports. */
export function createNarrator(deps: { speaker: Speaker; effects: Effects; enabled?: boolean }): Narrator {
  const { speaker, effects } = deps;
  let enabled = deps.enabled ?? true;
  let autoVoice = true;
  let queue: Item[] = [];
  let current: Item | null = null;

  const pump = () => {
    if (current || queue.length === 0) return;
    const item = queue.shift()!;
    current = item;
    void speaker.speak(item.phrase).then(() => {
      // A cancelled reading ends by itself; only its own end may release the slot.
      if (current === item) current = null;
      pump();
    });
  };

  const enqueue = (item: Item) => {
    queue.push(item);
    pump();
  };

  /** The child answered: the prompt and the choices being read give way to the correction. */
  const dropPromptAndChoices = () => {
    queue = queue.filter((i) => i.kind === 'feedback');
    if (current && current.kind !== 'feedback') speaker.cancel();
  };

  const silence = () => {
    queue = [];
    effects.stop();
    if (current) speaker.cancel();
  };

  return {
    presented(exercise) {
      if (!enabled || !autoVoice) return;
      enqueue({ kind: 'prompt', phrase: promptPhrase(exercise) });
    },
    selected(selection, first, exercise) {
      if (!enabled || !autoVoice) return;
      const phrase = selectedPhrase(selection, first, exercise);
      if (!phrase) return;
      dropPromptAndChoices();
      enqueue({ kind: 'selection', phrase });
    },
    replay(exercise) {
      if (!enabled) return;
      queue = queue.filter((i) => i.kind !== 'prompt');
      if (current?.kind === 'prompt') speaker.cancel();
      enqueue({ kind: 'prompt', phrase: promptPhrase(exercise) });
    },
    answered(exercise, result) {
      if (!enabled) return;
      dropPromptAndChoices();
      effects.play(result === 'correct' ? 'correct' : 'incorrect');
      if (!autoVoice) return;
      enqueue({ kind: 'feedback', phrase: feedbackPhrase(exercise, result) });
    },
    acknowledged() {
      if (!enabled || !autoVoice) return;
      dropPromptAndChoices();
      enqueue({ kind: 'feedback', phrase: acknowledgePhrase() });
    },
    say(phrase) {
      if (!enabled) return;
      enqueue({ kind: 'feedback', phrase });
    },
    play(name) {
      if (!enabled) return;
      effects.play(name);
    },
    stopped() {
      silence();
    },
    completed() {
      silence();
      if (enabled) effects.play('done');
    },
    setEnabled(value) {
      if (value === enabled) return;
      enabled = value;
      if (!enabled) silence();
    },
    setAutoVoice(auto) {
      autoVoice = auto;
    },
    unlock() {
      speaker.unlock();
      effects.unlock();
    },
  };
}
