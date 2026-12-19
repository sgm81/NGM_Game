export { FakeClock } from './fake-clock';
export { MemoryRepository } from './memory-repository';
export { StubExerciseSource, buildStubExercise } from './stub-exercise-source';

let counter = 0;
/** Sequential ids for readable, deterministic tests. */
export const sequentialIds = { newId: () => `id-${++counter}` };
export function resetSequentialIds(): void {
  counter = 0;
}
export { createHarness, flush, type Harness, type HarnessOptions } from './harness';
