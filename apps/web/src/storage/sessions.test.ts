import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { makeSession } from '../family/fixtures';
import { IndexedDbAssessmentRepository } from './assessment-repository';
import { openNuboDb } from './db';
import { IndexedDbRepository } from './indexeddb-repository';
import { InMemoryRepository } from './memory-fallback';
import { ResilientRepository } from './resilient-repository';

describe('loadSessions (family calendar)', () => {
  it('returns every saved practice session and none of the assessment', async () => {
    const db = await openNuboDb('sessions-test');
    const practice = new IndexedDbRepository(db);
    const assessment = new IndexedDbAssessmentRepository(db);
    await practice.saveSession(makeSession('p1'));
    await practice.saveSession(makeSession('p2', { completedAt: null }));
    await assessment.saveSession(makeSession('a1'));
    expect((await practice.loadSessions()).map((s) => s.id).sort()).toEqual(['p1', 'p2']);
    db.close();
  });

  it('a session still waiting to be saved replaces its stored copy', async () => {
    const db = await openNuboDb('sessions-test-2');
    const inner = new IndexedDbRepository(db);
    await inner.saveSession(makeSession('p1', { completedAt: null, activeMs: 1000 }));
    const resilient = new ResilientRepository(inner, { schedule: () => 0 });
    // Never flushed: the inner store only has the old copy.
    resilient['latestSession'] = makeSession('p1', { completedAt: null, activeMs: 5000 });
    const sessions = await resilient.loadSessions();
    expect(sessions).toHaveLength(1);
    expect(sessions[0]!.activeMs).toBe(5000);
    db.close();
  });

  it('the in-memory fallback returns its session, and an assessment repository has none', async () => {
    const memory = new InMemoryRepository();
    expect(await memory.loadSessions()).toEqual([]);
    await memory.saveSession(makeSession('m1'));
    expect((await memory.loadSessions()).map((s) => s.id)).toEqual(['m1']);
    expect(await new ResilientRepository(new InMemoryRepository()).loadSessions()).toEqual([]);
  });
});
