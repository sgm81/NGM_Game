// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { InMemoryRepository, ResilientRepository } from '../storage';
import { ActivityScreen } from './ActivityScreen';
import { answerOnScreen } from './test-answer';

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

function setup(options: { available?: boolean; stored?: string } = {}) {
  const speaker = createFakeSpeaker(options.available ?? true);
  const effects = createFakeEffects();
  const narrator = createNarrator({ speaker, effects });
  const memory = new Map<string, string>(options.stored ? [['nubo.sound', options.stored]] : []);
  const soundStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  };
  const inner = new InMemoryRepository();
  const storage = { repository: new ResilientRepository(inner), persistent: true };
  render(
    <UiProvider>
      <ActivityScreen audio={{ speaker, narrator }} soundStorage={soundStorage} storage={storage} />
    </UiProvider>,
  );
  return { speaker, effects, memory, inner };
}

const start = async () => {
  fireEvent.click(await screen.findByTestId('start'));
  await screen.findByTestId('prompt');
};

describe('speaker button and sound toggle', () => {
  it('reads the prompt on Empezar (unlocking audio) and shows the speaker', async () => {
    const { speaker } = setup();
    await start();
    expect(speaker.unlocked).toBe(1);
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    expect(speaker.spokenText[0]).toBe(screen.getByTestId('prompt').textContent);
    expect(screen.getByRole('button', { name: 'Escuchar otra vez' })).toBeTruthy();
  });

  it('shows the speaker only with sound on and a voice available', async () => {
    const off = setup({ stored: 'off' });
    await start();
    expect(screen.queryByTestId('speaker')).toBeNull();
    expect(off.speaker.spokenText).toEqual([]);
    cleanup();

    setup({ available: false });
    await start();
    expect(screen.queryByTestId('speaker')).toBeNull();
  });

  it('the toggle on the welcome screen is remembered and silences everything', async () => {
    const { memory, speaker } = setup();
    const toggle = await screen.findByTestId('sound-toggle');
    expect(toggle.textContent).toBe('Sonido: sí');
    fireEvent.click(toggle);
    expect(screen.getByTestId('sound-toggle').textContent).toBe('Sonido: no');
    expect(memory.get('nubo.sound')).toBe('off');
    await start();
    expect(screen.queryByTestId('speaker')).toBeNull();
    expect(speaker.spokenText).toEqual([]);
  });

  it('the pause screen has the toggle, and turning sound off there keeps the activity silent', async () => {
    const { speaker } = setup();
    await start();
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    fireEvent.click(screen.getByTestId('pause'));
    await screen.findByTestId('resume');
    expect(speaker.speaking).toBe(false);
    fireEvent.click(screen.getByTestId('sound-toggle'));
    fireEvent.click(screen.getByTestId('resume'));
    await screen.findByTestId('prompt');
    expect(screen.queryByTestId('speaker')).toBeNull();
    expect(speaker.spokenText).toHaveLength(1);
  });

  it('Repetir no es ayuda: after repeating twice a correct answer is first-try and unaided', async () => {
    const { speaker, inner } = setup();
    await start();
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    fireEvent.click(screen.getByTestId('speaker'));
    await waitFor(() => expect(speaker.spokenText).toHaveLength(2));
    fireEvent.click(screen.getByTestId('speaker'));
    await waitFor(() => expect(speaker.spokenText).toHaveLength(3));
    const session = await inner.loadActive();
    answerOnScreen(session!.currentExercise!, session!.currentExercise!.solutionOptionId);
    await waitFor(() => expect(inner.attempts.size).toBe(1));
    const attempt = [...inner.attempts.values()][0]!;
    expect(attempt.result).toBe('correct');
    expect(attempt.firstTryUnaided).toBe(true);
  });
});
