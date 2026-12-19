// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { InMemoryRepository, ResilientRepository } from '../storage';
import { deriveState } from '@nubo/adaptive-engine';
import { generateExercise } from '@nubo/exercise-generators';
import { useActivity, usableSession } from './useActivity';

function setVisibility(state: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  document.dispatchEvent(new Event('visibilitychange'));
}

const storage = () => ({
  repository: new ResilientRepository(new InMemoryRepository()),
  persistent: true,
});

afterEach(() => setVisibility('visible'));

describe('useActivity', () => {
  it('sends PAGE_HIDDEN when the page is hidden and PAGE_VISIBLE when it returns', async () => {
    const { result } = renderHook(() => useActivity({ storage: storage() }));
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.snapshot!.matches('idle')).toBe(true);

    act(() => result.current.send({ type: 'START' }));
    await waitFor(() => expect(result.current.snapshot!.matches({ running: 'presenting' })).toBe(true));

    act(() => setVisibility('hidden'));
    expect(result.current.snapshot!.matches('hidden')).toBe(true);

    act(() => setVisibility('visible'));
    expect(result.current.snapshot!.matches({ running: 'presenting' })).toBe(true);
  });

  it('starts paused with the saved exercise when a session was in progress', async () => {
    const repository = new ResilientRepository(new InMemoryRepository());
    const first = renderHook(() => useActivity({ storage: { repository, persistent: true } }));
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    act(() => first.result.current.send({ type: 'START' }));
    await waitFor(() =>
      expect(first.result.current.snapshot!.matches({ running: 'presenting' })).toBe(true),
    );
    const exerciseId = first.result.current.snapshot!.context.currentExercise!.id;
    first.unmount();

    const second = renderHook(() => useActivity({ storage: { repository, persistent: true } }));
    await waitFor(() => expect(second.result.current.ready).toBe(true));
    expect(second.result.current.snapshot!.matches('paused')).toBe(true);
    expect(second.result.current.snapshot!.context.currentExercise!.id).toBe(exerciseId);
  });
});

describe('adaptation wiring (RF06, RF10)', () => {
  it('Terminar una actividad actualiza las competencias trabajadas', async () => {
    const repository = new ResilientRepository(new InMemoryRepository());
    const exercise = generateExercise('counting', 1, 'near-end', 0);
    await repository.saveSession({
      id: 'near-end',
      status: 'paused',
      activeMs: 599_000,
      currentExercise: exercise,
      phase: 'presenting',
      exercisesPresented: 1,
      attemptCount: 0,
      pendingAttempt: null,
      unansweredExerciseIds: [],
      startedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      completedAt: null,
    });
    const { result, unmount } = renderHook(() => useActivity({ storage: { repository, persistent: true } }));
    await waitFor(() => expect(result.current.snapshot?.matches('paused')).toBe(true));
    act(() => result.current.send({ type: 'RESUME' }));
    act(() => result.current.send({ type: 'SUBMIT', optionId: exercise.solutionOptionId }));
    await waitFor(() => expect(result.current.snapshot!.status).toBe('done'), { timeout: 4000 });

    await waitFor(async () => {
      const progress = await repository.loadProgress('local');
      expect(progress?.objectives['counting-1']).toMatchObject({ answered: 1, correctFirstTry: 1 });
    });
    const attempts = await repository.loadAttempts('local');
    expect(attempts).toHaveLength(1);
    expect(attempts[0]).toMatchObject({ skill: 'counting', level: 1, firstTryUnaided: true });
    const progress = (await repository.loadProgress('local'))!;
    expect(progress.objectives).toEqual(deriveState(attempts).objectives);
    unmount();
  });
});

describe('usableSession (design D3)', () => {
  const base = {
    id: 's',
    status: 'in_progress',
    activeMs: 0,
    phase: 'presenting',
    exercisesPresented: 1,
    attemptCount: 0,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    completedAt: null,
  } as const;

  it('discards a session whose exercise has no params (old test exercise)', () => {
    const old = { ...base, currentExercise: { id: 'x', template: 'stub-tap-number' } };
    expect(usableSession(old as never)).toBeNull();
  });

  it('keeps a session with a generated exercise, and one with no pending exercise', () => {
    const generated = { ...base, currentExercise: generateExercise('counting', 1, 's', 0) };
    expect(usableSession(generated as never)).toBe(generated);
    const closed = { ...base, status: 'completed', currentExercise: null };
    expect(usableSession(closed as never)).toBe(closed);
    expect(usableSession(null)).toBeNull();
  });
});
