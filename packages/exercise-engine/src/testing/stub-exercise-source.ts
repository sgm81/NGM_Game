import type { Exercise, ExerciseExposure } from '@nubo/shared-types';
import type { EngineClock, ExerciseRequest, ExerciseSource } from '../ports';
import { buildStubExercise } from '../stub-exercise';

export { buildStubExercise };

/** Stub source whose load time can be delayed to test the blocking-load rule. */
export class StubExerciseSource implements ExerciseSource {
  loadDelayMs = 0;
  /** Exposure given to every exercise (visible by default). */
  exposure: ExerciseExposure | null = null;
  requests: ExerciseRequest[] = [];

  constructor(private readonly clock?: EngineClock) {}

  next(request: ExerciseRequest): Promise<Exercise> {
    this.requests.push(request);
    const base = buildStubExercise(request.sessionId, request.index);
    const exercise = this.exposure ? { ...base, exposure: this.exposure } : base;
    if (this.loadDelayMs <= 0 || !this.clock) return Promise.resolve(exercise);
    const clock = this.clock;
    return new Promise((resolve) => {
      clock.setTimeout(() => resolve(exercise), this.loadDelayMs);
    });
  }
}
