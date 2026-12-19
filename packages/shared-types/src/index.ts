/** Phase of the exercise currently shown in an activity. */
export type ExercisePhase = 'presenting' | 'evaluating' | 'feedback';

/** Lifecycle status of a persisted activity session. */
export type SessionStatus = 'in_progress' | 'paused' | 'completed';

export interface ExerciseOption {
  id: string;
  label: string;
}

/**
 * One generated exercise. Everything needed to show it again exactly as it was,
 * including the order of the options, so a reload restores the same variant.
 */
export interface Exercise {
  id: string;
  /** Template that produced the exercise (generators arrive in a later change). */
  template: string;
  version: number;
  seed: number;
  prompt: string;
  /** Options in the order they are displayed. */
  options: ExerciseOption[];
  /** Id of the single correct option, computed before the exercise is shown. */
  solutionOptionId: string;
}

export type AttemptResult = 'correct' | 'incorrect';

/**
 * One submitted answer. The id is created on the client when the child submits,
 * so a later sync can deduplicate attempts by id.
 */
export interface Attempt {
  id: string;
  sessionId: string;
  exerciseId: string;
  answerOptionId: string;
  result: AttemptResult;
  /** 1-based position of the attempt within the activity. */
  order: number;
  /** Active time elapsed when the child submitted, in milliseconds. */
  activeMsAtSubmit: number;
  /** Wall-clock submission time, ISO 8601. Informational only. */
  submittedAt: string;
}

/** Persisted state of one practice activity. */
export interface ActivitySession {
  id: string;
  status: SessionStatus;
  /** Accumulated active time in milliseconds. */
  activeMs: number;
  /** Exercise shown or pending, or null before the first one is ready and after closing. */
  currentExercise: Exercise | null;
  phase: ExercisePhase | null;
  /** Number of exercises presented so far, used to request the next one. */
  exercisesPresented: number;
  attemptCount: number;
  /**
   * Attempt created at submit time and not yet confirmed as stored. After a
   * reload it is recorded again; recording is idempotent by id.
   */
  pendingAttempt: Attempt | null;
  /** Exercises left unanswered when the activity closed (not evaluated). */
  unansweredExerciseIds: string[];
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}
