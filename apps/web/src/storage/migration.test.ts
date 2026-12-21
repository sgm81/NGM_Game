import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import { describe, expect, it } from 'vitest';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';

/** Creates a database exactly as version 1 of the app left it. */
async function createV1(name: string) {
  const db = await openDB(name, 1, {
    upgrade(upgradeDb) {
      const sessions = upgradeDb.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('by-updated', 'updatedAt');
      const attempts = upgradeDb.createObjectStore('attempts', { keyPath: 'id' });
      attempts.createIndex('by-session', 'sessionId');
    },
  });
  await db.put('sessions', {
    id: 'old-session',
    status: 'completed',
    activeMs: 600_000,
    currentExercise: null,
    phase: null,
    exercisesPresented: 2,
    attemptCount: 2,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:10:00.000Z',
    completedAt: '2026-01-01T00:10:00.000Z',
  });
  for (const id of ['v1-a', 'v1-b']) {
    await db.put('attempts', {
      id,
      sessionId: 'old-session',
      exerciseId: `${id}-ex`,
      answerOptionId: 'n1',
      result: 'correct',
      order: 1,
      activeMsAtSubmit: 1000,
      submittedAt: '2026-01-01T00:00:01.000Z',
    });
  }
  db.close();
}

describe('IndexedDB upgrade from version 1 to the current one (D7)', () => {
  it('keeps the sessions and attempts and adds the progress store and the learner index', async () => {
    await createV1('migrate-1');
    const db = await openNuboDb('migrate-1');
    expect(db.version).toBe(6);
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
    expect([...db.transaction('attempts').store.indexNames].sort()).toEqual(['by-learner', 'by-session']);

    const repository = new IndexedDbRepository(db);
    expect((await repository.loadActive())?.id).toBe('old-session');
    expect((await repository.attemptsFor('old-session')).map((a) => a.id)).toEqual(['v1-a', 'v1-b']);
    // v1 attempts have no learner or skill: the adaptation does not see them.
    expect(await repository.loadAttempts('local')).toEqual([]);
    expect(await repository.loadProgress('local')).toBeNull();
  });

  it('stores v2 attempts by learner and progress by learner', async () => {
    await createV1('migrate-2');
    const repository = new IndexedDbRepository(await openNuboDb('migrate-2'));
    await repository.recordAttempt({
      id: 'v2-a',
      learnerId: 'local',
      sessionId: 'new',
      exerciseId: 'e',
      skill: 'counting',
      level: 1,
      template: 'counting',
      comboKey: 'counting:1:3',
      answerOptionId: 'n3',
      result: 'correct',
      firstTryUnaided: true,
      order: 1,
      activeMsAtSubmit: 10,
      submittedAt: '2026-02-01T00:00:00.000Z',
    });
    expect((await repository.loadAttempts('local')).map((a) => a.id)).toEqual(['v2-a']);
    expect(await repository.loadAttempts('someone-else')).toEqual([]);
    await repository.saveProgress({
      learnerId: 'local',
      ruleVersion: 1,
      objectives: {} as never,
      skills: {} as never,
      decisions: [],
      updatedAt: 'x',
    });
    expect((await repository.loadProgress('local'))?.ruleVersion).toBe(1);
  });

  it('opening an already migrated database changes nothing', async () => {
    await createV1('migrate-3');
    const first = await openNuboDb('migrate-3');
    await new IndexedDbRepository(first).saveProgress({
      learnerId: 'local', ruleVersion: 1, objectives: {} as never, skills: {} as never, decisions: [], updatedAt: 'x',
    });
    first.close();
    const again = new IndexedDbRepository(await openNuboDb('migrate-3'));
    expect((await again.loadProgress('local'))?.updatedAt).toBe('x');
    expect((await again.attemptsFor('old-session'))).toHaveLength(2);
  });
});
