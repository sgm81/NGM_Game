import type { ActivitySession } from '@nubo/shared-types';
import { createActor } from 'xstate';
import {
  createActivityMachine,
  elapsedActiveMs,
  type ActivityMachineOptions,
  type ClosedEvent,
} from '../activity-machine';
import type { SessionRepository } from '../ports';
import { FakeClock } from './fake-clock';
import { MemoryRepository } from './memory-repository';
import { StubExerciseSource } from './stub-exercise-source';

export interface HarnessOptions extends ActivityMachineOptions {
  repository?: (clock: FakeClock) => SessionRepository & MemoryRepository;
  /** Reuse an existing repository, e.g. to simulate a reload. */
  repositoryInstance?: MemoryRepository;
  restored?: ActivitySession | null;
  clock?: FakeClock;
  source?: StubExerciseSource;
  onPersistError?: (error: unknown) => void;
}

/** Lets promise-based actors settle without moving the fake clock. */
export async function flush(): Promise<void> {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

/** Wires the machine to a fake clock, in-memory repository and stub source. */
export function createHarness(options: HarnessOptions = {}) {
  const clock = options.clock ?? new FakeClock();
  const repository =
    options.repositoryInstance ??
    (options.repository ? options.repository(clock) : new MemoryRepository());
  const source = options.source ?? new StubExerciseSource(clock);
  let idCounter = 0;
  let wallNow = new Date('2026-01-01T10:00:00.000Z');
  const machine = createActivityMachine(
    {
      clock,
      exerciseSource: source,
      repository,
      ids: { newId: () => `id-${++idCounter}` },
      wallClock: () => wallNow,
      onPersistError: options.onPersistError,
    },
    { feedbackMs: options.feedbackMs, durationMs: options.durationMs, maxExercises: options.maxExercises },
  );
  const actor = createActor(machine, {
    clock,
    input: { restored: options.restored ?? null },
  });
  const closed: ClosedEvent[] = [];
  actor.on('closed', (event) => closed.push(event));
  actor.start();

  const harness = {
    clock,
    repository,
    source,
    actor,
    closed,
    setWallTime: (date: Date) => {
      wallNow = date;
    },
    context: () => actor.getSnapshot().context,
    elapsed: () => elapsedActiveMs(actor.getSnapshot().context, clock.now()),
    matches: (value: Parameters<ReturnType<typeof actor.getSnapshot>['matches']>[0]) =>
      actor.getSnapshot().matches(value),
    isDone: () => actor.getSnapshot().status === 'done',
    /** Moves time and lets promises settle. */
    async advance(ms: number): Promise<void> {
      clock.advance(ms);
      await flush();
    },
    /** Like advance, in small steps so loads and saves settle between them. */
    async run(ms: number, stepMs = 500): Promise<void> {
      for (let left = ms; left > 0; left -= stepMs) {
        clock.advance(Math.min(stepMs, left));
        await flush();
      }
    },
    send: actor.send.bind(actor),
    /** START and wait until the first exercise is on screen. */
    async start(): Promise<void> {
      actor.send({ type: 'START' });
      await flush();
    },
    /** Submit the correct answer for the pending exercise. */
    async submitCorrect(): Promise<void> {
      const exercise = actor.getSnapshot().context.currentExercise;
      if (!exercise) throw new Error('no pending exercise');
      actor.send({ type: 'SUBMIT', optionId: exercise.solutionOptionId });
      await flush();
    },
    async submitWrong(): Promise<void> {
      const exercise = actor.getSnapshot().context.currentExercise;
      if (!exercise) throw new Error('no pending exercise');
      const wrong = exercise.options.find((o) => o.id !== exercise.solutionOptionId)!;
      actor.send({ type: 'SUBMIT', optionId: wrong.id });
      await flush();
    },
  };
  return harness;
}

export type Harness = ReturnType<typeof createHarness>;
