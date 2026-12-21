import 'fake-indexeddb/auto';
import type { ActivitySession, Attempt, Exercise } from '@nubo/shared-types';
import { beforeEach, describe, expect, it } from 'vitest';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';

const session = (id: string, updatedAt: string, patch: Partial<ActivitySession> = {}): ActivitySession => ({
  id,
  status: 'in_progress',
  activeMs: 0,
  currentExercise: null,
  phase: null,
  exercisesPresented: 0,
  attemptCount: 0,
  pendingAttempt: null,
  unansweredExerciseIds: [],
  startedAt: '2026-01-01T00:00:00.000Z',
  updatedAt,
  completedAt: null,
  ...patch,
});

const attempt = (id: string, patch: Partial<Attempt> = {}): Attempt => ({
  id,
  learnerId: 'local',
  sessionId: 's1',
  exerciseId: 'e1',
  skill: 'counting',
  level: 1,
  template: 'counting',
  comboKey: 'counting:1:1',
  firstTryUnaided: true,
  answerOptionId: 'n1',
  result: 'correct',
  order: 1,
  activeMsAtSubmit: 1000,
  submittedAt: '2026-01-01T00:00:01.000Z',
  ...patch,
});

let counter = 0;
async function freshRepository() {
  const db = await openNuboDb(`test-${++counter}`);
  return { db, repository: new IndexedDbRepository(db) };
}

describe('IndexedDbRepository', () => {
  let repository: IndexedDbRepository;
  beforeEach(async () => {
    ({ repository } = await freshRepository());
  });

  it('creates the practice and assessment stores on first open', async () => {
    const { db } = await freshRepository();
    expect([...db.objectStoreNames].sort()).toEqual([
      'assessment-attempts',
      'assessment-sessions',
      'attempts',
      'challenges',
      'messages',
      'progress',
      'purchases',
      'sessions',
      'settings',
      'wardrobe',
    ]);
    expect(db.version).toBe(6);
  });

  it('keeps one record when the same attempt id is recorded again', async () => {
    await repository.recordAttempt(attempt('a1'));
    await repository.recordAttempt(attempt('a1', { answerOptionId: 'n9', result: 'incorrect' }));
    const stored = await repository.attemptsFor('s1');
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ answerOptionId: 'n1', result: 'correct' }); // first one wins
  });

  it('keeps one record for concurrent recordings of the same id', async () => {
    await Promise.all([
      repository.recordAttempt(attempt('a1')),
      repository.recordAttempt(attempt('a1')),
      repository.recordAttempt(attempt('a1')),
    ]);
    expect(await repository.attemptsFor('s1')).toHaveLength(1);
  });

  it('returns attempts of a session in order', async () => {
    await repository.recordAttempt(attempt('a2', { order: 2 }));
    await repository.recordAttempt(attempt('a1', { order: 1 }));
    await repository.recordAttempt(attempt('b1', { sessionId: 's2' }));
    expect((await repository.attemptsFor('s1')).map((a) => a.id)).toEqual(['a1', 'a2']);
  });

  it('loadActive returns null when nothing is saved', async () => {
    expect(await repository.loadActive()).toBeNull();
  });

  it('loadActive returns the most recently updated session', async () => {
    await repository.saveSession(session('old', '2026-01-01T10:00:00.000Z', { activeMs: 5 }));
    await repository.saveSession(session('new', '2026-01-01T11:00:00.000Z', { activeMs: 99 }));
    await repository.saveSession(session('old', '2026-01-01T10:30:00.000Z', { activeMs: 7 }));
    const loaded = await repository.loadActive();
    expect(loaded?.id).toBe('new');
    expect(loaded?.activeMs).toBe(99);
  });

  it('overwrites a session with its latest state and round-trips an exercise and pending attempt', async () => {
    const exercise: Exercise = {
      id: 'e1',
      template: 't',
      version: 1,
      seed: 3,
      prompt: 'Tap 3',
      skill: 'counting',
      level: 1,
      theme: 'enchanted-forest',
      objectKind: 'mushroom',
      params: { template: 'counting', count: 3, objects: [] },
      exposure: { mode: 'visible' },
      options: [
        { id: 'n3', label: '3', kind: 'number' },
        { id: 'n1', label: '1', kind: 'number' },
      ],
      solutionOptionId: 'n3',
    };
    await repository.saveSession(session('s1', '2026-01-01T10:00:00.000Z'));
    await repository.saveSession(
      session('s1', '2026-01-01T10:00:05.000Z', {
        activeMs: 5000,
        currentExercise: exercise,
        phase: 'evaluating',
        pendingAttempt: attempt('a1'),
      }),
    );
    const loaded = await repository.loadActive();
    expect(loaded?.currentExercise).toEqual(exercise);
    expect(loaded?.pendingAttempt?.id).toBe('a1');
    expect(loaded?.activeMs).toBe(5000);
  });
});
