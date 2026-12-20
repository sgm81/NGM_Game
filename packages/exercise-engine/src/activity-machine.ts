import type {
  ActivitySession,
  Attempt,
  AttemptResult,
  Exercise,
  ExercisePhase,
  SessionStatus,
} from '@nubo/shared-types';
import { assign, emit, fromCallback, fromPromise, setup } from 'xstate';
import { comboKeyOf, LOCAL_LEARNER_ID } from './combo-key';
import { ACTIVITY_DURATION_MS, CHECKPOINT_INTERVAL_MS, type EngineDeps } from './ports';

/*
 * State chart (see design.md D2-D4)
 *
 *   boot ─► idle ─START─► loading ─► running{presenting ─SUBMIT─► evaluating ─► feedback} ─► loading …
 *                                      │  ▲
 *                                      ▼  │ RESUME / PAGE_VISIBLE
 *                                 paused | hidden
 *   running ─time up─► completed (final, closes exactly once)
 *   boot ─restored completed─► restoredCompleted (final, never re-emits "closed")
 *
 * The active-time clock runs only while the state is inside `running`.
 */

export interface ActivityContext {
  sessionId: string;
  /** The activity was loaded from a saved session. */
  restored: boolean;
  startedAt: string;
  exercisesPresented: number;
  attemptCount: number;
  /** Active time accumulated by closed running segments. */
  activeMsBefore: number;
  /** Clock value when the current running segment began, or null when stopped. */
  segmentStartedAt: number | null;
  currentExercise: Exercise | null;
  /** Phase of the current exercise; kept while paused so resume returns to it. */
  phase: ExercisePhase | null;
  pendingAttempt: Attempt | null;
  /** Answer to the exercise being corrected; shown during feedback, not persisted. */
  lastAnswer: { optionId: string; result: AttemptResult } | null;
  unansweredExerciseIds: string[];
  /** The limit was reached while an answer was still being recorded. */
  timeUpPending: boolean;
  completedAt: string | null;
}

export type ActivityEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'PAGE_HIDDEN' }
  | { type: 'PAGE_VISIBLE' }
  | { type: 'SUBMIT'; optionId: string }
  | { type: 'NEXT' }
  | { type: 'RETRY' }
  | { type: 'CHECKPOINT' };

export interface ActivityInput {
  /** A saved session to continue. Restored activities start paused. */
  restored?: ActivitySession | null;
}

export interface ActivityMachineOptions {
  /** How long the correction stays on screen before the next exercise. */
  feedbackMs?: number;
  /** Active time after which the session closes. Defaults to the 10 minutes of an activity. */
  durationMs?: number;
  /**
   * Closes the session after the correction of this many answers (used by the initial assessment).
   * Defaults to no limit: an activity ends only with time.
   */
  maxExercises?: number;
}

export type ClosedEvent = { type: 'closed'; session: ActivitySession };

/** Raw active time at `now`, not capped at the limit. */
export function elapsedActiveMs(context: ActivityContext, now: number): number {
  const running = context.segmentStartedAt === null ? 0 : now - context.segmentStartedAt;
  return context.activeMsBefore + running;
}

export function remainingActiveMs(context: ActivityContext, now: number): number {
  return Math.max(0, ACTIVITY_DURATION_MS - elapsedActiveMs(context, now));
}

export function contextToSession(
  context: ActivityContext,
  status: SessionStatus,
  deps: Pick<EngineDeps, 'clock' | 'wallClock'>,
  durationMs: number = ACTIVITY_DURATION_MS,
): ActivitySession {
  const wall = deps.wallClock ?? (() => new Date());
  return {
    id: context.sessionId,
    status,
    activeMs: Math.min(durationMs, Math.round(elapsedActiveMs(context, deps.clock.now()))),
    currentExercise: context.currentExercise,
    phase: context.phase,
    exercisesPresented: context.exercisesPresented,
    attemptCount: context.attemptCount,
    pendingAttempt: context.pendingAttempt,
    unansweredExerciseIds: context.unansweredExerciseIds,
    startedAt: context.startedAt,
    updatedAt: wall().toISOString(),
    completedAt: context.completedAt,
  };
}

export function createActivityMachine(deps: EngineDeps, options: ActivityMachineOptions = {}) {
  const feedbackMs = options.feedbackMs ?? 1500;
  const durationMs = options.durationMs ?? ACTIVITY_DURATION_MS;
  const maxExercises = options.maxExercises ?? Number.POSITIVE_INFINITY;
  const wall = deps.wallClock ?? (() => new Date());

  const elapsed = (context: ActivityContext) => elapsedActiveMs(context, deps.clock.now());

  /** Fire-and-forget: the repository adapter is responsible for retrying. */
  const save = (session: ActivitySession): void => {
    deps.repository.saveSession(session).catch((error: unknown) => deps.onPersistError?.(error));
  };

  return setup({
    types: {
      context: {} as ActivityContext,
      events: {} as ActivityEvent,
      input: {} as ActivityInput,
      emitted: {} as ClosedEvent,
    },
    actors: {
      /** Emits CHECKPOINT every few active seconds while the state is `running`. */
      checkpointTicker: fromCallback(({ sendBack }) => {
        let handle: unknown;
        const schedule = () => {
          handle = deps.clock.setTimeout(() => {
            sendBack({ type: 'CHECKPOINT' });
            schedule();
          }, CHECKPOINT_INTERVAL_MS);
        };
        schedule();
        return () => deps.clock.clearTimeout(handle);
      }),
      loadExercise: fromPromise<Exercise, { sessionId: string; index: number }>(({ input }) =>
        deps.exerciseSource.next({ sessionId: input.sessionId, index: input.index }),
      ),
      recordAttempt: fromPromise<void, { attempt: Attempt | null }>(async ({ input }) => {
        if (input.attempt) await deps.repository.recordAttempt(input.attempt);
      }),
    },
    delays: {
      /** Active time left until the limit, evaluated when a state is entered. */
      remaining: ({ context }) => Math.max(0, durationMs - elapsed(context)),
      feedback: feedbackMs,
    },
    guards: {
      isRestoredCompleted: ({ context }) => context.restored && context.completedAt !== null,
      isRestored: ({ context }) => context.restored,
      canSubmit: ({ context, event }) =>
        event.type === 'SUBMIT' &&
        context.currentExercise !== null &&
        context.currentExercise.options.some((o) => o.id === event.optionId) &&
        elapsed(context) < durationMs,
      limitReachedOnSubmit: ({ context, event }) =>
        event.type === 'SUBMIT' && elapsed(context) >= durationMs,
      limitReached: ({ context }) =>
        context.timeUpPending || elapsed(context) >= durationMs,
      quotaReached: ({ context }) => context.attemptCount >= maxExercises,
      resumeToPresenting: ({ context }) => context.phase === 'presenting',
      resumeToEvaluating: ({ context }) => context.phase === 'evaluating',
      resumeToFeedback: ({ context }) => context.phase === 'feedback',
    },
    actions: {
      openSegment: assign({ segmentStartedAt: () => deps.clock.now() }),
      closeSegment: assign({
        activeMsBefore: ({ context }) => elapsed(context),
        segmentStartedAt: () => null,
      }),
      setPhasePresenting: assign({ phase: () => 'presenting' as const }),
      setPhaseEvaluating: assign({ phase: () => 'evaluating' as const }),
      setPhaseFeedback: assign({ phase: () => 'feedback' as const }),
      clearPhase: assign({ phase: () => null, currentExercise: () => null }),
      presentExercise: assign({
        currentExercise: (_, params: { exercise: Exercise }) => params.exercise,
        exercisesPresented: ({ context }) => context.exercisesPresented + 1,
        lastAnswer: () => null,
      }),
      createAttempt: assign(({ context, event }) => {
        if (event.type !== 'SUBMIT' || !context.currentExercise) return {};
        const exercise = context.currentExercise;
        const attempt: Attempt = {
          id: deps.ids.newId(),
          learnerId: LOCAL_LEARNER_ID,
          sessionId: context.sessionId,
          exerciseId: exercise.id,
          skill: exercise.skill,
          level: exercise.level,
          template: exercise.template,
          comboKey: comboKeyOf(exercise),
          answerOptionId: event.optionId,
          result: event.optionId === exercise.solutionOptionId ? 'correct' : 'incorrect',
          firstTryUnaided: true,
          order: context.attemptCount + 1,
          activeMsAtSubmit: Math.min(durationMs, Math.round(elapsed(context))),
          submittedAt: wall().toISOString(),
        };
        return {
          pendingAttempt: attempt,
          attemptCount: context.attemptCount + 1,
          lastAnswer: { optionId: attempt.answerOptionId, result: attempt.result },
        };
      }),
      clearPendingAttempt: assign({ pendingAttempt: () => null }),
      flagTimeUp: assign({ timeUpPending: () => true }),
      finalize: assign(({ context }) => ({
        // An exercise shown but never submitted stays unevaluated.
        unansweredExerciseIds:
          context.phase === 'presenting' && context.currentExercise
            ? [...context.unansweredExerciseIds, context.currentExercise.id]
            : context.unansweredExerciseIds,
        currentExercise: null,
        phase: null,
        activeMsBefore: Math.min(durationMs, context.activeMsBefore),
        completedAt: wall().toISOString(),
      })),
      persistInProgress: ({ context }) => save(contextToSession(context, 'in_progress', deps, durationMs)),
      persistPaused: ({ context }) => save(contextToSession(context, 'paused', deps, durationMs)),
      persistCompleted: ({ context }) => save(contextToSession(context, 'completed', deps, durationMs)),
      emitClosed: emit(({ context }) => ({
        type: 'closed' as const,
        session: contextToSession(context, 'completed', deps, durationMs),
      })),
    },
  }).createMachine({
    id: 'activity',
    context: ({ input }): ActivityContext => {
      const restored = input.restored ?? null;
      return {
        sessionId: restored?.id ?? deps.ids.newId(),
        restored: restored !== null,
        startedAt: restored?.startedAt ?? wall().toISOString(),
        exercisesPresented: restored?.exercisesPresented ?? 0,
        attemptCount: restored?.attemptCount ?? 0,
        activeMsBefore: restored?.activeMs ?? 0,
        segmentStartedAt: null,
        currentExercise: restored?.currentExercise ?? null,
        phase: restored?.phase ?? null,
        pendingAttempt: restored?.pendingAttempt ?? null,
        lastAnswer: null,
        unansweredExerciseIds: restored?.unansweredExerciseIds ?? [],
        timeUpPending: false,
        completedAt: restored?.completedAt ?? null,
      };
    },
    initial: 'boot',
    states: {
      boot: {
        always: [
          { guard: 'isRestoredCompleted', target: 'restoredCompleted' },
          { guard: 'isRestored', target: 'paused' },
          { target: 'idle' },
        ],
      },
      idle: { on: { START: 'loading' } },

      loading: {
        entry: ['clearPhase', 'persistInProgress'],
        invoke: {
          src: 'loadExercise',
          input: ({ context }) => ({
            sessionId: context.sessionId,
            index: context.exercisesPresented,
          }),
          onDone: {
            target: 'running.presenting',
            actions: {
              type: 'presentExercise',
              params: ({ event }) => ({ exercise: event.output }),
            },
          },
          onError: 'loadError',
        },
      },
      loadError: { on: { RETRY: 'loading' } },

      running: {
        entry: 'openSegment',
        exit: 'closeSegment',
        initial: 'presenting',
        invoke: { src: 'checkpointTicker' },
        on: {
          PAGE_HIDDEN: '#activity.hidden',
          CHECKPOINT: { actions: 'persistInProgress' },
        },
        states: {
          presenting: {
            entry: ['setPhasePresenting', 'persistInProgress'],
            on: {
              SUBMIT: [
                { guard: 'canSubmit', target: 'evaluating', actions: 'createAttempt' },
                { guard: 'limitReachedOnSubmit', target: '#activity.completed' },
              ],
              PAUSE: '#activity.paused',
            },
            after: { remaining: '#activity.completed' },
          },
          evaluating: {
            entry: ['setPhaseEvaluating', 'persistInProgress'],
            invoke: {
              src: 'recordAttempt',
              input: ({ context }) => ({ attempt: context.pendingAttempt }),
              // A rejected save is handled by the repository adapter (retry queue);
              // the engine never loses the answer, it only stops waiting for it.
              onDone: [
                {
                  guard: 'limitReached',
                  target: '#activity.completed',
                  actions: 'clearPendingAttempt',
                },
                { target: 'feedback', actions: 'clearPendingAttempt' },
              ],
              onError: [
                { guard: 'limitReached', target: '#activity.completed' },
                { target: 'feedback' },
              ],
            },
            // The limit passed while the answer was being recorded: finish
            // recording, count it, then close.
            after: { remaining: { actions: 'flagTimeUp' } },
          },
          feedback: {
            entry: ['setPhaseFeedback', 'persistInProgress'],
            on: {
              NEXT: [
                { guard: 'quotaReached', target: '#activity.completed' },
                { target: '#activity.loading' },
              ],
              PAUSE: '#activity.paused',
            },
            after: {
              feedback: [
                { guard: 'quotaReached', target: '#activity.completed' },
                { target: '#activity.loading' },
              ],
              remaining: '#activity.completed',
            },
          },
        },
      },

      paused: {
        entry: 'persistPaused',
        on: {
          RESUME: [
            { guard: 'resumeToPresenting', target: 'running.presenting' },
            { guard: 'resumeToEvaluating', target: 'running.evaluating' },
            { guard: 'resumeToFeedback', target: 'running.feedback' },
            { target: 'loading' },
          ],
        },
      },
      hidden: {
        entry: 'persistPaused',
        on: {
          PAGE_VISIBLE: [
            { guard: 'resumeToPresenting', target: 'running.presenting' },
            { guard: 'resumeToEvaluating', target: 'running.evaluating' },
            { guard: 'resumeToFeedback', target: 'running.feedback' },
            { target: 'loading' },
          ],
        },
      },

      completed: {
        type: 'final',
        entry: ['finalize', 'persistCompleted', 'emitClosed'],
      },
      restoredCompleted: { type: 'final' },
    },
  });
}

export type ActivityMachine = ReturnType<typeof createActivityMachine>;
