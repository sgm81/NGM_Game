import { describe, expect, it } from 'vitest';
import { createStorage } from './index';

describe('createStorage without IndexedDB', () => {
  it('falls back to memory and reports it is not persistent', async () => {
    expect(typeof indexedDB).toBe('undefined');
    const { repository, persistent } = await createStorage();
    expect(persistent).toBe(false);
    await repository.saveSession({
      id: 's1',
      status: 'in_progress',
      activeMs: 1,
      currentExercise: null,
      phase: null,
      exercisesPresented: 0,
      attemptCount: 0,
      pendingAttempt: null,
      unansweredExerciseIds: [],
      startedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      completedAt: null,
    });
    expect((await repository.loadActive())?.id).toBe('s1');
  });
});
