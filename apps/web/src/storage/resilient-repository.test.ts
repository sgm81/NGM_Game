import type { SessionRepository } from '@nubo/exercise-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { InMemoryRepository } from './memory-fallback';
import { ResilientRepository } from './resilient-repository';

const session = (id: string, activeMs: number): ActivitySession => ({
  id,
  status: 'in_progress',
  activeMs,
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
  firstTryUnaided: true,
  answerOptionId: 'n1',
  result: 'correct',
  order: 1,
  activeMsAtSubmit: 1000,
  submittedAt: '2026-01-01T00:00:01.000Z',
});

/** Inner store that rejects a number of calls before working. */
class FlakyRepository extends InMemoryRepository implements SessionRepository {
  failures = 0;
  override async saveSession(s: ActivitySession) {
    if (this.failures > 0) {
      this.failures--;
      throw new Error('quota exceeded');
    }
    return super.saveSession(s);
  }
  override async recordAttempt(a: Attempt) {
    if (this.failures > 0) {
      this.failures--;
      throw new Error('quota exceeded');
    }
    return super.recordAttempt(a);
  }
}

function manualScheduler() {
  const queue: Array<{ fn: () => void; delayMs: number }> = [];
  return {
    schedule: (fn: () => void, delayMs: number) => queue.push({ fn, delayMs }),
    queue,
    async runNext() {
      queue.shift()?.fn();
      for (let i = 0; i < 20; i++) await Promise.resolve();
    },
  };
}
const settle = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

describe('ResilientRepository', () => {
  it('save fails then succeeds: records the attempt once and clears the indicator', async () => {
    const inner = new FlakyRepository();
    inner.failures = 1;
    const timers = manualScheduler();
    const repo = new ResilientRepository(inner, { schedule: timers.schedule });
    const states: boolean[] = [];
    repo.subscribe((s) => states.push(s.unsaved));

    await repo.recordAttempt(attempt('a1')); // acknowledged immediately: never blocks
    await settle();
    expect(repo.getState().unsaved).toBe(true);
    expect(inner.attempts.size).toBe(0);
    expect(timers.queue).toHaveLength(1);

    await timers.runNext(); // retry succeeds
    expect(inner.attempts.size).toBe(1);
    expect([...inner.attempts.keys()]).toEqual(['a1']);
    expect(repo.getState().unsaved).toBe(false);
    expect(states).toEqual([true, false]);
  });

  it('does not report unsaved while a write is merely in flight', async () => {
    const inner = new FlakyRepository();
    const repo = new ResilientRepository(inner);
    const states: boolean[] = [];
    repo.subscribe((s) => states.push(s.unsaved));
    await repo.recordAttempt(attempt('a1'));
    expect(repo.getState().unsaved).toBe(false);
    await settle();
    expect(states).toEqual([]);
  });

  it('stores an attempt that arrives while another write is in flight', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    class SlowSessions extends InMemoryRepository {
      override async saveSession(s: ActivitySession) {
        await gate;
        return super.saveSession(s);
      }
    }
    const inner = new SlowSessions();
    const repo = new ResilientRepository(inner);
    await repo.saveSession(session('s1', 5000)); // flush starts and waits on the gate
    await settle();
    await repo.recordAttempt(attempt('a1')); // arrives mid-flush
    release();
    await settle();
    expect([...inner.attempts.keys()]).toEqual(['a1']);
    expect(repo.getState().unsaved).toBe(false);
  });

  it('keeps the latest session while the store is down and saves only that one', async () => {
    const inner = new FlakyRepository();
    inner.failures = 2;
    const timers = manualScheduler();
    const repo = new ResilientRepository(inner, { schedule: timers.schedule });
    await repo.saveSession(session('s1', 1000));
    await repo.saveSession(session('s1', 6000));
    await settle();
    expect((await repo.loadActive())?.activeMs).toBe(6000); // served from memory
    await timers.runNext();
    await timers.runNext();
    expect((await inner.loadActive())?.activeMs).toBe(6000);
    expect(repo.getState().unsaved).toBe(false);
  });

  it('backs off between retries and caps the delay', async () => {
    const inner = new FlakyRepository();
    inner.failures = 4;
    const timers = manualScheduler();
    const repo = new ResilientRepository(inner, {
      schedule: timers.schedule,
      retryDelaysMs: [100, 200, 400],
    });
    await repo.recordAttempt(attempt('a1'));
    await settle();
    const delays: number[] = [timers.queue[0]!.delayMs];
    for (let i = 0; i < 3; i++) {
      await timers.runNext();
      if (timers.queue[0]) delays.push(timers.queue[0].delayMs);
    }
    expect(delays).toEqual([100, 200, 400, 400]);
  });

  it('writes straight through when the store works', async () => {
    const inner = new FlakyRepository();
    const repo = new ResilientRepository(inner);
    await repo.recordAttempt(attempt('a1'));
    await repo.saveSession(session('s1', 10));
    await settle();
    expect(inner.attempts.size).toBe(1);
    expect(repo.getState().unsaved).toBe(false);
  });
});
