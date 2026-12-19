import { describe, expect, it } from 'vitest';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { FakeClock, MemoryRepository, StubExerciseSource, buildStubExercise } from './index';

const session = (id: string): ActivitySession => ({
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
  updatedAt: '2026-01-01T00:00:00.000Z',
  completedAt: null,
});

const attempt = (id: string): Attempt => ({
  id,
  learnerId: 'local',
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
  activeMsAtSubmit: 1000,
  submittedAt: '2026-01-01T00:00:01.000Z',
});

describe('FakeClock', () => {
  it('fires timers in due order and moves time to each due time', () => {
    const clock = new FakeClock();
    const seen: Array<[string, number]> = [];
    clock.setTimeout(() => seen.push(['b', clock.now()]), 200);
    clock.setTimeout(() => seen.push(['a', clock.now()]), 100);
    clock.advance(500);
    expect(seen).toEqual([
      ['a', 100],
      ['b', 200],
    ]);
    expect(clock.now()).toBe(500);
  });

  it('does not fire cleared timers', () => {
    const clock = new FakeClock();
    let fired = false;
    const handle = clock.setTimeout(() => (fired = true), 100);
    clock.clearTimeout(handle);
    clock.advance(1000);
    expect(fired).toBe(false);
  });
});

describe('MemoryRepository', () => {
  it('ignores a repeated attempt id', async () => {
    const repo = new MemoryRepository();
    await repo.recordAttempt(attempt('a1'));
    await repo.recordAttempt(attempt('a1'));
    expect(repo.attemptsFor('s1')).toHaveLength(1);
  });

  it('returns the latest saved session and can fail on demand', async () => {
    const repo = new MemoryRepository();
    await repo.saveSession(session('s1'));
    repo.failNextSaves = 1;
    await expect(repo.saveSession(session('s2'))).rejects.toThrow();
    expect((await repo.loadActive())?.id).toBe('s1');
  });
});

describe('StubExerciseSource', () => {
  it('is deterministic per index and delays loading on the fake clock', async () => {
    const clock = new FakeClock();
    const source = new StubExerciseSource(clock);
    expect(buildStubExercise('s', 3)).toEqual(buildStubExercise('s', 3));
    source.loadDelayMs = 4000;
    let done = false;
    void source.next({ sessionId: 's', index: 0 }).then(() => (done = true));
    clock.advance(3999);
    await Promise.resolve();
    expect(done).toBe(false);
    clock.advance(1);
    await Promise.resolve();
    expect(done).toBe(true);
  });
});
