import { describe, expect, it } from 'vitest';
import { MemoryRepository, createHarness } from './testing';

const SECOND = 1000;

describe('configurable session limits (initial assessment, RF04)', () => {
  it('closes exactly once after the correction of the last allowed answer', async () => {
    const h = createHarness({ maxExercises: 3, durationMs: 15 * 60 * SECOND, feedbackMs: SECOND });
    await h.start();
    for (let i = 0; i < 2; i++) {
      await h.submitCorrect();
      await h.advance(SECOND); // correction ends, next exercise loads
      expect(h.matches({ running: 'presenting' })).toBe(true);
    }
    await h.submitWrong();
    expect(h.matches({ running: 'feedback' })).toBe(true);
    expect(h.closed).toHaveLength(0);
    await h.advance(SECOND);
    expect(h.isDone()).toBe(true);
    expect(h.closed).toHaveLength(1);
    expect(h.closed[0]!.session).toMatchObject({ status: 'completed', attemptCount: 3 });
    await h.advance(60 * SECOND);
    expect(h.closed).toHaveLength(1);
    expect(h.repository.attempts).toHaveLength(3);
  });

  it('also closes when the child taps «next» during the last correction', async () => {
    const h = createHarness({ maxExercises: 1, feedbackMs: 10 * SECOND });
    await h.start();
    await h.submitCorrect();
    h.send({ type: 'NEXT' });
    expect(h.isDone()).toBe(true);
    expect(h.closed).toHaveLength(1);
  });

  it('stays open past 600 s of active time with a longer duration', async () => {
    const h = createHarness({ maxExercises: 9, durationMs: 15 * 60 * SECOND });
    await h.start();
    await h.run(650 * SECOND);
    expect(h.isDone()).toBe(false);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.closed).toHaveLength(0);
    // the safety net closes it at 15 minutes
    await h.run(250 * SECOND);
    expect(h.closed).toHaveLength(1);
    expect(h.closed[0]!.session.activeMs).toBe(15 * 60 * SECOND);
  });

  it('a reload after an answer does not duplicate it and resumes the count', async () => {
    const repository = new MemoryRepository();
    const first = createHarness({ repositoryInstance: repository, maxExercises: 2, feedbackMs: SECOND });
    await first.start();
    await first.submitCorrect();
    await first.advance(SECOND);
    expect(repository.attempts).toHaveLength(1);
    const saved = await repository.loadActive();

    const second = createHarness({ repositoryInstance: repository, restored: saved, maxExercises: 2, feedbackMs: SECOND });
    expect(second.matches('paused')).toBe(true);
    second.send({ type: 'RESUME' });
    await second.advance(0);
    await second.submitCorrect();
    expect(repository.attempts).toHaveLength(2);
    await second.advance(SECOND);
    expect(second.isDone()).toBe(true);
    expect(second.closed).toHaveLength(1);
  });

  it('keeps the 600 s limit by default', async () => {
    const h = createHarness();
    await h.start();
    await h.run(601 * SECOND);
    expect(h.closed).toHaveLength(1);
    expect(h.closed[0]!.session.activeMs).toBe(600 * SECOND);
  });
});
