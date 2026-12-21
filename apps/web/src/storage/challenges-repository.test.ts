import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import type { Challenge, Message } from '@nubo/challenges-engine';
import { buildLedger } from '@nubo/points-engine';
import { describe, expect, it } from 'vitest';
import { openNuboDb } from './db';
import { IndexedDbChallengesRepository, InMemoryChallengesRepository } from './challenges-repository';
import { IndexedDbRepository } from './indexeddb-repository';
import { IndexedDbWardrobeRepository } from './wardrobe-repository';

/** A database exactly as version 4 (points and wardrobe) left it, with practice, a purchase and what is worn. */
async function createV4(name: string) {
  const db = await openDB(name, 4, {
    upgrade(upgradeDb) {
      const sessions = upgradeDb.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('by-updated', 'updatedAt');
      const attempts = upgradeDb.createObjectStore('attempts', { keyPath: 'id' });
      attempts.createIndex('by-session', 'sessionId');
      attempts.createIndex('by-learner', 'learnerId');
      upgradeDb.createObjectStore('progress', { keyPath: 'learnerId' });
      const as = upgradeDb.createObjectStore('assessment-sessions', { keyPath: 'id' });
      as.createIndex('by-updated', 'updatedAt');
      const aa = upgradeDb.createObjectStore('assessment-attempts', { keyPath: 'id' });
      aa.createIndex('by-session', 'sessionId');
      upgradeDb.createObjectStore('purchases', { keyPath: 'id' }).createIndex('by-item', 'itemId', { unique: true });
      upgradeDb.createObjectStore('wardrobe', { keyPath: 'learnerId' });
    },
  });
  await db.put('sessions', {
    id: 'practice-1', status: 'completed', activeMs: 600_000, currentExercise: null, phase: null, exercisesPresented: 2,
    attemptCount: 2, pendingAttempt: null, unansweredExerciseIds: [], startedAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-03-01T10:10:00.000Z', completedAt: '2026-03-01T10:10:00.000Z',
  });
  for (const id of ['p1', 'p2']) {
    await db.put('attempts', {
      id, learnerId: 'local', sessionId: 'practice-1', exerciseId: `${id}-e`, skill: 'counting', level: 1, template: 'counting',
      comboKey: `c:${id}`, answerOptionId: 'n1', result: 'correct', firstTryUnaided: true, order: 1, activeMsAtSubmit: 1,
      submittedAt: '2026-03-01T10:00:01.000Z',
    });
  }
  await db.put('progress', { learnerId: 'local', updatedAt: 'x' });
  await db.put('purchases', { id: 'buy1', learnerId: 'local', itemId: 'bow-mint', price: 8, at: '2026-03-01T11:00:00.000Z' });
  await db.put('wardrobe', { learnerId: 'local', equipped: { bow: 'bow-mint' } });
  db.close();
}

const challenge = (id = 'c1'): Challenge => ({
  id, learnerId: 'local', kind: 'days', target: 3, message: '¡Tres días!', startDay: '2026-03-02', deadline: null,
  createdAt: '2026-03-02T09:00:00.000Z', updatedAt: '2026-03-02T09:00:00.000Z', cancelledAt: null, celebratedAt: null,
});
const message = (id = 'm1'): Message => ({
  id, learnerId: 'local', text: '¡Hola!', startDay: '2026-03-02', endDay: '2026-03-05',
  createdAt: '2026-03-02T09:00:00.000Z', updatedAt: '2026-03-02T09:00:00.000Z', cancelledAt: null,
});

describe('IndexedDB upgrade from version 4 to 5 (Migración desde la versión 4)', () => {
  it('keeps every earlier store and adds empty challenge and message stores', async () => {
    await createV4('chal-migrate');
    const db = await openNuboDb('chal-migrate');
    expect(db.version).toBe(6);
    expect([...db.objectStoreNames]).toEqual(expect.arrayContaining(['challenges', 'messages']));
    const practice = new IndexedDbRepository(db);
    expect((await practice.loadSessions()).map((s) => s.id)).toEqual(['practice-1']);
    const attempts = await practice.loadAttempts('local');
    expect(attempts.map((a) => a.id).sort()).toEqual(['p1', 'p2']);
    expect((await practice.loadProgress('local'))?.updatedAt).toBe('x');
    const shop = new IndexedDbWardrobeRepository(db);
    expect((await shop.loadPurchases()).map((p) => p.itemId)).toEqual(['bow-mint']);
    expect((await shop.loadWardrobe('local'))?.equipped).toEqual({ bow: 'bow-mint' });
    // 2 answers + 2 first tries + 5, minus the 8 spent
    expect(buildLedger({ attempts, sessions: await practice.loadSessions(), purchases: await shop.loadPurchases() }).balance).toBe(1);
    const repo = new IndexedDbChallengesRepository(db);
    expect(await repo.loadChallenges()).toEqual([]);
    expect(await repo.loadMessages()).toEqual([]);
  });

  it('a challenge saved after the upgrade is still there after opening again', async () => {
    await createV4('chal-reopen');
    const first = await openNuboDb('chal-reopen');
    await new IndexedDbChallengesRepository(first).saveChallenge(challenge());
    first.close();
    const again = new IndexedDbChallengesRepository(await openNuboDb('chal-reopen'));
    expect((await again.loadChallenges()).map((c) => c.id)).toEqual(['c1']);
  });
});

describe.each([
  ['IndexedDB', async (name: string) => new IndexedDbChallengesRepository(await openNuboDb(name))],
  ['memory', async () => new InMemoryChallengesRepository()],
])('challenges repository (%s)', (_label, make) => {
  it('saving the same challenge or message twice leaves one, with the latest data', async () => {
    const repo = await make('chal-a');
    await repo.saveChallenge(challenge());
    await repo.saveChallenge({ ...challenge(), message: 'Otro', updatedAt: '2026-03-03T00:00:00.000Z' });
    await repo.saveMessage(message());
    await repo.saveMessage(message());
    const challenges = await repo.loadChallenges();
    expect(challenges).toHaveLength(1);
    expect(challenges[0]!.message).toBe('Otro');
    expect(await repo.loadMessages()).toHaveLength(1);
  });
});
