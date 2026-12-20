import type { Exercise } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { ACTIVITY_DURATION_MS } from './ports';
import { createHarness, MemoryRepository, type Harness } from './testing';

const SECOND = 1000;
const BRIEF = { mode: 'brief' as const, durationMs: 4000 };

async function briefHarness(options: Parameters<typeof createHarness>[0] = {}) {
  const h = createHarness({ feedbackMs: SECOND, ...options });
  h.source.exposure = BRIEF;
  await h.start();
  return h;
}

/** Simulates closing the page and opening it again on the same device. */
async function reload(previous: Harness): Promise<Harness> {
  const saved = await previous.repository.loadActive();
  return createHarness({ restored: saved, repositoryInstance: previous.repository, feedbackMs: SECOND });
}

const covered = (h: Harness) => h.matches({ running: { presenting: 'covered' } });
const showing = (h: Harness) => h.matches({ running: { presenting: 'brief' } });
const lastAttempt = (h: Harness) => [...h.repository.attempts.values()].at(-1)!;

describe('Estímulo breve (RF21)', () => {
  it('se ve al presentarse y se tapa a los 4 s', async () => {
    const h = await briefHarness();
    expect(showing(h)).toBe(true);
    await h.advance(3999);
    expect(showing(h)).toBe(true);
    await h.advance(1);
    expect(covered(h)).toBe(true);
    expect(h.context().stimulus).toMatchObject({ showing: false, shownMs: 4000, replays: 0 });
  });

  it('un ejercicio visible no cambia nada', async () => {
    const h = createHarness();
    await h.start();
    expect(h.matches({ running: { presenting: 'shown' } })).toBe(true);
    await h.advance(30 * SECOND);
    expect(h.matches({ running: { presenting: 'shown' } })).toBe(true);
    h.send({ type: 'SHOW_AGAIN' });
    expect(h.context().stimulus?.replays).toBe(0);
    await h.submitCorrect();
    expect(lastAttempt(h)).toMatchObject({ firstTryUnaided: true, exposure: { mode: 'visible', visualSupport: true, replays: 0 } });
  });

  it('contestar tapado queda como sin apoyo visual y con lo oculto', async () => {
    const h = await briefHarness();
    await h.advance(6 * SECOND);
    await h.submitCorrect();
    expect(lastAttempt(h)).toMatchObject({
      firstTryUnaided: true,
      exposure: { mode: 'brief', plannedMs: 4000, shownMs: 4000, shown: ['objects'], hidden: ['objects'], replays: 0, visualSupport: false },
    });
  });

  it('contestar durante la exhibición es con apoyo visual', async () => {
    const h = await briefHarness();
    await h.advance(1500);
    await h.submitCorrect();
    expect(lastAttempt(h).exposure).toMatchObject({ shownMs: 1500, hidden: [], visualSupport: true });
  });
});

describe('Volver a ver es una ayuda (RF22)', () => {
  it('lo muestra otra vez, dura lo mismo y cuenta una repetición', async () => {
    const h = await briefHarness();
    await h.advance(5 * SECOND);
    expect(covered(h)).toBe(true);
    h.send({ type: 'SHOW_AGAIN' });
    expect(showing(h)).toBe(true);
    expect(h.context().stimulus).toMatchObject({ showing: true, replays: 1, showings: 2 });
    await h.advance(3999);
    expect(showing(h)).toBe(true);
    await h.advance(1);
    expect(covered(h)).toBe(true);
    expect(h.context().stimulus).toMatchObject({ shownMs: 8000, replays: 1 });
  });

  it('el intento con ayuda no es al primer intento y sin ayuda, pero sí un acierto', async () => {
    const h = await briefHarness();
    await h.advance(5 * SECOND);
    h.send({ type: 'SHOW_AGAIN' });
    await h.advance(SECOND);
    await h.submitCorrect();
    expect(lastAttempt(h)).toMatchObject({
      result: 'correct',
      firstTryUnaided: false,
      exposure: { replays: 1, visualSupport: true, shownMs: 5000 },
    });
  });

  it('no hace nada con el estímulo a la vista', async () => {
    const h = await briefHarness();
    h.send({ type: 'SHOW_AGAIN' });
    h.send({ type: 'SHOW_AGAIN' });
    expect(h.context().stimulus?.replays).toBe(0);
  });

  it('un doble envío cuenta una sola repetición', async () => {
    const h = await briefHarness();
    await h.advance(5 * SECOND);
    h.send({ type: 'SHOW_AGAIN' });
    h.send({ type: 'SHOW_AGAIN' });
    expect(h.context().stimulus?.replays).toBe(1);
  });

  it('no hace nada durante la corrección ni tras el cierre', async () => {
    const h = await briefHarness({ feedbackMs: 10 * SECOND });
    await h.advance(5 * SECOND);
    await h.submitCorrect();
    expect(h.matches({ running: 'feedback' })).toBe(true);
    h.send({ type: 'SHOW_AGAIN' });
    expect(h.matches({ running: 'feedback' })).toBe(true);
    await h.run(ACTIVITY_DURATION_MS);
    h.send({ type: 'SHOW_AGAIN' });
    expect(h.isDone()).toBe(true);
  });
});

describe('La exposición usa el reloj activo (RF22)', () => {
  it('pausar a los 1,5 s y reanudar deja 2,5 s', async () => {
    const h = await briefHarness();
    await h.advance(1500);
    h.send({ type: 'PAUSE' });
    await h.advance(5 * 60 * SECOND);
    expect(h.matches('paused')).toBe(true);
    h.send({ type: 'RESUME' });
    await h.advance(2499);
    expect(showing(h)).toBe(true);
    await h.advance(1);
    expect(covered(h)).toBe(true);
  });

  it('una página oculta no gasta exposición', async () => {
    const h = await briefHarness();
    await h.advance(SECOND);
    h.send({ type: 'PAGE_HIDDEN' });
    await h.advance(2 * 60 * SECOND);
    h.send({ type: 'PAGE_VISIBLE' });
    await h.advance(2999);
    expect(showing(h)).toBe(true);
    await h.advance(1);
    expect(covered(h)).toBe(true);
  });

  it('recargar a medias conserva el tiempo que quedaba y la variante', async () => {
    const h = await briefHarness();
    const exercise: Exercise = h.context().currentExercise!;
    await h.advance(1500);
    h.send({ type: 'PAUSE' });
    const h2 = await reload(h);
    expect(h2.context().currentExercise).toEqual(exercise);
    h2.send({ type: 'RESUME' });
    await h2.advance(2499);
    expect(h2.matches({ running: { presenting: 'brief' } })).toBe(true);
    await h2.advance(1);
    expect(h2.matches({ running: { presenting: 'covered' } })).toBe(true);
    expect(h2.context().currentExercise).toEqual(exercise);
    expect(h2.source.requests).toHaveLength(0);
  });

  it('recargar con el estímulo tapado lo reanuda tapado y conserva la ayuda', async () => {
    const h = await briefHarness();
    await h.advance(5 * SECOND);
    h.send({ type: 'SHOW_AGAIN' });
    await h.advance(4 * SECOND);
    expect(covered(h)).toBe(true);
    h.send({ type: 'PAUSE' });
    const h2 = await reload(h);
    h2.send({ type: 'RESUME' });
    expect(h2.matches({ running: { presenting: 'covered' } })).toBe(true);
    expect(h2.context().stimulus).toMatchObject({ replays: 1, showing: false });
    expect(h2.repository.attempts.size).toBe(0);
    await h2.submitCorrect();
    expect([...h2.repository.attempts.values()][0]).toMatchObject({ firstTryUnaided: false, exposure: { replays: 1, visualSupport: false } });
  });

  it('una sesión guardada sin estado de estímulo se trata como recién mostrada', async () => {
    const h = await briefHarness();
    const saved = structuredClone((await h.repository.loadActive())!);
    delete saved.stimulus;
    const h2 = createHarness({ restored: saved, repositoryInstance: new MemoryRepository() });
    h2.send({ type: 'RESUME' });
    expect(h2.context().stimulus).toMatchObject({ showing: true, replays: 0 });
  });

  it('el estímulo a la vista al llegar al límite deja el ejercicio sin contestar', async () => {
    const h = createHarness({ durationMs: 2 * SECOND });
    h.source.exposure = BRIEF;
    await h.start();
    await h.advance(2 * SECOND);
    expect(h.isDone()).toBe(true);
    expect(h.repository.attempts.size).toBe(0);
    expect(h.context().unansweredExerciseIds).toHaveLength(1);
  });
});
