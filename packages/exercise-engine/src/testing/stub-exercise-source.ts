import type { Exercise } from '@nubo/shared-types';
import type { EngineClock, ExerciseRequest, ExerciseSource } from '../ports';
import { buildStubExercise } from '../stub-exercise';

export { buildStubExercise };

/** Stub source whose load time can be delayed to test the blocking-load rule. */
export class StubExerciseSource implements ExerciseSource {
  loadDelayMs = 0;
  requests: ExerciseRequest[] = [];

  constructor(private readonly clock?: EngineClock) {}

  next(request: ExerciseRequest): Promise<Exercise> {
    this.requests.push(request);
    const exercise = buildStubExercise(request.sessionId, request.index);
    if (this.loadDelayMs <= 0 || !this.clock) return Promise.resolve(exercise);
    const clock = this.clock;
    return new Promise((resolve) => {
      clock.setTimeout(() => resolve(exercise), this.loadDelayMs);
    });
  }
}
