// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { UiProvider } from '@nubo/ui';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Entry } from './Entry';
import { makeSession } from './family/fixtures';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository } from './storage';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

async function practiceStorage() {
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  // The diagnostic is finished: the child's first screen is the practice welcome.
  await assessment.saveSession(makeSession('dx', { completedAt: '2026-01-01T09:50:00.000Z' }));
  return {
    practice,
    handle: {
      repository: new ResilientRepository(practice),
      assessment: new ResilientRepository(assessment),
      persistent: true,
    },
  };
}

function renderEntry(handle: Awaited<ReturnType<typeof practiceStorage>>['handle']) {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  render(
    <UiProvider>
      <Entry storage={handle} audio={{ speaker, narrator }} soundStorage={{ getItem: () => null, setItem: () => {} }} feedbackMs={5} />
    </UiProvider>,
  );
}

const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

describe('entry to the family panel (RF01)', () => {
  it('Control en la bienvenida y en la pausa; sin control durante un ejercicio', async () => {
    const { handle } = await practiceStorage();
    renderEntry(handle);
    const link = await screen.findByTestId('family-link');
    expect(link.getAttribute('href')).toBe('#/familia/progreso');
    expect(link.textContent).toBe('Familia');

    fireEvent.click(await screen.findByTestId('start'));
    await screen.findByTestId('prompt');
    expect(screen.queryByTestId('family-link')).toBeNull();
    expect(document.querySelectorAll('a[href^="#/familia"]')).toHaveLength(0);

    fireEvent.click(screen.getByTestId('pause'));
    await screen.findByTestId('resume');
    expect(screen.getByTestId('family-link')).toBeTruthy();
  });

  it('the diagnostic welcome has the control too', async () => {
    const practice = new InMemoryRepository();
    renderEntry({
      repository: new ResilientRepository(practice),
      assessment: new ResilientRepository(new InMemoryAssessmentRepository(practice)),
      persistent: true,
    });
    await screen.findByTestId('assessment-welcome');
    expect(screen.getByTestId('family-link')).toBeTruthy();
  });

  it('Ruta directa: asks the question, covers the child and leaves it inert', async () => {
    const { handle } = await practiceStorage();
    renderEntry(handle);
    await screen.findByTestId('start');
    await goTo('#/familia/calendario');
    expect(await screen.findByTestId('gate')).toBeTruthy();
    expect(screen.queryByTestId('calendar-view')).toBeNull();
    const child = screen.getByTestId('screen').parentElement!;
    expect(child.hasAttribute('inert')).toBe(true);
    expect(child.getAttribute('aria-hidden')).toBe('true');
  });

  it('Ruta directa durante un ejercicio: the activity pauses, the answer stays pending and nothing is recorded', async () => {
    const { handle, practice } = await practiceStorage();
    renderEntry(handle);
    fireEvent.click(await screen.findByTestId('start'));
    const promptId = (await screen.findByTestId('prompt')).getAttribute('data-exercise-id');
    await goTo('#/familia');
    await screen.findByTestId('gate');
    await waitFor(() => expect(screen.getByTestId('screen').getAttribute('data-state')).toBe('paused'));
    expect(practice.attempts.size).toBe(0);
    // Back to the child: the pause screen, same exercise once resumed.
    fireEvent.click(screen.getByTestId('family-back'));
    expect(window.location.hash).toBe('');
    expect(screen.queryByTestId('gate')).toBeNull();
    fireEvent.click(await screen.findByTestId('resume'));
    expect((await screen.findByTestId('prompt')).getAttribute('data-exercise-id')).toBe(promptId);
    expect(practice.attempts.size).toBe(0);
  });

  it('Entrar y volver no deja rastro, y volver a entrar pregunta de nuevo', async () => {
    const { handle, practice } = await practiceStorage();
    renderEntry(handle);
    await screen.findByTestId('start');
    const sessionBefore = await practice.loadActive();
    fireEvent.click(screen.getByTestId('family-link'));
    await goTo('#/familia/progreso');
    const input = (await screen.findByTestId('gate-input')) as HTMLInputElement;
    const [, a, b] = /(\d) × (\d)/.exec(screen.getByTestId('gate-question').textContent!)!;
    fireEvent.change(input, { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    await screen.findByTestId('progress-view');
    fireEvent.click(screen.getByTestId('family-back'));
    expect(await screen.findByTestId('start')).toBeTruthy();
    expect(practice.attempts.size).toBe(0);
    expect(await practice.loadActive()).toEqual(sessionBefore);
    await goTo('#/familia');
    expect(await screen.findByTestId('gate')).toBeTruthy();
    expect(screen.queryByTestId('progress-view')).toBeNull();
  });
});
