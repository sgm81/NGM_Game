// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { generateExercise } from '@nubo/exercise-generators';
import type { ActivitySession, Exercise, StimulusState } from '@nubo/shared-types';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { InMemoryRepository, ResilientRepository } from '../storage';
import { ActivityScreen } from './ActivityScreen';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => cleanup());

/** A «mira y cuenta» exercise with a short exposure, so the test does not wait four seconds. */
const memory = (durationMs = 300): Exercise => {
  for (let i = 0; i < 500; i++) {
    const e = generateExercise('counting', 2, 'stimulus', i, { brief: true });
    if (e.exposure.mode === 'brief') return { ...e, answerMode: 'options', exposure: { mode: 'brief', durationMs } };
  }
  throw new Error('no brief exercise');
};
const covered: StimulusState = { showing: false, sinceMs: null, shownMs: 300, showings: 1, replays: 0 };

async function open(exercise: Exercise, stimulus?: StimulusState) {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  const inner = new InMemoryRepository();
  const at = '2026-01-01T10:00:00.000Z';
  const saved: ActivitySession = {
    id: 's1', status: 'paused', activeMs: 1000, currentExercise: exercise, phase: 'presenting', exercisesPresented: 1,
    attemptCount: 0, pendingAttempt: null, stimulus, unansweredExerciseIds: [], startedAt: at, updatedAt: at, completedAt: null,
  };
  await inner.saveSession(saved);
  const memoryStore = new Map<string, string>();
  render(
    <UiProvider>
      <ActivityScreen
        audio={{ speaker, narrator }}
        soundStorage={{ getItem: (k) => memoryStore.get(k) ?? null, setItem: (k, v) => void memoryStore.set(k, v) }}
        storage={{ repository: new ResilientRepository(inner), persistent: true }}
      />
    </UiProvider>,
  );
  fireEvent.click(await screen.findByTestId('resume'));
  await screen.findByTestId('prompt');
  return { inner };
}

const objects = () => document.querySelectorAll('[data-object]').length;

describe('estímulo breve y «Volver a ver» (RF21, RF22)', () => {
  it('El botón solo existe con el estímulo tapado', async () => {
    const e = memory(60_000);
    await open(e, { showing: true, sinceMs: 1000, shownMs: 0, showings: 1, replays: 0 });
    expect(screen.queryByTestId('replay-stimulus')).toBeNull();
    expect(objects()).toBeGreaterThan(0);
  });

  it('No aparece en ejercicios visibles', async () => {
    await open({ ...generateExercise('counting', 2, 'stimulus', 0), answerMode: 'options' });
    expect(screen.queryByTestId('replay-stimulus')).toBeNull();
    expect(screen.queryByTestId('stimulus-covered')).toBeNull();
  });

  it('Al agotarse la exposición se tapan los objetos y aparece el botón con nombre', async () => {
    await open(memory(300), { showing: true, sinceMs: 1000, shownMs: 0, showings: 1, replays: 0 });
    // Resumed with 1000 active ms and the showing began at 1000: 300 ms left, then it covers.
    const button = await screen.findByTestId('replay-stimulus', undefined, { timeout: 2000 });
    expect(button.textContent).toContain('Volver a ver');
    expect(objects()).toBe(0);
    expect(screen.getByTestId('stimulus-covered').textContent).toBe('Los objetos están tapados');
  });

  it('Pulsarlo muestra los objetos, quita el botón y cuenta una ayuda', async () => {
    const e = memory(60_000);
    const { inner } = await open(e, covered);
    expect(objects()).toBe(0);
    fireEvent.click(screen.getByTestId('replay-stimulus'));
    await waitFor(() => expect(objects()).toBeGreaterThan(0));
    expect(screen.queryByTestId('replay-stimulus')).toBeNull();
    fireEvent.click(screen.getByTestId(`option-${e.solutionOptionId}`));
    fireEvent.click(screen.getByTestId('confirm'));
    await screen.findByTestId('feedback');
    await waitFor(() => expect(inner.attempts.size).toBe(1));
    const attempt = [...inner.attempts.values()][0]!;
    expect(attempt).toMatchObject({ result: 'correct', firstTryUnaided: false, exposure: { replays: 1, visualSupport: true } });
  });

  it('Contestar tapado queda como sin apoyo visual y la corrección enseña los objetos', async () => {
    const e = memory(60_000);
    const { inner } = await open(e, covered);
    fireEvent.click(screen.getByTestId(`option-${e.solutionOptionId}`));
    fireEvent.click(screen.getByTestId('confirm'));
    await screen.findByTestId('feedback');
    expect(objects()).toBeGreaterThan(0);
    expect(screen.queryByTestId('replay-stimulus')).toBeNull();
    await waitFor(() => expect(inner.attempts.size).toBe(1));
    expect([...inner.attempts.values()][0]).toMatchObject({
      firstTryUnaided: true,
      exposure: { visualSupport: false, hidden: ['objects'], replays: 0 },
    });
  });
});
