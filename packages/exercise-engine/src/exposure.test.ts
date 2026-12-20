import type { Exercise, StimulusState } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { buildStubExercise } from './stub-exercise';
import {
  BRIEF_EXPOSURE_MS,
  attemptExposureOf,
  exposureLeftMs,
  hideStimulus,
  initialStimulus,
  showAgain,
  showingMsOf,
  stimulusShown,
} from './exposure';

const base = buildStubExercise('s', 0);
const brief: Exercise = { ...base, exposure: { mode: 'brief', durationMs: 4000 } };
const hidden: Exercise = { ...base, exposure: { mode: 'hidden', durationMs: 4000 } };

describe('Exposición del estímulo (puro)', () => {
  it('un ejercicio visible no tiene límite y siempre se ve', () => {
    expect(showingMsOf(base)).toBeNull();
    const state = initialStimulus(base, 1000);
    expect(exposureLeftMs(state, base, 50_000)).toBeNull();
    expect(stimulusShown(state, base)).toBe(true);
  });

  it('el tiempo que queda sale del tiempo activo', () => {
    const state = initialStimulus(brief, 10_000);
    expect(exposureLeftMs(state, brief, 10_000)).toBe(4000);
    expect(exposureLeftMs(state, brief, 11_500)).toBe(2500);
    // Con tiempo agotado (p. ej. tras recargar) no es negativo.
    expect(exposureLeftMs(state, brief, 99_000)).toBe(0);
  });

  it('sin duración usa la exposición breve por defecto', () => {
    expect(showingMsOf({ exposure: { mode: 'brief' } })).toBe(BRIEF_EXPOSURE_MS);
  });

  it('ocultar suma lo mostrado (como mucho la duración)', () => {
    const state = initialStimulus(brief, 0);
    const covered = hideStimulus(state, brief, 4000);
    expect(covered).toMatchObject({ showing: false, sinceMs: null, shownMs: 4000, showings: 1, replays: 0 });
    expect(hideStimulus(state, brief, 9000).shownMs).toBe(4000);
    expect(hideStimulus(covered, brief, 5000)).toBe(covered);
  });

  it('volver a ver cuenta una repetición y suma otra exhibición', () => {
    const covered = hideStimulus(initialStimulus(brief, 0), brief, 4000);
    const again = showAgain(covered, 6000);
    expect(again).toMatchObject({ showing: true, sinceMs: 6000, showings: 2, replays: 1 });
    // Con el estímulo a la vista no hace nada.
    expect(showAgain(again, 7000)).toBe(again);
  });

  it('revelar un estímulo oculto desde el principio no es una repetición', () => {
    const start = initialStimulus(hidden, 0);
    expect(start).toMatchObject({ showing: false, showings: 0 });
    const revealed = showAgain(start, 1000);
    expect(revealed).toMatchObject({ showing: true, showings: 1, replays: 0 });
    const second = showAgain(hideStimulus(revealed, hidden, 5000), 6000);
    expect(second.replays).toBe(1);
  });

  it('la exposición del intento: contestar tapado es sin apoyo', () => {
    const covered = hideStimulus(initialStimulus(brief, 0), brief, 4000);
    expect(attemptExposureOf(covered, brief, 9000)).toEqual({
      mode: 'brief',
      plannedMs: 4000,
      shownMs: 4000,
      shown: ['objects'],
      hidden: ['objects'],
      replays: 0,
      visualSupport: false,
    });
  });

  it('contestar durante la exhibición es con apoyo y suma lo visto', () => {
    const live: StimulusState = initialStimulus(brief, 1000);
    expect(attemptExposureOf(live, brief, 2500)).toMatchObject({ shownMs: 1500, hidden: [], visualSupport: true, replays: 0 });
  });

  it('con una repetición: dos exhibiciones y una ayuda', () => {
    const covered = hideStimulus(initialStimulus(brief, 0), brief, 4000);
    const again = showAgain(covered, 5000);
    expect(attemptExposureOf(again, brief, 6000)).toMatchObject({ shownMs: 5000, replays: 1, visualSupport: true });
  });

  it('un ejercicio visible: todo mostrado, nada oculto, con apoyo', () => {
    expect(attemptExposureOf(null, base, 0)).toEqual({
      mode: 'visible', plannedMs: null, shownMs: 0, shown: ['objects'], hidden: [], replays: 0, visualSupport: true,
    });
  });

  it('un estímulo oculto que nunca se vio: nada mostrado y todo oculto', () => {
    expect(attemptExposureOf(initialStimulus(hidden, 0), hidden, 3000)).toMatchObject({
      shown: [], hidden: ['objects'], visualSupport: false, shownMs: 0,
    });
  });
});
