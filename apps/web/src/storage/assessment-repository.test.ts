import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { InMemoryAssessmentRepository, IndexedDbAssessmentRepository } from './assessment-repository';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { InMemoryRepository } from './memory-fallback';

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
  sessionId: 'dx',
  exerciseId: `${id}-e`,
  skill: 'counting',
  level: 1,
  template: 'counting',
  comboKey: `counting:1:${id}`,
  firstTryUnaided: true,
  answerOptionId: 'n1',
  result: 'correct',
  order: 1,
  activeMsAtSubmit: 1000,
  submittedAt: '2026-01-01T00:00:01.000Z',
  ...patch,
});

/** A database exactly as version 2 of the app left it, with data in every store. */
async function createV2(name: string) {
  const db = await openDB(name, 2, {
    upgrade(upgradeDb) {
      const sessions = upgradeDb.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('by-updated', 'updatedAt');
      const attempts = upgradeDb.createObjectStore('attempts', { keyPath: 'id' });
      attempts.createIndex('by-session', 'sessionId');
      attempts.createIndex('by-learner', 'learnerId');
      upgradeDb.createObjectStore('progress', { keyPath: 'learnerId' });
    },
  });
  await db.put('sessions', session('practice-1', '2026-01-02T00:00:00.000Z', { status: 'completed' }));
  await db.put('attempts', attempt('p1', { sessionId: 'practice-1' }));
  await db.put('attempts', attempt('p2', { sessionId: 'practice-1', order: 2 }));
  await db.put('progress', { learnerId: 'local', ruleVersion: 1, updatedAt: 'x', decisions: [] });
  db.close();
}

describe('IndexedDB upgrade from version 2 to 3 (Actualización con datos)', () => {
  it('keeps sessions, attempts and progress and adds empty assessment stores', async () => {
    await createV2('assessment-migrate');
    const db = await openNuboDb('assessment-migrate');
    expect(db.version).toBe(5);
    const practice = new IndexedDbRepository(db);
    expect((await practice.loadActive())?.id).toBe('practice-1');
    expect((await practice.loadAttempts('local')).map((a) => a.id).sort()).toEqual(['p1', 'p2']);
    expect((await practice.loadProgress('local'))?.updatedAt).toBe('x');
    const assessment = new IndexedDbAssessmentRepository(db);
    expect(await assessment.loadActive()).toBeNull();
    expect(await assessment.loadAttempts('local')).toEqual([]);
  });
});

describe('assessment repository', () => {
  it('Un doble envío no duplica la respuesta: recording an id twice stores one', async () => {
    const repository = new IndexedDbAssessmentRepository(await openNuboDb('assessment-a'));
    await repository.recordAttempt(attempt('a1'));
    await repository.recordAttempt(attempt('a1', { result: 'incorrect' }));
    const stored = await repository.loadAttempts('local');
    expect(stored).toHaveLength(1);
    expect(stored[0]!.result).toBe('correct');
  });

  it('keeps assessment data apart from practice', async () => {
    const db = await openNuboDb('assessment-b');
    const practice = new IndexedDbRepository(db);
    const assessment = new IndexedDbAssessmentRepository(db);
    await assessment.saveSession(session('dx', '2026-02-01T00:00:00.000Z'));
    await assessment.recordAttempt(attempt('a1'));
    expect(await practice.loadActive()).toBeNull();
    expect(await practice.loadAttempts('local')).toEqual([]);
    expect((await assessment.loadActive())?.id).toBe('dx');
  });

  it('returns the latest assessment session and shares progress with practice', async () => {
    const db = await openNuboDb('assessment-c');
    const assessment = new IndexedDbAssessmentRepository(db);
    await assessment.saveSession(session('old', '2026-02-01T00:00:00.000Z', { status: 'completed' }));
    await assessment.saveSession(session('new', '2026-02-02T00:00:00.000Z'));
    expect((await assessment.loadActive())?.id).toBe('new');
    await assessment.saveProgress({ learnerId: 'local', ruleVersion: 1, updatedAt: 'y' } as never);
    expect((await new IndexedDbRepository(db).loadProgress('local'))?.updatedAt).toBe('y');
  });

  it('works in memory too, sharing the practice progress', async () => {
    const memory = new InMemoryRepository();
    const assessment = new InMemoryAssessmentRepository(memory);
    await assessment.saveSession(session('dx', '2026-02-01T00:00:00.000Z'));
    await assessment.recordAttempt(attempt('a1'));
    await assessment.recordAttempt(attempt('a1'));
    expect(await assessment.loadAttempts('local')).toHaveLength(1);
    expect(await memory.loadAttempts('local')).toEqual([]);
    await assessment.saveProgress({ learnerId: 'local', ruleVersion: 1, updatedAt: 'z' } as never);
    expect((await memory.loadProgress('local'))?.updatedAt).toBe('z');
  });
});
