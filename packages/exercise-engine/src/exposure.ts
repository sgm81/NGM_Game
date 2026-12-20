import type { AttemptExposure, Exercise, ExerciseExposure, StimulusState } from '@nubo/shared-types';

/*
 * Exposure of the stimulus (RF21, RF22). Everything is computed from the ACTIVE time of the activity,
 * so a pause, a hidden page or a reload stop and resume the exposure with no clock of its own.
 */

/** How long a showing lasts when an exercise does not say (and the length of the «mira y cuenta» exposure). */
export const BRIEF_EXPOSURE_MS = 4_000;

/** The exposure of an exercise; exercises saved before RF21 carry none and are visible. */
export function exposureOf(exercise: Pick<Exercise, 'exposure'> | null | undefined): ExerciseExposure {
  return exercise?.exposure ?? { mode: 'visible' };
}

/** Length of each showing of a brief or hidden stimulus; null for a visible one (it has no limit). */
export function showingMsOf(exercise: Pick<Exercise, 'exposure'>): number | null {
  const exposure = exposureOf(exercise);
  return exposure.mode === 'visible' ? null : (exposure.durationMs ?? BRIEF_EXPOSURE_MS);
}

/** State of the stimulus when the exercise is presented: on screen, except `hidden`, which starts covered. */
export function initialStimulus(exercise: Pick<Exercise, 'exposure'>, activeMs: number): StimulusState {
  if (exposureOf(exercise).mode === 'hidden') {
    return { showing: false, sinceMs: null, shownMs: 0, showings: 0, replays: 0 };
  }
  return { showing: true, sinceMs: activeMs, shownMs: 0, showings: 1, replays: 0 };
}

/** Time the current showing has been on screen at `activeMs` (0 while covered). */
function currentShowingMs(state: StimulusState, activeMs: number): number {
  return state.showing && state.sinceMs !== null ? Math.max(0, activeMs - state.sinceMs) : 0;
}

/**
 * Active time left before the stimulus is covered. `null` when there is no limit (visible exercise) or it
 * is already covered. Never negative: a reload after the time ran out gets 0 and covers at once.
 */
export function exposureLeftMs(state: StimulusState, exercise: Pick<Exercise, 'exposure'>, activeMs: number): number | null {
  const total = showingMsOf(exercise);
  if (total === null || !state.showing) return null;
  return Math.max(0, total - currentShowingMs(state, activeMs));
}

/** Closes the current showing, adding what it lasted (at most the planned length) to the time shown. */
export function closeShowing(state: StimulusState, exercise: Pick<Exercise, 'exposure'>, activeMs: number): StimulusState {
  if (!state.showing) return state;
  const total = showingMsOf(exercise);
  const lasted = currentShowingMs(state, activeMs);
  return { ...state, showing: false, sinceMs: null, shownMs: state.shownMs + (total === null ? lasted : Math.min(total, lasted)) };
}

/** Covers the stimulus (the time ran out). */
export const hideStimulus = closeShowing;

/**
 * The child asked to see it again. Showing a covered stimulus after it had been shown is a repetition: help.
 * Revealing one that was hidden from the start (never shown) is not. A stimulus already on screen is unchanged.
 */
export function showAgain(state: StimulusState, activeMs: number): StimulusState {
  if (state.showing) return state;
  return {
    ...state,
    showing: true,
    sinceMs: activeMs,
    showings: state.showings + 1,
    replays: state.showings >= 1 ? state.replays + 1 : state.replays,
  };
}

/** Whether the stimulus is on screen. A visible exercise always is. */
export function stimulusShown(state: StimulusState | null | undefined, exercise: Pick<Exercise, 'exposure'>): boolean {
  return exposureOf(exercise).mode === 'visible' || (state ?? initialStimulus(exercise, 0)).showing;
}

/** What an attempt records, taken at the moment of answering (before closing the current showing). */
export function attemptExposureOf(
  state: StimulusState | null | undefined,
  exercise: Pick<Exercise, 'exposure'>,
  activeMs: number,
): AttemptExposure {
  const exposure = exposureOf(exercise);
  const live = state ?? initialStimulus(exercise, activeMs);
  const supported = exposure.mode === 'visible' || live.showing;
  const closed = closeShowing(live, exercise, activeMs);
  const everShown = closed.showings > 0 || exposure.mode === 'visible';
  return {
    mode: exposure.mode,
    plannedMs: showingMsOf(exercise),
    shownMs: Math.round(closed.shownMs),
    shown: everShown ? ['objects'] : [],
    hidden: supported ? [] : ['objects'],
    replays: live.replays,
    visualSupport: supported,
  };
}
