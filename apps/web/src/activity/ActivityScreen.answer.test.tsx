// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { generateExercise } from '@nubo/exercise-generators';
import type { ActivitySession, Exercise } from '@nubo/shared-types';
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

const withMode = (e: Exercise, answerMode: 'options' | 'keypad'): Exercise => ({ ...e, answerMode });
const options = () => withMode(generateExercise('counting', 2, 'answer', 3), 'options');
const typed = () => {
  const e = withMode(generateExercise('counting', 2, 'answer', 3), 'keypad');
  return { ...e, solutionOptionId: 'n8' };
};

function session(exercise: Exercise, selection: string | null = null): ActivitySession {
  const at = '2026-01-01T10:00:00.000Z';
  return {
    id: 's1',
    status: 'paused',
    activeMs: 1000,
    currentExercise: exercise,
    phase: 'presenting',
    exercisesPresented: 1,
    attemptCount: 0,
    pendingAttempt: null,
    selection,
    unansweredExerciseIds: [],
    startedAt: at,
    updatedAt: at,
    completedAt: null,
  };
}

async function open(exercise: Exercise, selection: string | null = null) {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  const inner = new InMemoryRepository();
  await inner.saveSession(session(exercise, selection));
  const memory = new Map<string, string>();
  render(
    <UiProvider>
      <ActivityScreen
        audio={{ speaker, narrator }}
        soundStorage={{ getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v) }}
        storage={{ repository: new ResilientRepository(inner), persistent: true }}
      />
    </UiProvider>,
  );
  fireEvent.click(await screen.findByTestId('resume'));
  await screen.findByTestId('prompt');
  return { inner, speaker };
}

const confirm = () => screen.getByTestId('confirm') as HTMLButtonElement;

describe('choose, then confirm (RF20)', () => {
  it('Sin selección no se puede enviar: «¡Listo!» is disabled and sends nothing', async () => {
    const { inner } = await open(options());
    expect(confirm().disabled).toBe(true);
    expect(confirm().textContent).toContain('¡Listo!');
    fireEvent.click(confirm());
    await new Promise((r) => setTimeout(r, 30));
    expect(inner.attempts.size).toBe(0);
  });

  it('Elegir no envía: tapping an option marks it and records nothing', async () => {
    const e = options();
    const { inner } = await open(e);
    fireEvent.click(screen.getByTestId(`option-${e.options[0]!.id}`));
    expect(screen.getByTestId(`option-${e.options[0]!.id}`).getAttribute('data-state')).toBe('selected');
    expect(confirm().disabled).toBe(false);
    expect(screen.queryByTestId('feedback')).toBeNull();
    await new Promise((r) => setTimeout(r, 30));
    expect(inner.attempts.size).toBe(0);
  });

  it('Se puede cambiar la selección: only the last one stays marked and it is the one recorded', async () => {
    const e = options();
    const { inner } = await open(e);
    const [a, b] = [e.options[0]!.id, e.options[1]!.id];
    fireEvent.click(screen.getByTestId(`option-${a}`));
    fireEvent.click(screen.getByTestId(`option-${b}`));
    expect(screen.getByTestId(`option-${a}`).getAttribute('data-state')).toBe('idle');
    expect(screen.getByTestId(`option-${b}`).getAttribute('data-state')).toBe('selected');
    fireEvent.click(confirm());
    await screen.findByTestId('feedback');
    await waitFor(() => expect(inner.attempts.size).toBe(1));
    expect([...inner.attempts.values()][0]!.answerOptionId).toBe(b);
  });

  it('Una doble pulsación registra un único intento', async () => {
    const e = options();
    const { inner } = await open(e);
    fireEvent.click(screen.getByTestId(`option-${e.solutionOptionId}`));
    const button = confirm();
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.doubleClick(button);
    await screen.findByTestId('feedback');
    await new Promise((r) => setTimeout(r, 30));
    expect(inner.attempts.size).toBe(1);
    expect(screen.queryByTestId('confirm')).toBeNull();
  });

  it('a selection shows after a reload, with no attempt', async () => {
    const e = options();
    const { inner } = await open(e, e.options[2]!.id);
    expect(screen.getByTestId(`option-${e.options[2]!.id}`).getAttribute('data-state')).toBe('selected');
    expect(confirm().disabled).toBe(false);
    expect(inner.attempts.size).toBe(0);
  });
});

describe('on-screen keypad (RF07)', () => {
  it('has no option cards, an empty display and a disabled «¡Listo!»', async () => {
    await open(typed());
    expect(document.querySelector('[data-testid^="option-"]')).toBeNull();
    expect(screen.getByTestId('keypad-display').getAttribute('data-value')).toBe('');
    expect(confirm().disabled).toBe(true);
  });

  it('types, deletes, caps at two digits and records what was typed', async () => {
    const { inner } = await open(typed());
    for (const k of ['1', '2', '3']) fireEvent.click(screen.getByTestId(`key-${k}`));
    expect(screen.getByTestId('keypad-display').textContent).toBe('12');
    fireEvent.click(screen.getByTestId('key-delete'));
    fireEvent.click(screen.getByTestId('key-delete'));
    expect(confirm().disabled).toBe(true);
    fireEvent.click(screen.getByTestId('key-7'));
    fireEvent.click(screen.getByTestId('key-delete'));
    fireEvent.click(screen.getByTestId('key-8'));
    fireEvent.click(confirm());
    await screen.findByTestId('feedback');
    await waitFor(() => expect(inner.attempts.size).toBe(1));
    const attempt = [...inner.attempts.values()][0]!;
    expect(attempt.answerOptionId).toBe('n8');
    expect(attempt.result).toBe('correct');
  });

  it('shows the typed number saved before a reload', async () => {
    await open(typed(), 'n42');
    expect(screen.getByTestId('keypad-display').textContent).toBe('42');
  });

  it('has ten digit keys and a delete key, each with a name', async () => {
    await open(typed());
    expect(screen.getAllByRole('button', { name: /^Número \d$|^Borrar$/ })).toHaveLength(11);
  });
});

describe('what the child chooses is read aloud', () => {
  it('says the number with «Toca ¡Listo!» the first time, then only the number', async () => {
    const e = options();
    const { speaker } = await open(e);
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1)); // the prompt
    fireEvent.click(screen.getByTestId(`option-${e.options[0]!.id}`));
    await waitFor(() => expect(speaker.spokenText).toHaveLength(2));
    expect(speaker.spokenText[1]).toMatch(/\. Toca ¡Listo!$/);
    fireEvent.click(screen.getByTestId(`option-${e.options[1]!.id}`));
    await waitFor(() => expect(speaker.spokenText).toHaveLength(3));
    expect(speaker.spokenText[2]).not.toContain('Listo');
  });

  it('a selection restored after a reload is not read', async () => {
    const e = options();
    const { speaker } = await open(e, e.options[0]!.id);
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 30));
    expect(speaker.spokenText).toHaveLength(1);
  });
});
