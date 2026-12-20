import 'fake-indexeddb/auto';
import { openDB } from 'idb';
import { buildLedger } from '@nubo/points-engine';
import { describe, expect, it } from 'vitest';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { IndexedDbWardrobeRepository, InMemoryWardrobeRepository } from './wardrobe-repository';

/** A database exactly as version 3 left it, with practice already done. */
async function createV3(name: string) {
  const db = await openDB(name, 3, {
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
    },
  });
  await db.put('sessions', {
    id: 'practice-1', status: 'completed', activeMs: 600_000, currentExercise: null, phase: null, exercisesPresented: 3,
    attemptCount: 3, pendingAttempt: null, unansweredExerciseIds: [], startedAt: '2026-03-01T10:00:00.000Z',
    updatedAt: '2026-03-01T10:10:00.000Z', completedAt: '2026-03-01T10:10:00.000Z',
  });
  for (const id of ['p1', 'p2', 'p3']) {
    await db.put('attempts', {
      id, learnerId: 'local', sessionId: 'practice-1', exerciseId: `${id}-e`, skill: 'counting', level: 1, template: 'counting',
      comboKey: `c:${id}`, answerOptionId: 'n1', result: 'correct', firstTryUnaided: true, order: 1, activeMsAtSubmit: 1,
      submittedAt: '2026-03-01T10:00:01.000Z',
    });
  }
  await db.put('progress', { learnerId: 'local', updatedAt: 'x' });
  await db.put('assessment-attempts', { id: 'as1', learnerId: 'local', sessionId: 'as', result: 'correct', submittedAt: '2026-03-01T09:00:00.000Z' });
  db.close();
}

const purchase = (id: string, itemId: string) => ({ id, learnerId: 'local', itemId, price: 10, at: '2026-03-02T09:00:00.000Z' });

describe('IndexedDB upgrade from version 3 to 4 (Datos anteriores al cambio)', () => {
  it('keeps every store as it was, adds the empty shop stores and the old practice already earns stars', async () => {
    await createV3('shop-migrate');
    const db = await openNuboDb('shop-migrate');
    expect(db.version).toBe(4);
    expect([...db.objectStoreNames]).toEqual(expect.arrayContaining(['purchases', 'wardrobe']));
    const practice = new IndexedDbRepository(db);
    expect((await practice.loadSessions()).map((s) => s.id)).toEqual(['practice-1']);
    const attempts = await practice.loadAttempts('local');
    expect(attempts.map((a) => a.id).sort()).toEqual(['p1', 'p2', 'p3']);
    expect((await practice.loadProgress('local'))?.updatedAt).toBe('x');
    expect(await db.getAll('assessment-attempts')).toHaveLength(1);
    expect(await new IndexedDbWardrobeRepository(db).loadPurchases()).toEqual([]);
    // 3 answers + 3 first tries + 5 for the completed activity; the assessment answer earns nothing
    const ledger = buildLedger({ attempts, sessions: await practice.loadSessions(), purchases: [] });
    expect(ledger.balance).toBe(11);
  });
});

describe.each([
  ['IndexedDB', async (name: string) => new IndexedDbWardrobeRepository(await openNuboDb(name))],
  ['memory', async () => new InMemoryWardrobeRepository()],
])('wardrobe repository (%s)', (_label, make) => {
  it('Se conserva al recargar: purchases and what is worn are read back', async () => {
    const repo = await make('shop-a');
    await repo.addPurchase(purchase('p1', 'tutu-violet'));
    await repo.saveWardrobe({ learnerId: 'local', equipped: { tutu: 'tutu-violet' } });
    expect((await repo.loadPurchases()).map((p) => p.itemId)).toEqual(['tutu-violet']);
    expect((await repo.loadWardrobe('local'))?.equipped).toEqual({ tutu: 'tutu-violet' });
    expect(await repo.loadWardrobe('other')).toBeNull();
  });

  it('Doble pulsación: the same purchase twice, or two ids for the same item, is stored once', async () => {
    const repo = await make('shop-b');
    await Promise.all([repo.addPurchase(purchase('p1', 'bow-gold')), repo.addPurchase(purchase('p1', 'bow-gold')), repo.addPurchase(purchase('p2', 'bow-gold'))]);
    expect(await repo.loadPurchases()).toHaveLength(1);
  });
});
