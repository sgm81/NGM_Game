import { describe, expect, it } from 'vitest';
import { createHarness } from './testing';

const SECOND = 1000;

describe('Saving activity state (RF08, RF22)', () => {
  it('saves on start, exercise presented, submit, pause, resume and close', async () => {
    const h = createHarness({ feedbackMs: 2 * SECOND });
    const log = h.repository.saveLog;
    const last = () => log[log.length - 1]!;

    await h.start();
    expect(log.some((s) => s.status === 'in_progress' && s.currentExercise === null)).toBe(true);
    expect(last().phase).toBe('presenting');
    expect(last().currentExercise?.id).toBe(h.context().currentExercise?.id);

    await h.advance(40 * SECOND);
    h.send({ type: 'PAUSE' });
    expect(last().status).toBe('paused');
    expect(last().activeMs).toBe(40 * SECOND);

    h.send({ type: 'RESUME' });
    expect(last().status).toBe('in_progress');

    h.repository.failNextSaves = 0;
    const savesBeforeSubmit = log.length;
    const submit = h.submitCorrect();
    // The session with the pending attempt is saved before the answer is recorded.
    expect(log.length).toBeGreaterThan(savesBeforeSubmit);
    await submit;
    expect(log.some((s) => s.phase === 'evaluating' && s.pendingAttempt !== null)).toBe(true);
    expect(last().phase).toBe('feedback');
    expect(last().pendingAttempt).toBeNull();
    expect(last().attemptCount).toBe(1);

    await h.run(600 * SECOND);
    expect(last().status).toBe('completed');
    expect(last().activeMs).toBe(600 * SECOND);
    expect(last().completedAt).not.toBeNull();
  });

  it('checkpoints every 5 active seconds while running, and not while paused', async () => {
    const h = createHarness();
    await h.start();
    const log = h.repository.saveLog;
    const base = log.length;
    await h.advance(12 * SECOND);
    const checkpoints = log.slice(base).map((s) => s.activeMs);
    expect(checkpoints).toEqual([5 * SECOND, 10 * SECOND]);

    h.send({ type: 'PAUSE' });
    const pausedSaves = log.length;
    await h.advance(60 * SECOND);
    expect(log.length).toBe(pausedSaves);
  });

  it('reports a rejected save without stopping the activity', async () => {
    const errors: unknown[] = [];
    const h = createHarness({ onPersistError: (e) => errors.push(e) });
    h.repository.failNextSaves = 1;
    await h.start();
    expect(errors).toHaveLength(1);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    await h.advance(10 * SECOND);
    expect(h.elapsed()).toBe(10 * SECOND);
  });
});
