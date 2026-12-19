import type { ActivitySession, Attempt, Exercise } from '@nubo/shared-types';

/**
 * Monotonic time source plus timers. The same object is given to XState so
 * delayed transitions and elapsed-time reads use one clock.
 */
export interface EngineClock {
  /** Monotonic milliseconds. Unaffected by changes to the device wall clock. */
  now(): number;
  setTimeout(fn: () => void, delayMs: number): unknown;
  clearTimeout(handle: unknown): void;
}

export interface ExerciseRequest {
  sessionId: string;
  /** Number of exercises already presented in this activity. */
  index: number;
}

/** Produces the next exercise. Real generators replace the stub in a later change. */
export interface ExerciseSource {
  next(request: ExerciseRequest): Promise<Exercise>;
}

export interface SessionRepository {
  saveSession(session: ActivitySession): Promise<void>;
  /** Idempotent: recording an id that already exists must succeed and change nothing. */
  recordAttempt(attempt: Attempt): Promise<void>;
  /** The unfinished or latest session, or null when none exists. */
  loadActive(): Promise<ActivitySession | null>;
}

export interface IdFactory {
  newId(): string;
}

export interface EngineDeps {
  clock: EngineClock;
  exerciseSource: ExerciseSource;
  repository: SessionRepository;
  ids: IdFactory;
  /** Wall-clock time for informational timestamps (not used for active time). */
  wallClock?: () => Date;
  /** Called when a fire-and-forget save is rejected. The adapter owns retries. */
  onPersistError?: (error: unknown) => void;
}

/** Length of one activity in active milliseconds. */
export const ACTIVITY_DURATION_MS = 600_000;

/** Maximum active time that may pass between two saves while running. */
export const CHECKPOINT_INTERVAL_MS = 5_000;
