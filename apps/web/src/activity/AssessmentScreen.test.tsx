// @vitest-environment jsdom
import { assessmentIntroPhrase, createFakeEffects, createFakeSpeaker, createNarrator, phraseText } from '@nubo/audio-engine';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository } from '../storage';
import { answerOnScreen } from './test-answer';
import { strings } from '../strings';
import { AssessmentScreen } from './AssessmentScreen';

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

function setup(options: { onFinished?: () => void; feedbackMs?: number } = {}) {
  const speaker = createFakeSpeaker(true);
  const effects = createFakeEffects();
  const narrator = createNarrator({ speaker, effects });
  const memory = new Map<string, string>();
  const soundStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  };
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  const storage = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(assessment),
    persistent: true,
  };
  render(
    <UiProvider>
      <AssessmentScreen
        audio={{ speaker, narrator }}
        soundStorage={soundStorage}
        storage={storage}
        feedbackMs={options.feedbackMs ?? 60_000}
        onFinished={options.onFinished ?? (() => {})}
      />
    </UiProvider>,
  );
  return { speaker, effects, practice, assessment };
}

const start = async () => {
  fireEvent.click(await screen.findByTestId('assessment-start'));
  await screen.findByTestId('prompt');
};

/** Answers the exercise on screen and waits for the next prompt (or the end). */
async function answer(assessment: InMemoryAssessmentRepository, right: boolean) {
  const session = await waitFor(async () => {
    const s = await assessment.loadActive();
    expect(s?.currentExercise).toBeTruthy();
    return s!;
  });
  const exercise = session.currentExercise!;
  const option = exercise.options.find((o) => (o.id === exercise.solutionOptionId) === right)!;
  answerOnScreen(exercise, option.id);
  await screen.findByTestId('feedback');
}

const mascot = () => document.querySelector('[data-mascot]')!.getAttribute('data-mascot');
const ballerina = () => document.querySelector('[data-ballerina]')!.getAttribute('data-ballerina');

describe('welcome of the assessment', () => {
  it('Primera visita: shows «Vamos a conocernos» with one main action and no practice timer', async () => {
    const { practice, assessment } = setup();
    expect((await screen.findByTestId('assessment-welcome')).textContent).toContain(strings.assessmentTitle);
    expect(screen.getByTestId('assessment-start')).toBeTruthy();
    expect(screen.queryByTestId('start')).toBeNull();
    expect(screen.queryByTestId('star-path')).toBeNull();
    // Abrir la bienvenida y volver no registra intentos
    expect(practice.attempts.size).toBe(0);
    expect(assessment.attempts.size).toBe(0);
    expect(await assessment.loadActive()).toBeNull();
    expect(await practice.loadActive()).toBeNull();
  });

  it('Bienvenida hablada: what is written is what the speaker button says', async () => {
    const { speaker } = setup();
    await screen.findByTestId('assessment-welcome');
    expect(`${strings.assessmentTitle} ${strings.assessmentText}`).toBe(phraseText(assessmentIntroPhrase()));
    fireEvent.click(screen.getByTestId('assessment-speaker'));
    await waitFor(() => expect(speaker.spokenText).toEqual([phraseText(assessmentIntroPhrase())]));
    expect(speaker.unlocked).toBe(1);
  });
});

describe('gentle correction', () => {
  it('Un fallo no se señala: thanks, no option marked, no solution and no «Casi»', async () => {
    const { assessment, effects, speaker } = setup();
    await start();
    await answer(assessment, false);
    const text = screen.getByTestId('feedback').textContent!;
    expect(text).toContain(strings.assessmentThanks);
    expect(text).toContain(strings.assessmentNext);
    expect(text).not.toMatch(/casi|era el|magia/i);
    const states = [...document.querySelectorAll('[data-testid^="option-"]')].map((o) => o.getAttribute('data-state'));
    expect(states.every((s) => s === 'idle')).toBe(true);
    expect(screen.queryByText(strings.optionWrong)).toBeNull();
    expect(screen.queryByText(strings.optionSolution)).toBeNull();
    expect(effects.played).toEqual([]);
    await waitFor(() => expect(speaker.spokenText.at(-1)).toBe('¡Gracias! ¡Vamos con otro!'));
  });

  it('Acierto y fallo se ven igual: same message, marks, mascot and ballerina', async () => {
    const look = () => ({
      text: screen.getByTestId('feedback').textContent,
      states: [...document.querySelectorAll('[data-testid^="option-"]')].map((o) => o.getAttribute('data-state')),
      mascot: mascot(),
      ballerina: ballerina(),
    });
    const first = setup();
    await start();
    await answer(first.assessment, true);
    const hit = look();
    cleanup();
    const second = setup();
    await start();
    await answer(second.assessment, false);
    const miss = look();
    expect(miss).toEqual(hit);
    expect(screen.queryByText('✓')).toBeNull();
  });
});

describe('session', () => {
  it('Nueve ejercicios: asks 9 questions, stores 9 answers apart from practice and ends with «Jugar»', async () => {
    const onFinished = vi.fn();
    const { assessment, practice } = setup({ onFinished, feedbackMs: 5 });
    await start();
    for (let i = 0; i < 9; i++) {
      await answer(assessment, true);
      if (i < 8) await waitFor(() => expect(screen.queryByTestId('feedback')).toBeNull());
    }
    const finished = await screen.findByTestId('assessment-finished');
    expect(finished.textContent).toContain(strings.assessmentDoneTitle);
    expect(assessment.attempts.size).toBe(9);
    expect(practice.attempts.size).toBe(0);
    expect((await assessment.loadActive())?.status).toBe('completed');
    fireEvent.click(screen.getByTestId('assessment-continue'));
    expect(onFinished).toHaveBeenCalledTimes(1);
  }, 15_000);

  it('Pausa: resumes at the same exercise without recording attempts', async () => {
    const { assessment } = setup();
    await start();
    const before = screen.getByTestId('prompt').getAttribute('data-exercise-id');
    fireEvent.click(screen.getByTestId('pause'));
    await screen.findByTestId('resume');
    expect(assessment.attempts.size).toBe(0);
    fireEvent.click(screen.getByTestId('resume'));
    await screen.findByTestId('prompt');
    expect(screen.getByTestId('prompt').getAttribute('data-exercise-id')).toBe(before);
    expect(assessment.attempts.size).toBe(0);
  });
});
