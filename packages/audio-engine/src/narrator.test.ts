import { generateExercise } from '@nubo/exercise-generators';
import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { createNarrator } from './narrator';
import { assessmentDonePhrase, assessmentIntroPhrase } from './phrases';
import { createFakeEffects, createFakeSpeaker } from './testing';

const flush = () => new Promise((r) => setTimeout(r, 0));
const exercise = (i: number): Exercise => generateExercise('counting', 1, 'narrator', i);
const addition10 = (): Exercise => ({ ...generateExercise('addition', 2, 'narrator', 0), solutionOptionId: 'n10' });

function setup(enabled = true) {
  const speaker = createFakeSpeaker();
  const effects = createFakeEffects();
  return { speaker, effects, narrator: createNarrator({ speaker, effects, enabled }) };
}

describe('narrator', () => {
  it('reads the prompt when it is presented', async () => {
    const { narrator, speaker } = setup();
    const e = exercise(0);
    narrator.presented(e);
    await flush();
    expect(speaker.spokenText).toEqual([e.prompt]);
  });

  it('Error con la solución en voz alta: the next prompt waits for the end of the correction', async () => {
    const { narrator, speaker, effects } = setup();
    const e = addition10();
    const next = exercise(1);
    narrator.presented(e);
    await flush();
    narrator.answered(e, 'incorrect');
    await flush();
    expect(effects.played).toEqual(['incorrect']);
    // The prompt being read is cut by the answer; the correction starts at once.
    expect(speaker.spokenText.at(-1)).toBe('¡Casi! Era el diez. ¡Vamos con otro!');
    narrator.presented(next);
    await flush();
    expect(speaker.spokenText).toHaveLength(2); // still reading the correction: not cut, next one waits
    expect(speaker.cancels).toBe(1); // only the prompt was cancelled (by the answer)
    speaker.finish();
    await flush();
    expect(speaker.spokenText.at(-1)).toBe(next.prompt);
    expect(speaker.spokenText).toHaveLength(3);
  });

  it('plays the success effect and says «¡Magia!»', async () => {
    const { narrator, speaker, effects } = setup();
    const e = exercise(0);
    narrator.presented(e);
    speaker.finish();
    await flush();
    narrator.answered(e, 'correct');
    await flush();
    expect(effects.played).toEqual(['correct']);
    expect(speaker.spokenText.at(-1)).toBe('¡Magia!');
  });

  it('Repetir tres veces: restarts from the beginning each time without overlapping', async () => {
    const { narrator, speaker } = setup();
    const e = exercise(0);
    narrator.presented(e);
    await flush();
    for (let i = 0; i < 3; i++) {
      narrator.replay(e);
      await flush();
    }
    expect(speaker.spokenText).toEqual([e.prompt, e.prompt, e.prompt, e.prompt]);
    expect(speaker.cancels).toBe(3);
    // Never two phrases at once: every one but the last was cancelled before the next began.
    expect(speaker.speaking).toBe(true);
    speaker.finish();
    await flush();
    expect(speaker.speaking).toBe(false);
  });

  it('Pausa en mitad de la lectura: silence and empty queue', async () => {
    const { narrator, speaker, effects } = setup();
    const e = exercise(0);
    narrator.presented(e);
    narrator.presented(exercise(1));
    await flush();
    narrator.stopped();
    await flush();
    expect(speaker.cancels).toBe(1);
    expect(effects.stops).toBe(1);
    expect(speaker.speaking).toBe(false);
    expect(speaker.spokenText).toEqual([e.prompt]); // the queued one was dropped
    narrator.presented(e); // Continuar reads again
    await flush();
    expect(speaker.spokenText).toEqual([e.prompt, e.prompt]);
  });

  it('Fin de la actividad: silences everything and the completion effect plays once', async () => {
    const { narrator, speaker, effects } = setup();
    narrator.presented(exercise(0));
    await flush();
    narrator.completed();
    await flush();
    expect(speaker.speaking).toBe(false);
    expect(effects.played).toEqual(['done']);
  });

  it('plays nothing when disabled, and stops what was sounding', async () => {
    const { narrator, speaker, effects } = setup(false);
    const e = exercise(0);
    narrator.presented(e);
    narrator.replay(e);
    narrator.answered(e, 'correct');
    narrator.completed();
    await flush();
    expect(speaker.spokenText).toEqual([]);
    expect(effects.played).toEqual([]);

    narrator.setEnabled(true);
    narrator.presented(e);
    await flush();
    expect(speaker.speaking).toBe(true);
    narrator.setEnabled(false);
    await flush();
    expect(speaker.speaking).toBe(false);
  });

  it('unlock reaches voice and effects', () => {
    const { narrator, speaker, effects } = setup();
    narrator.unlock();
    expect(speaker.unlocked).toBe(1);
    expect(effects.unlocked).toBe(1);
  });

  it('Agradecimiento hablado tras un fallo: neutral thanks, no effect and no solution', async () => {
    const { narrator, speaker, effects } = setup();
    const e = addition10();
    narrator.presented(e);
    await flush();
    narrator.acknowledged();
    await flush();
    expect(effects.played).toEqual([]);
    expect(speaker.spokenText.at(-1)).toBe('¡Gracias! ¡Vamos con otro!');
    expect(speaker.spokenText.join(' ')).not.toContain('diez');
    expect(speaker.cancels).toBe(1); // the prompt being read was cut by the answer
  });

  it('Bienvenida hablada: says a phrase after what is being read, and respects the sound switch', async () => {
    const { narrator, speaker } = setup();
    narrator.say(assessmentIntroPhrase());
    await flush();
    expect(speaker.spokenText).toEqual(['¡Vamos a conocernos! Te voy a enseñar unos dibujos. Tú me dices cuántos hay.']);
    speaker.finish();
    narrator.setEnabled(false);
    narrator.say(assessmentDonePhrase());
    narrator.acknowledged();
    await flush();
    expect(speaker.spokenText).toHaveLength(1);
  });

  it('says the end of the assessment', async () => {
    const { narrator, speaker } = setup();
    narrator.say(assessmentDonePhrase());
    await flush();
    expect(speaker.spokenText).toEqual(['¡Ya nos conocemos! Ahora vamos a jugar.']);
  });
});

describe('narrator: what the child chooses', () => {
  it('says the number and «Toca ¡Listo!» the first time', async () => {
    const { narrator, speaker } = setup();
    narrator.selected('n7', true);
    await flush();
    expect(speaker.spokenText).toEqual(['siete. Toca ¡Listo!']);
  });

  it('replaces the prompt and earlier choices, without piling up or repeating the hint', async () => {
    const { narrator, speaker } = setup();
    narrator.presented(exercise(0));
    await flush();
    narrator.selected('n3', true);
    narrator.selected('n4', false);
    narrator.selected('n5', false);
    await flush();
    speaker.finish();
    await flush();
    expect(speaker.spokenText).toEqual([exercise(0).prompt, 'cinco']);
  });

  it('reads a typed number and a chosen group', async () => {
    const { narrator, speaker } = setup();
    narrator.selected('n1', true);
    await flush();
    speaker.finish();
    await flush();
    narrator.selected('n12', false);
    await flush();
    speaker.finish();
    await flush();
    narrator.selected('right', false);
    await flush();
    expect(speaker.spokenText).toEqual(['uno. Toca ¡Listo!', 'doce', 'grupo de la derecha']);
  });

  it('is silent with the sound off and ignores a selection that says nothing', async () => {
    const off = setup(false);
    off.narrator.selected('n7', true);
    await flush();
    expect(off.speaker.spokenText).toEqual([]);
    const on = setup();
    on.narrator.selected('banana', true);
    await flush();
    expect(on.speaker.spokenText).toEqual([]);
  });

  it('Lectura automática apagada: nothing is read by itself, the effects still sound, a tap still speaks', async () => {
    const { narrator, speaker, effects } = setup();
    narrator.setAutoVoice(false);
    const e = exercise(0);
    narrator.presented(e);
    narrator.selected('n1', true);
    narrator.answered(e, 'correct');
    narrator.acknowledged();
    await flush();
    expect(speaker.spokenText).toEqual([]);
    expect(effects.played).toEqual(['correct']);
    narrator.replay(e);
    await flush();
    expect(speaker.spokenText).toEqual([e.prompt]);
    speaker.finish();
    narrator.setAutoVoice(true);
    narrator.presented(exercise(1));
    await flush();
    expect(speaker.spokenText).toHaveLength(2);
  });

  it('Lectura automática apagada y sonido apagado: silence', async () => {
    const { narrator, speaker, effects } = setup(false);
    narrator.setAutoVoice(false);
    narrator.replay(exercise(0));
    await flush();
    expect(speaker.spokenText).toEqual([]);
    expect(effects.played).toEqual([]);
  });
});
