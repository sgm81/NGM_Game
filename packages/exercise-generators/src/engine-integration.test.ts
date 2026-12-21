import { createActivityMachine, ACTIVITY_DURATION_MS } from '@nubo/exercise-engine';
import { FakeClock, MemoryRepository, flush } from '@nubo/exercise-engine/testing';
import type { ActivitySession } from '@nubo/shared-types';
import { createActor } from 'xstate';
import { describe, expect, it } from 'vitest';
import { createGeneratedExerciseSource } from './source';
import { validateExercise } from './validate';

function setup(repository = new MemoryRepository(), clock = new FakeClock(), restored: ActivitySession | null = null) {
  let n = 0;
  const machine = createActivityMachine(
    {
      clock,
      exerciseSource: createGeneratedExerciseSource(),
      repository,
      ids: { newId: () => `id-${++n}` },
    },
    { feedbackMs: 500 },
  );
  const actor = createActor(machine, { clock, input: { restored } });
  actor.start();
  return { clock, repository, actor };
}

describe('generated source with the activity engine', () => {
  it('a simulated 600 s activity presents exercises of the seven skills', async () => {
    const { clock, actor } = setup();
    const skills = new Set<string>();
    const seen: string[] = [];
    actor.send({ type: 'START' });
    await flush();
    // Half a second at a time (like the engine's own harness), answering every 3 s.
    for (let t = 0; t < ACTIVITY_DURATION_MS + 60_000 && actor.getSnapshot().status !== 'done'; t += 500) {
      const snapshot = actor.getSnapshot();
      const exercise = snapshot.context.currentExercise;
      if (exercise && snapshot.matches({ running: 'presenting' }) && t % 3_000 === 0) {
        expect(validateExercise(exercise)).toEqual([]);
        skills.add(exercise.skill);
        seen.push(exercise.id);
        actor.send({ type: 'SUBMIT', optionId: exercise.solutionOptionId });
        await flush();
      }
      clock.advance(500);
      await flush();
    }
    expect(actor.getSnapshot().status).toBe('done');
    expect([...skills].sort()).toEqual(['addition', 'comparison', 'counting', 'letters', 'series', 'shapes', 'sounds']);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBeGreaterThan(10);
  });

  it('a reload returns the same pending exercise', async () => {
    const first = setup();
    first.actor.send({ type: 'START' });
    await flush();
    const pending = first.actor.getSnapshot().context.currentExercise!;
    first.clock.advance(7_000);
    await flush();
    const saved = await first.repository.loadActive();
    expect(saved?.currentExercise).toEqual(pending);
    first.actor.stop();

    const second = setup(first.repository, new FakeClock(), saved);
    second.actor.send({ type: 'RESUME' });
    await flush();
    expect(second.actor.getSnapshot().context.currentExercise).toEqual(pending);
  });
});
