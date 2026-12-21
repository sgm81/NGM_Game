import { deriveState } from '@nubo/adaptive-engine';
import { createActivityMachine, type EngineClock } from '@nubo/exercise-engine';
import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { createActor } from 'xstate';
import { InMemoryAssessmentRepository } from '../storage/assessment-repository';
import { InMemoryRepository } from '../storage/memory-fallback';
import { createAdaptiveRuntime, loadAdaptiveHistory } from './adaptive-runtime';
import { createAssessmentRuntime } from './assessment-runtime';

const SKILLS = ['counting', 'comparison', 'addition'] as const;

function setup() {
  const practice = new InMemoryRepository();
  const store = new InMemoryAssessmentRepository(practice);
  return { practice, store, runtime: createAssessmentRuntime(store, { attempts: [] }) };
}

/** Plays the assessment through the real machine, answering with the given policy, and returns the exercises seen. */
async function playAll(answer: (exercise: Exercise, index: number) => boolean) {
  const { practice, store, runtime } = setup();
  let now = 0;
  const timers: Array<{ at: number; fn: () => void }> = [];
  const clock: EngineClock = {
    now: () => now,
    setTimeout: (fn, ms) => {
      const t = { at: now + ms, fn };
      timers.push(t);
      return t;
    },
    clearTimeout: (h) => {
      const i = timers.indexOf(h as never);
      if (i >= 0) timers.splice(i, 1);
    },
  };
  const settle = async () => {
    for (let i = 0; i < 30; i++) await Promise.resolve();
  };
  const advance = async (ms: number) => {
    const target = now + ms;
    for (;;) {
      timers.sort((a, b) => a.at - b.at);
      const next = timers[0];
      if (!next || next.at > target) break;
      timers.shift();
      now = next.at;
      next.fn();
      await settle();
    }
    now = target;
    await settle();
  };
  let ids = 0;
  const machine = createActivityMachine(
    { clock, exerciseSource: runtime.exerciseSource, repository: runtime.repository, ids: { newId: () => `id-${++ids}` } },
    { maxExercises: 9, durationMs: 15 * 60_000, feedbackMs: 1000 },
  );
  const actor = createActor(machine, { clock, input: { restored: null } });
  actor.start();
  actor.send({ type: 'START' });
  await settle();
  const seen: Exercise[] = [];
  while (actor.getSnapshot().status !== 'done' && seen.length < 12) {
    const exercise = actor.getSnapshot().context.currentExercise!;
    seen.push(exercise);
    const wrong = exercise.options.find((o) => o.id !== exercise.solutionOptionId)!;
    actor.send({ type: 'SUBMIT', optionId: answer(exercise, seen.length - 1) ? exercise.solutionOptionId : wrong.id });
    await settle();
    await advance(1000);
  }
  return { practice, store, runtime, seen, actor };
}

describe('assessment runtime (RF04)', () => {
  it('Nueve ejercicios alternados: 9 exercises, skills in turn, level 1 first', async () => {
    const { seen, actor } = await playAll(() => true);
    expect(actor.getSnapshot().status).toBe('done');
    expect(seen.map((e) => e.skill)).toEqual([...SKILLS, ...SKILLS, ...SKILLS]);
    expect(seen.slice(0, 3).map((e) => e.level)).toEqual([1, 1, 1]);
    expect(seen.slice(3, 9).map((e) => e.level)).toEqual([2, 2, 2, 2, 2, 2]);
  });

  it('El diagnóstico nunca es breve: todos sus ejercicios, también los de nivel 2, son visibles (RF21)', async () => {
    const { seen } = await playAll(() => true);
    expect(seen.some((e) => e.level === 2 && e.skill === 'counting')).toBe(true);
    expect(seen.every((e) => e.exposure.mode === 'visible')).toBe(true);
  });

  it('a skill with a miss stays at level 1 for the rest of the staircase', async () => {
    const { seen } = await playAll((e) => !(e.skill === 'comparison' && e.level === 1));
    const comparison = seen.filter((e) => e.skill === 'comparison');
    expect(comparison.map((e) => e.level)).toEqual([1, 1, 1]);
    expect(seen.filter((e) => e.skill === 'counting').map((e) => e.level)).toEqual([1, 2, 2]);
  });

  it('keeps the answers apart from practice and stores the placed progress when it completes', async () => {
    const { practice, store, runtime } = await playAll((e) => e.skill !== 'addition');
    expect(await practice.loadAttempts('local')).toEqual([]);
    expect(await store.loadAttempts('local')).toHaveLength(9);
    const progress = await practice.loadProgress('local');
    expect(progress?.skills.counting.target).toBe('counting-2');
    expect(progress?.skills.addition.target).toBe('addition-1');
    expect(progress?.decisions.map((d) => d.outcome)).toEqual(['place', 'place', 'place']);
    expect(runtime.answers()).toHaveLength(9);
    // Shapes are left to the practice: no question, no placement, they start at level 1.
    expect(runtime.answers().some((a) => a.skill === 'shapes')).toBe(false);
    expect(progress?.decisions.some((d) => d.objective.startsWith('shapes'))).toBe(false);
    expect(progress?.skills.shapes.target).toBe('shapes-1');
  });

  it('La práctica empieza donde se colocó, también tras recargar', async () => {
    const { practice, store } = await playAll((e) => e.skill !== 'comparison');
    // «Reload»: practice history is built again from storage.
    const history = await loadAdaptiveHistory(practice, undefined, store);
    expect(history.assessment).toHaveLength(9);
    const runtime = createAdaptiveRuntime(practice, history);
    const first = await Promise.all([0, 1, 2].map((index) => runtime.exerciseSource.next({ sessionId: 'practice', index })));
    expect(first.map((e) => `${e.skill}-${e.level}`)).toEqual(['counting-2', 'comparison-1', 'addition-2']);
    // Practice answers still do not include the diagnostic ones.
    expect(Object.values(runtime.getState().objectives).every((o) => o.answered === 0)).toBe(true);
  });

  it('an unfinished assessment places nothing', async () => {
    const practice = new InMemoryRepository();
    const store = new InMemoryAssessmentRepository(practice);
    await store.saveSession({
      id: 'dx', status: 'paused', activeMs: 0, currentExercise: null, phase: null, exercisesPresented: 0,
      attemptCount: 0, pendingAttempt: null, unansweredExerciseIds: [], startedAt: 'x', updatedAt: 'x', completedAt: null,
    });
    const history = await loadAdaptiveHistory(practice, undefined, store);
    expect(history.assessment).toEqual([]);
    expect(history.state).toEqual(deriveState([]));
  });

  it('Recalcular da lo mismo: placement from the stored answers equals the stored progress', async () => {
    const { practice, store } = await playAll((e) => e.level === 1 || e.skill === 'counting');
    const history = await loadAdaptiveHistory(practice, undefined, store);
    const stored = await practice.loadProgress('local');
    expect(stored?.decisions).toEqual(history.state.decisions);
    const again = await loadAdaptiveHistory(practice, undefined, store);
    expect(again.state).toEqual(history.state);
  });
});
