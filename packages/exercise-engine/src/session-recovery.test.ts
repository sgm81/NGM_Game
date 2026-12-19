import { describe, expect, it } from 'vitest';
import { ACTIVITY_DURATION_MS } from './ports';
import { MemoryRepository, createHarness, type Harness } from './testing';

const SECOND = 1000;

/** Simulates closing the page and opening it again on the same device. */
async function reload(previous: Harness, repository?: MemoryRepository): Promise<Harness> {
  const saved = await previous.repository.loadActive();
  return createHarness({ restored: saved, repositoryInstance: repository ?? previous.repository });
}

function copyOf(source: MemoryRepository): MemoryRepository {
  const copy = new MemoryRepository();
  for (const [id, s] of source.sessions) copy.sessions.set(id, structuredClone(s));
  for (const [id, a] of source.attempts) copy.attempts.set(id, structuredClone(a));
  copy.saveLog = structuredClone(source.saveLog);
  return copy;
}

describe('Reload restores the pending exercise', () => {
  it('shows the same question with the same options in the same positions', async () => {
    const h = createHarness({ feedbackMs: SECOND });
    await h.start();
    for (let i = 0; i < 4; i++) {
      await h.advance(5 * SECOND);
      await h.submitCorrect();
      await h.advance(SECOND);
    }
    const exercise = h.context().currentExercise!;
    expect(h.context().exercisesPresented).toBe(5);

    const h2 = await reload(h);
    expect(h2.matches('paused')).toBe(true);
    h2.send({ type: 'RESUME' });
    await h2.advance(0);
    expect(h2.context().currentExercise).toEqual(exercise);
    expect(h2.context().currentExercise!.options.map((o) => o.id)).toEqual(
      exercise.options.map((o) => o.id),
    );
    expect(h2.matches({ running: 'presenting' })).toBe(true);
    expect(h2.source.requests).toHaveLength(0);
  });

  it('interrupt at four minutes, reload, six minutes remain', async () => {
    const h = createHarness();
    await h.start();
    await h.run(240 * SECOND); // the page is closed here
    const h2 = await reload(h);
    h2.send({ type: 'RESUME' });
    expect(ACTIVITY_DURATION_MS - h2.elapsed()).toBe(360 * SECOND);
    await h2.advance(360 * SECOND - 1);
    expect(h2.isDone()).toBe(false);
    await h2.advance(1);
    expect(h2.isDone()).toBe(true);
    expect(h2.closed).toHaveLength(1);
  });

  it('loses at most 5 active seconds after an unexpected close', async () => {
    const h = createHarness();
    await h.start();
    await h.run(12_300);
    const h2 = await reload(h);
    const restored = h2.elapsed();
    expect(restored).toBeLessThanOrEqual(12_300);
    expect(12_300 - restored).toBeLessThanOrEqual(5 * SECOND);
  });

  it('does not reopen a completed activity', async () => {
    const h = createHarness();
    await h.start();
    await h.run(ACTIVITY_DURATION_MS);
    expect(h.isDone()).toBe(true);
    const h2 = await reload(h);
    expect(h2.isDone()).toBe(true);
    h2.send({ type: 'START' });
    h2.send({ type: 'RESUME' });
    await h2.advance(5 * SECOND);
    expect(h2.source.requests).toHaveLength(0);
    expect(h2.closed).toHaveLength(0); // restoring does not close it a second time
    expect(h2.context().completedAt).not.toBeNull();
  });

  it('resumes a session saved before its first exercise was ready', async () => {
    const h = createHarness();
    h.source.loadDelayMs = 60 * SECOND;
    await h.start(); // still loading: saved as in_progress with no exercise
    const h2 = await reload(h);
    h2.send({ type: 'RESUME' });
    await h2.advance(0);
    expect(h2.matches({ running: 'presenting' })).toBe(true);
    expect(h2.context().sessionId).toBe(h.context().sessionId);
  });
});

describe('Each attempt is recorded once', () => {
  it('a double tap creates one attempt', async () => {
    const h = createHarness();
    await h.start();
    const optionId = h.context().currentExercise!.solutionOptionId;
    h.send({ type: 'SUBMIT', optionId });
    h.send({ type: 'SUBMIT', optionId });
    await h.advance(0);
    h.send({ type: 'SUBMIT', optionId }); // a late third tap during the correction
    await h.advance(0);
    expect(h.repository.attempts.size).toBe(1);
    expect(h.context().attemptCount).toBe(1);
  });

  it('reload after submit does not duplicate the attempt', async () => {
    const h = createHarness({ feedbackMs: 5 * SECOND });
    await h.start();
    await h.advance(7 * SECOND);
    await h.submitCorrect(); // feedback is showing
    const h2 = await reload(h);
    expect(h2.repository.attempts.size).toBe(1);
    h2.send({ type: 'RESUME' });
    await h2.run(20 * SECOND);
    expect(h2.repository.attempts.size).toBe(1);
    expect(h2.context().attemptCount).toBe(1);
    expect(h2.context().exercisesPresented).toBeGreaterThanOrEqual(2);
  });

  it('recovers an answer whose write was never acknowledged, without duplicating it', async () => {
    class NeverAcknowledges extends MemoryRepository {
      override async recordAttempt(...args: Parameters<MemoryRepository['recordAttempt']>) {
        await super.recordAttempt(...args);
        await new Promise<void>(() => {}); // the page closes before the ack
      }
    }
    const h = createHarness({ repository: () => new NeverAcknowledges() });
    await h.start();
    await h.advance(3 * SECOND);
    await h.submitCorrect();
    expect(h.matches({ running: 'evaluating' })).toBe(true);
    expect(h.repository.attempts.size).toBe(1);

    // Reload with the write kept: the pending attempt is recorded again, by id.
    const h2 = await reload(h, copyOf(h.repository));
    expect(h2.context().pendingAttempt?.id).toBeDefined();
    h2.send({ type: 'RESUME' });
    await h2.advance(0);
    expect(h2.repository.attempts.size).toBe(1);
    expect(h2.matches({ running: 'feedback' })).toBe(true);
    expect(h2.context().pendingAttempt).toBeNull();

    // Reload with the write lost: the pending attempt is recreated, not skipped.
    const saved = await h.repository.loadActive();
    const h3 = createHarness({ restored: saved });
    h3.send({ type: 'RESUME' });
    await h3.advance(0);
    expect(h3.repository.attempts.size).toBe(1);
    expect([...h3.repository.attempts.keys()]).toEqual([...h.repository.attempts.keys()]);
  });
});

describe('Attempt details kept for later sync', () => {
  it('stores identifier, activity, exercise, skill, level, template, answer, result, first-try flag, order and active time', async () => {
    const h = createHarness();
    await h.start();
    await h.advance(8 * SECOND);
    const exercise = h.context().currentExercise!;
    await h.submitWrong();
    const [attempt] = h.repository.attemptsFor(h.context().sessionId);
    expect(attempt).toMatchObject({
      sessionId: h.context().sessionId,
      exerciseId: exercise.id,
      result: 'incorrect',
      order: 1,
      activeMsAtSubmit: 8 * SECOND,
      learnerId: 'local',
      skill: 'counting',
      level: 1,
      template: exercise.template,
      comboKey: `counting:1:${exercise.params.template === 'counting' ? exercise.params.count : ''}`,
      firstTryUnaided: true,
    });
    expect(attempt!.id).toEqual(expect.any(String));
    expect(attempt!.answerOptionId).not.toBe(exercise.solutionOptionId);
    expect(new Date(attempt!.submittedAt).toString()).not.toBe('Invalid Date');
  });
});
