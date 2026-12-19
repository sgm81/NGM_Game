import { describe, expect, it } from 'vitest';
import { ACTIVITY_DURATION_MS } from './ports';
import { MemoryRepository, createHarness } from './testing';

const SECOND = 1000;

describe('Active-time clock', () => {
  it('starts with the first ready exercise, not while it loads', async () => {
    const h = createHarness();
    h.source.loadDelayMs = 5 * SECOND;
    await h.start();
    await h.advance(3 * SECOND);
    expect(h.matches('loading')).toBe(true);
    expect(h.elapsed()).toBe(0);
    await h.advance(2 * SECOND);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.elapsed()).toBe(0);
    await h.advance(10);
    expect(h.elapsed()).toBe(10);
  });

  it('counts correction time', async () => {
    const h = createHarness({ feedbackMs: 3 * SECOND });
    await h.start();
    await h.advance(100 * SECOND);
    await h.submitCorrect();
    expect(h.matches({ running: 'feedback' })).toBe(true);
    await h.advance(3 * SECOND);
    expect(h.elapsed()).toBe(103 * SECOND);
  });

  it('ignores changes to the device wall clock', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(120 * SECOND);
    h.setWallTime(new Date('2026-01-01T11:00:00.000Z'));
    await h.advance(SECOND);
    expect(h.elapsed()).toBe(121 * SECOND);
  });
});

describe('Clock stops when practice is not active', () => {
  it('pause at 04:00 leaves 06:00', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(240 * SECOND);
    h.send({ type: 'PAUSE' });
    await h.advance(300 * SECOND);
    h.send({ type: 'RESUME' });
    expect(ACTIVITY_DURATION_MS - h.elapsed()).toBe(360 * SECOND);
    await h.advance(360 * SECOND - 1);
    expect(h.isDone()).toBe(false);
    await h.advance(1);
    expect(h.isDone()).toBe(true);
  });

  it('a hidden page stops the clock', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(60 * SECOND);
    h.send({ type: 'PAGE_HIDDEN' });
    await h.advance(120 * SECOND);
    h.send({ type: 'PAGE_VISIBLE' });
    expect(h.elapsed()).toBe(60 * SECOND);
    expect(h.matches({ running: 'presenting' })).toBe(true);
  });

  it('a blocking load stops the clock', async () => {
    const h = createHarness({ feedbackMs: 1 * SECOND });
    await h.start();
    await h.advance(10 * SECOND);
    await h.submitCorrect();
    h.source.loadDelayMs = 4 * SECOND;
    await h.advance(1 * SECOND); // feedback ends, next exercise starts loading
    expect(h.matches('loading')).toBe(true);
    await h.advance(4 * SECOND);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.elapsed()).toBe(11 * SECOND);
  });
});

describe('Pause preserves the exercise', () => {
  it('resume shows the same exercise, not submitted, with no new request', async () => {
    const h = createHarness();
    await h.start();
    const before = h.context().currentExercise;
    const requests = h.source.requests.length;
    h.send({ type: 'PAUSE' });
    await h.advance(30 * SECOND);
    h.send({ type: 'RESUME' });
    await h.advance(0);
    expect(h.context().currentExercise).toEqual(before);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.source.requests.length).toBe(requests);
  });
});

describe('Activity length does not depend on the number of exercises', () => {
  it('presents a fourth exercise after three answered in one minute', async () => {
    const h = createHarness({ feedbackMs: SECOND });
    await h.start();
    for (let i = 0; i < 3; i++) {
      await h.advance(10 * SECOND);
      await h.submitCorrect();
      await h.advance(SECOND);
    }
    expect(h.elapsed()).toBeLessThanOrEqual(60 * SECOND);
    expect(h.context().exercisesPresented).toBe(4);
    expect(h.matches({ running: 'presenting' })).toBe(true);
  });

  async function runPace(answerEveryMs: number) {
    const h = createHarness({ feedbackMs: SECOND });
    await h.start();
    let guard = 0;
    while (!h.isDone() && guard++ < 1000) {
      await h.advance(answerEveryMs);
      if (h.isDone()) break;
      await h.submitCorrect();
      await h.advance(SECOND);
    }
    return h;
  }

  it('different paces end at 600 active seconds with different counts', async () => {
    const fast = await runPace(10 * SECOND);
    const slow = await runPace(40 * SECOND);
    for (const h of [fast, slow]) {
      expect(h.isDone()).toBe(true);
      expect(h.closed).toHaveLength(1);
      expect(h.closed[0]!.session.activeMs).toBe(ACTIVITY_DURATION_MS);
    }
    expect(fast.context().attemptCount).toBeGreaterThan(slow.context().attemptCount);
    expect(slow.context().attemptCount).toBeGreaterThan(5);
  });
});

describe('Activity closes exactly once at the limit', () => {
  it('closes at 600 seconds and requests no more exercises', async () => {
    const h = createHarness();
    await h.start();
    const requests = h.source.requests.length;
    await h.advance(ACTIVITY_DURATION_MS);
    expect(h.isDone()).toBe(true);
    expect(h.closed).toHaveLength(1);
    expect(h.closed[0]!.session.status).toBe('completed');
    expect(h.source.requests.length).toBe(requests);
  });

  it('does not close twice when the limit is detected again', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(ACTIVITY_DURATION_MS);
    h.send({ type: 'PAGE_VISIBLE' });
    h.send({ type: 'RESUME' });
    await h.advance(5 * SECOND);
    expect(h.closed).toHaveLength(1);
    expect(h.isDone()).toBe(true);
  });

  it('closes during a correction in progress', async () => {
    const h = createHarness({ feedbackMs: 30 * SECOND });
    await h.start();
    await h.advance(590 * SECOND);
    await h.submitCorrect();
    await h.advance(10 * SECOND);
    expect(h.isDone()).toBe(true);
    expect(h.closed).toHaveLength(1);
    expect(h.context().attemptCount).toBe(1);
  });
});

describe('Submissions at the limit', () => {
  it('counts a submission made just before the limit once, then closes', async () => {
    const h = createHarness({
      repository: (clock) =>
        new (class extends MemoryRepository {
          override async recordAttempt(
            ...args: Parameters<MemoryRepository['recordAttempt']>
          ): Promise<void> {
            await new Promise<void>((resolve) => clock.setTimeout(resolve, 900));
            return super.recordAttempt(...args);
          }
        })(),
    });
    await h.start();
    await h.advance(599_500);
    await h.submitCorrect();
    expect(h.matches({ running: 'evaluating' })).toBe(true);
    await h.advance(900); // now 600.4 s: the limit passed while recording
    expect(h.isDone()).toBe(true);
    const sessionId = h.context().sessionId;
    expect(h.repository.attemptsFor(sessionId)).toHaveLength(1);
    expect(h.repository.attemptsFor(sessionId)[0]!.activeMsAtSubmit).toBe(599_500);
    expect(h.closed).toHaveLength(1);
    expect(h.context().unansweredExerciseIds).toEqual([]);
    expect(h.closed[0]!.session.activeMs).toBe(ACTIVITY_DURATION_MS);
  });

  it('leaves a pending exercise unanswered at the limit', async () => {
    const h = createHarness();
    await h.start();
    const pendingId = h.context().currentExercise!.id;
    await h.advance(ACTIVITY_DURATION_MS);
    expect(h.isDone()).toBe(true);
    expect(h.context().unansweredExerciseIds).toEqual([pendingId]);
    expect(h.context().attemptCount).toBe(0);
    expect(h.repository.attempts.size).toBe(0);
  });

  it('ignores answers after the activity closed', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(ACTIVITY_DURATION_MS);
    h.send({ type: 'SUBMIT', optionId: 'n1' });
    await h.advance(SECOND);
    expect(h.repository.attempts.size).toBe(0);
    expect(h.context().attemptCount).toBe(0);
  });
});
