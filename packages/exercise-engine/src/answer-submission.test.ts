import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { buildStubExercise, createHarness, type Harness, MemoryRepository } from './testing';
import type { ExerciseSource } from './ports';

const SECOND = 1000;

async function reload(previous: Harness): Promise<Harness> {
  const saved = await previous.repository.loadActive();
  return createHarness({ restored: saved, repositoryInstance: previous.repository });
}

const keypadSource: ExerciseSource = {
  next: async ({ sessionId, index }) => ({ ...buildStubExercise(sessionId, index), answerMode: 'keypad' }) as Exercise,
};

describe('Choosing is not sending', () => {
  it('changing the selection records nothing, keeps the phase and the clock running', async () => {
    const h = createHarness();
    await h.start();
    const [a, b] = h.context().currentExercise!.options;
    h.send({ type: 'SELECT', optionId: a!.id });
    await h.advance(3 * SECOND);
    h.send({ type: 'SELECT', optionId: b!.id });
    await h.advance(3 * SECOND);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.context().selection).toBe(b!.id);
    expect(h.repository.attempts.size).toBe(0);
    expect(h.context().attemptCount).toBe(0);
    expect(h.elapsed()).toBe(6 * SECOND);
  });

  it('confirming after changing the selection records one attempt with the last choice', async () => {
    const h = createHarness();
    await h.start();
    const exercise = h.context().currentExercise!;
    const wrong = exercise.options.find((o) => o.id !== exercise.solutionOptionId)!;
    h.send({ type: 'SELECT', optionId: wrong.id });
    h.send({ type: 'SELECT', optionId: exercise.solutionOptionId });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect(h.repository.attempts.size).toBe(1);
    const attempt = [...h.repository.attempts.values()][0]!;
    expect(attempt.answerOptionId).toBe(exercise.solutionOptionId);
    expect(attempt.result).toBe('correct');
    expect(h.context().selection).toBeNull();
  });

  it('a double confirmation creates a single attempt', async () => {
    const h = createHarness({ feedbackMs: SECOND });
    await h.start();
    const exercise = h.context().currentExercise!;
    h.send({ type: 'SELECT', optionId: exercise.solutionOptionId });
    h.send({ type: 'CONFIRM' });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect(h.repository.attempts.size).toBe(1);
    expect(h.context().attemptCount).toBe(1);
  });

  it('confirming without a selection is ignored', async () => {
    const h = createHarness();
    await h.start();
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.repository.attempts.size).toBe(0);
  });

  it('clearing the selection leaves nothing to confirm', async () => {
    const h = createHarness();
    await h.start();
    h.send({ type: 'SELECT', optionId: h.context().currentExercise!.options[0]!.id });
    h.send({ type: 'CLEAR_SELECTION' });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect(h.context().selection).toBeNull();
    expect(h.repository.attempts.size).toBe(0);
  });

  it('ignores a selection that is not an option of the exercise', async () => {
    const h = createHarness();
    await h.start();
    h.send({ type: 'SELECT', optionId: 'n99' });
    h.send({ type: 'SELECT', optionId: 'left' });
    expect(h.context().selection).toBeNull();
  });

  it('SUBMIT still selects and confirms in one step', async () => {
    const h = createHarness();
    await h.start();
    await h.submitCorrect();
    expect(h.repository.attempts.size).toBe(1);
  });

  it('a new exercise starts with no selection', async () => {
    const h = createHarness({ feedbackMs: SECOND });
    await h.start();
    h.send({ type: 'SELECT', optionId: h.context().currentExercise!.solutionOptionId });
    h.send({ type: 'CONFIRM' });
    await h.run(SECOND + 500, 100);
    expect(h.matches({ running: 'presenting' })).toBe(true);
    expect(h.context().selection).toBeNull();
  });
});

describe('Keypad answers', () => {
  it('accepts a typed number up to two digits, even outside the options, and records it', async () => {
    const h = createHarness({ source: Object.assign(createHarness().source, { next: keypadSource.next }) });
    await h.start();
    const exercise = h.context().currentExercise!;
    expect(exercise.answerMode).toBe('keypad');
    h.send({ type: 'SELECT', optionId: 'n12' });
    expect(h.context().selection).toBe('n12');
    h.send({ type: 'SELECT', optionId: 'n123' });
    expect(h.context().selection).toBe('n12');
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    const attempt = [...h.repository.attempts.values()][0]!;
    expect(attempt.answerOptionId).toBe('n12');
    expect(attempt.result).toBe('incorrect');
  });

  it('a typed solution is correct', async () => {
    const h = createHarness({ source: Object.assign(createHarness().source, { next: keypadSource.next }) });
    await h.start();
    h.send({ type: 'SELECT', optionId: h.context().currentExercise!.solutionOptionId });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect([...h.repository.attempts.values()][0]!.result).toBe('correct');
  });
});

describe('Keypad typing', () => {
  const keypadHarness = () => createHarness({ source: Object.assign(createHarness().source, { next: keypadSource.next }) });

  it('types digits, deletes, and caps at two digits', async () => {
    const h = keypadHarness();
    await h.start();
    h.send({ type: 'TYPE_DIGIT', digit: 1 });
    h.send({ type: 'TYPE_DIGIT', digit: 2 });
    expect(h.context().selection).toBe('n12');
    h.send({ type: 'TYPE_DIGIT', digit: 3 });
    expect(h.context().selection).toBe('n12');
    h.send({ type: 'DELETE_DIGIT' });
    expect(h.context().selection).toBe('n1');
    h.send({ type: 'DELETE_DIGIT' });
    h.send({ type: 'DELETE_DIGIT' });
    expect(h.context().selection).toBeNull();
  });

  it('writes 7, deletes it, writes 8 and confirms: the attempt carries 8', async () => {
    const h = keypadHarness();
    await h.start();
    h.send({ type: 'TYPE_DIGIT', digit: 7 });
    h.send({ type: 'DELETE_DIGIT' });
    h.send({ type: 'TYPE_DIGIT', digit: 8 });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect([...h.repository.attempts.values()][0]!.answerOptionId).toBe('n8');
  });

  it('ignores the keys on an exercise answered with options', async () => {
    const h = createHarness();
    await h.start();
    h.send({ type: 'TYPE_DIGIT', digit: 1 });
    expect(h.context().selection).toBeNull();
  });

  it('the typed number is saved and restored after a reload', async () => {
    const h = keypadHarness();
    await h.start();
    h.send({ type: 'TYPE_DIGIT', digit: 4 });
    h.send({ type: 'TYPE_DIGIT', digit: 2 });
    await h.advance(0);
    const h2 = await reload(h);
    expect(h2.context().selection).toBe('n42');
  });
});

describe('Selection at the time limit', () => {
  it('an unconfirmed selection does not count and the exercise stays unanswered', async () => {
    const h = createHarness({ durationMs: 10 * SECOND });
    await h.start();
    const exercise = h.context().currentExercise!;
    h.send({ type: 'SELECT', optionId: exercise.solutionOptionId });
    await h.advance(10 * SECOND);
    expect(h.isDone()).toBe(true);
    expect(h.repository.attempts.size).toBe(0);
    const saved = await h.repository.loadActive();
    expect(saved!.unansweredExerciseIds).toEqual([exercise.id]);
    expect(saved!.selection ?? null).toBeNull();
  });

  it('selecting or confirming after the close is ignored', async () => {
    const h = createHarness({ durationMs: 10 * SECOND });
    await h.start();
    await h.advance(10 * SECOND);
    h.send({ type: 'SELECT', optionId: 'n1' });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    expect(h.repository.attempts.size).toBe(0);
  });
});

describe('Selection is saved with the session', () => {
  it('reload restores the selection and records no attempt', async () => {
    const h = createHarness();
    await h.start();
    const exercise = h.context().currentExercise!;
    h.send({ type: 'SELECT', optionId: exercise.options[1]!.id });
    await h.advance(0);
    expect((await h.repository.loadActive())!.selection).toBe(exercise.options[1]!.id);

    const h2 = await reload(h);
    h2.send({ type: 'RESUME' });
    await h2.advance(0);
    expect(h2.context().currentExercise).toEqual(exercise);
    expect(h2.context().selection).toBe(exercise.options[1]!.id);
    expect(h2.repository.attempts.size).toBe(0);
    h2.send({ type: 'CONFIRM' });
    await h2.advance(0);
    expect(h2.repository.attempts.size).toBe(1);
  });

  it('reload after confirming does not repeat the attempt', async () => {
    const h = createHarness({ feedbackMs: 5 * SECOND });
    await h.start();
    h.send({ type: 'SELECT', optionId: h.context().currentExercise!.solutionOptionId });
    h.send({ type: 'CONFIRM' });
    await h.advance(0);
    const h2 = await reload(h);
    h2.send({ type: 'RESUME' });
    await h2.advance(0);
    expect(h2.context().selection).toBeNull();
    expect(h2.repository.attempts.size).toBe(1);
  });

  it('pause and resume keep the selection', async () => {
    const h = createHarness();
    await h.start();
    const id = h.context().currentExercise!.options[2]!.id;
    h.send({ type: 'SELECT', optionId: id });
    h.send({ type: 'PAUSE' });
    await h.advance(2 * SECOND);
    h.send({ type: 'RESUME' });
    await h.advance(0);
    expect(h.context().selection).toBe(id);
  });

  it('a session saved before the selection existed restores with none', async () => {
    const h = createHarness();
    await h.start();
    const saved = structuredClone((await h.repository.loadActive())!);
    delete (saved as { selection?: unknown }).selection;
    const h2 = createHarness({ restored: saved, repositoryInstance: new MemoryRepository() });
    expect(h2.context().selection).toBeNull();
  });
});
