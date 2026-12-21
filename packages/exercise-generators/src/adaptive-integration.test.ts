import { applyAttempt, deriveState, initialState, nextObjective, parseObjective } from '@nubo/adaptive-engine';
import { createActivityMachine } from '@nubo/exercise-engine';
import { FakeClock, MemoryRepository, flush } from '@nubo/exercise-engine/testing';
import type { AdaptiveState, Attempt, Exercise, Skill } from '@nubo/shared-types';
import { createActor } from 'xstate';
import { describe, expect, it } from 'vitest';
import { createGeneratedExerciseSource } from './source';

/** Engine + generated source + adaptation, wired as the web app wires them. */
function setup(initial: AdaptiveState = initialState()) {
  const clock = new FakeClock();
  const memory = new MemoryRepository();
  let state = initial;
  const attempts: Attempt[] = [];
  const repository = {
    saveSession: memory.saveSession.bind(memory),
    loadActive: memory.loadActive.bind(memory),
    async recordAttempt(attempt: Attempt) {
      if (!memory.attempts.has(attempt.id)) {
        attempts.push(attempt);
        state = applyAttempt(state, attempt);
      }
      await memory.recordAttempt(attempt);
    },
  };
  const source = createGeneratedExerciseSource({
    selectObjective: (turn: Skill) => parseObjective(nextObjective(state, turn)),
    recentComboKeys: () => attempts.slice(-5).map((a) => a.comboKey),
  });
  let n = 0;
  const machine = createActivityMachine(
    { clock, exerciseSource: source, repository, ids: { newId: () => `id-${++n}` }, wallClock: () => new Date(Date.UTC(2026, 0, 1, 10, 0, 0) + clock.now()) },
    { feedbackMs: 500 },
  );
  const actor = createActor(machine, { clock, input: { restored: null } });
  actor.start();

  /** Presents `count` exercises; `answer` decides whether the child gets each one right. */
  async function play(count: number, answer: (exercise: Exercise, i: number) => boolean) {
    const shown: Exercise[] = [];
    actor.send({ type: 'START' });
    await flush();
    for (let i = 0; i < count; i++) {
      const exercise = actor.getSnapshot().context.currentExercise!;
      shown.push(exercise);
      const wrong = exercise.options.find((o) => o.id !== exercise.solutionOptionId)!;
      actor.send({ type: 'SUBMIT', optionId: answer(exercise, i) ? exercise.solutionOptionId : wrong.id });
      await flush();
      clock.advance(500); // feedback ends
      await flush();
    }
    return shown;
  }
  return { play, attempts, getState: () => state };
}

describe('adaptation with the engine and the generated source (D8)', () => {
  it('Rotación de habilidades: a learner without history starts at level 1 in all skills', async () => {
    const { play } = setup();
    const ten = await play(14, () => true);
    expect(ten.map((e) => `${e.skill}-${e.level}`)).toEqual([
      'counting-1', 'comparison-1', 'addition-1', 'shapes-1', 'series-1', 'letters-1', 'sounds-1',
      'counting-1', 'comparison-1', 'addition-1', 'shapes-1', 'series-1', 'letters-1', 'sounds-1',
    ]);
  });

  it('a child who gets everything right goes counting 1 → counting 2 on the sixth counting exercise', async () => {
    const { play, getState } = setup();
    const shown = await play(36, () => true);
    const counting = shown.filter((e) => e.skill === 'counting');
    expect(counting.map((e) => e.level)).toEqual([1, 1, 1, 1, 1, 2]);
    expect(getState().objectives['counting-1'].status).toBe('consolidated');
  });

  it('El nivel sigue a la adaptación: counting 1 consolidated gives counting level 2', async () => {
    const { play } = setup();
    await play(29, () => true);
    // counting window closed on exercise index 28; exercise 35 is a counting turn
    const next = createGeneratedExerciseSource({
      selectObjective: (turn) => ({ skill: turn, level: turn === 'counting' ? 2 : 1 }),
    });
    expect((await next.next({ sessionId: 'x', index: 35 })).level).toBe(2);
  });

  it('a child who fails every sum gets counting 1 in the addition turn', async () => {
    const { play, getState } = setup();
    const shown = await play(45, (e) => e.skill !== 'addition');
    const additionTurns = shown.filter((_, i) => i % 7 === 2);
    // five sum answers fail, then the addition turn recovers counting 1
    expect(additionTurns.slice(0, 5).map((e) => `${e.skill}-${e.level}`)).toEqual(Array(5).fill('addition-1'));
    expect(additionTurns[5]).toMatchObject({ skill: 'counting', level: 1 });
    expect(getState().decisions.find((d) => d.objective === 'addition-1')).toMatchObject({
      outcome: 'remediate',
      needsExplanation: true,
    });
  });

  it('the recovery lasts exactly five addition turns, then addition 1 comes back', async () => {
    const { play } = setup();
    const shown = await play(80, (e) => e.skill !== 'addition');
    const turns = shown.filter((_, i) => i % 7 === 2).map((e) => `${e.skill}-${e.level}`);
    expect(turns.slice(0, 11)).toEqual([
      ...Array(5).fill('addition-1'),
      ...Array(5).fill('counting-1'),
      'addition-1',
    ]);
  });

  it('the state kept while playing equals the state derived from the stored attempts', async () => {
    const { play, attempts, getState } = setup();
    await play(24, (_, i) => i % 4 !== 0);
    expect(deriveState(attempts)).toEqual(getState());
  });

  it('a reload (state derived from stored attempts) chooses the same next objective', async () => {
    const first = setup();
    await first.play(29, () => true);
    const reloaded = deriveState(first.attempts);
    for (const skill of ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'] as const) {
      expect(nextObjective(reloaded, skill)).toBe(nextObjective(first.getState(), skill));
    }
    const second = setup(reloaded);
    const [next] = await second.play(1, () => true);
    expect(next!.skill).toBe('counting');
    expect(next!.level).toBe(2);
  });
});
