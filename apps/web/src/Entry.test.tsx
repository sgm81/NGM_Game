// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import { UiProvider } from '@nubo/ui';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Entry, chooseEntry } from './Entry';
import { answerOnScreen } from './activity/test-answer';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository } from './storage';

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

const session = (id: string, status: ActivitySession['status']): ActivitySession => ({
  id,
  status,
  activeMs: 0,
  currentExercise: null,
  phase: null,
  exercisesPresented: 0,
  attemptCount: 0,
  pendingAttempt: null,
  unansweredExerciseIds: [],
  startedAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  completedAt: status === 'completed' ? '2026-01-01T00:05:00.000Z' : null,
});

const attempt = (id: string): Attempt => ({
  id,
  learnerId: LOCAL_LEARNER_ID,
  sessionId: 's1',
  exerciseId: 'e1',
  skill: 'counting',
  level: 1,
  template: 'counting',
  comboKey: 'counting:1:1',
  answerOptionId: 'n1',
  result: 'correct',
  firstTryUnaided: true,
  order: 1,
  activeMsAtSubmit: 1,
  submittedAt: '2026-01-01T00:00:01.000Z',
});

function storage() {
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  return {
    practice,
    assessment,
    handle: {
      repository: new ResilientRepository(practice),
      assessment: new ResilientRepository(assessment),
      persistent: true,
    },
  };
}

function renderEntry(handle: ReturnType<typeof storage>['handle']) {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  render(
    <UiProvider>
      <Entry storage={handle} audio={{ speaker, narrator }} soundStorage={{ getItem: () => null, setItem: () => {} }} feedbackMs={5} />
    </UiProvider>,
  );
}

describe('choice of entry (RF04)', () => {
  it('Primera visita: assessment', async () => {
    const { handle } = storage();
    expect(await chooseEntry(handle)).toBe('assessment');
    renderEntry(handle);
    expect(await screen.findByTestId('assessment-welcome')).toBeTruthy();
    expect(screen.queryByTestId('start')).toBeNull();
  });

  it('Quien ya practicó salta el diagnóstico', async () => {
    const { handle, practice } = storage();
    await practice.recordAttempt(attempt('a1'));
    expect(await chooseEntry(handle)).toBe('practice');
    renderEntry(handle);
    expect(await screen.findByTestId('start')).toBeTruthy();
    expect(screen.queryByTestId('assessment-welcome')).toBeNull();
  });

  it('Una actividad guardada sin respuestas también lo salta', async () => {
    const { handle, practice } = storage();
    await practice.saveSession(session('p1', 'paused'));
    expect(await chooseEntry(handle)).toBe('practice');
  });

  it('an unfinished assessment is offered again; a completed one leads to practice', async () => {
    const { handle, assessment } = storage();
    await assessment.saveSession(session('dx', 'paused'));
    expect(await chooseEntry(handle)).toBe('assessment');
    await assessment.saveSession({ ...session('dx', 'completed'), updatedAt: '2026-01-01T00:06:00.000Z' });
    expect(await chooseEntry(handle)).toBe('practice');
  });

  it('opening the welcome and leaving records nothing', async () => {
    const { handle, practice, assessment } = storage();
    renderEntry(handle);
    await screen.findByTestId('assessment-welcome');
    cleanup();
    expect(practice.attempts.size + assessment.attempts.size).toBe(0);
    expect(await practice.loadActive()).toBeNull();
    expect(await assessment.loadActive()).toBeNull();
    expect(await chooseEntry(handle)).toBe('assessment');
  });

  it('Finalizar y volver a entrar: after the last answer «Jugar» leads to the practice welcome', async () => {
    const { handle, assessment } = storage();
    renderEntry(handle);
    fireEvent.click(await screen.findByTestId('assessment-start'));
    for (let i = 0; i < 9; i++) {
      const exercise = (
        await waitFor(async () => {
          const s = await assessment.loadActive();
          expect(s?.currentExercise).toBeTruthy();
          return s!;
        })
      ).currentExercise!;
      const first = screen.getByTestId('prompt').getAttribute('data-exercise-id');
      expect(first).toBe(exercise.id);
      answerOnScreen(exercise, exercise.solutionOptionId);
      await screen.findByTestId('feedback');
      if (i < 8) await waitFor(() => expect(screen.getByTestId('prompt').getAttribute('data-exercise-id')).not.toBe(first));
    }
    fireEvent.click(await screen.findByTestId('assessment-continue'));
    expect(await screen.findByTestId('start')).toBeTruthy();
    expect(screen.queryByTestId('assessment-welcome')).toBeNull();
  }, 20_000);
});
