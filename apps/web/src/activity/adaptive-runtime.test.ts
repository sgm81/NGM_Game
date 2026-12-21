import 'fake-indexeddb/auto';
import { RULE_V1, deriveState, nextObjective } from '@nubo/adaptive-engine';
import type { Attempt, Skill } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { openNuboDb } from '../storage/db';
import { IndexedDbRepository } from '../storage/indexeddb-repository';
import { InMemoryRepository } from '../storage/memory-fallback';
import { createAdaptiveRuntime, loadAdaptiveHistory, toProgress } from './adaptive-runtime';

let n = 0;
const attempt = (skill: Skill, level: 1 | 2, ok: boolean, order: number, sessionId = 's1'): Attempt => ({
  id: `a${++n}`,
  learnerId: 'local',
  sessionId,
  exerciseId: `${sessionId}-ex-${order}`,
  skill,
  level,
  template: skill,
  comboKey: `${skill}:${level}:${order}`,
  answerOptionId: 'n1',
  result: ok ? 'correct' : 'incorrect',
  firstTryUnaided: true,
  order,
  activeMsAtSubmit: order * 1000,
  submittedAt: new Date(Date.UTC(2026, 0, 1, 10, 0, order)).toISOString(),
});

const closedSession = (id: string) => ({
  id, status: 'completed' as const, activeMs: 600_000, currentExercise: null, phase: null,
  exercisesPresented: 10, attemptCount: 10, pendingAttempt: null, unansweredExerciseIds: [],
  startedAt: 'x', updatedAt: 'x', completedAt: 'x',
});

describe('adaptive runtime (D6)', () => {
  it('a decision taken mid-activity changes the next exercise of that skill', async () => {
    const store = new InMemoryRepository();
    const history = await loadAdaptiveHistory(store);
    const runtime = createAdaptiveRuntime(store, history);
    for (let i = 1; i <= 5; i++) await runtime.repository.recordAttempt(attempt('counting', 1, true, i));
    const next = await runtime.exerciseSource.next({ sessionId: 's1', index: 28 });
    expect(next).toMatchObject({ skill: 'counting', level: 2 });
  });

  it('recording the same attempt twice applies it once', async () => {
    const store = new InMemoryRepository();
    const runtime = createAdaptiveRuntime(store, await loadAdaptiveHistory(store));
    const a = attempt('counting', 1, true, 1);
    await runtime.repository.recordAttempt(a);
    await runtime.repository.recordAttempt(a);
    expect(runtime.getState().objectives['counting-1'].answered).toBe(1);
  });

  it('Terminar una actividad actualiza las competencias trabajadas', async () => {
    const store = new InMemoryRepository();
    const runtime = createAdaptiveRuntime(store, await loadAdaptiveHistory(store));
    const all: Attempt[] = [];
    for (let i = 1; i <= 5; i++) all.push(attempt('counting', 1, true, i));
    for (let i = 6; i <= 10; i++) all.push(attempt('addition', 1, i < 9, i));
    for (const a of all) await runtime.repository.recordAttempt(a);
    await runtime.repository.saveSession(closedSession('s1'));

    const saved = await store.loadProgress('local');
    expect(saved?.ruleVersion).toBe(RULE_V1.version);
    expect(saved?.objectives['counting-1']).toMatchObject({ status: 'consolidated', answered: 5, correctFirstTry: 5 });
    expect(saved?.objectives['addition-1']).toMatchObject({ status: 'practicing', answered: 5, correctFirstTry: 3 });
    const { updatedAt: _u, learnerId: _l, ruleVersion: _r, ...stored } = saved!;
    expect(stored).toEqual(deriveState(await store.loadAttempts('local')));
  });

  it('saves the progress when a window closes, before the activity ends', async () => {
    const store = new InMemoryRepository();
    const runtime = createAdaptiveRuntime(store, await loadAdaptiveHistory(store));
    for (let i = 1; i <= 5; i++) await runtime.repository.recordAttempt(attempt('counting', 1, true, i));
    await new Promise((r) => setTimeout(r, 0));
    expect((await store.loadProgress('local'))?.objectives['counting-1'].status).toBe('consolidated');
  });

  it('after a reload the stored attempts give the same next objectives', async () => {
    const db = await openNuboDb('runtime-reload');
    const store = new IndexedDbRepository(db);
    const runtime = createAdaptiveRuntime(store, await loadAdaptiveHistory(store));
    for (let i = 1; i <= 5; i++) await runtime.repository.recordAttempt(attempt('counting', 1, true, i));
    for (let i = 6; i <= 10; i++) await runtime.repository.recordAttempt(attempt('addition', 1, i === 6, i));
    const reloaded = await loadAdaptiveHistory(store);
    for (const skill of ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds'] as const) {
      expect(nextObjective(reloaded.state, skill)).toBe(nextObjective(runtime.getState(), skill));
    }
    expect(nextObjective(reloaded.state, 'counting')).toBe('counting-2');
    expect(nextObjective(reloaded.state, 'addition')).toBe('counting-1');
  });
});

describe('Práctica con «mira y cuenta» (RF21)', () => {
  it('Contar de nivel 2 ofrece ejercicios breves en la práctica', async () => {
    const store = new InMemoryRepository();
    const attempts = Array.from({ length: 5 }, (_, i) => attempt('counting', 1, true, i + 1));
    const runtime = createAdaptiveRuntime(store, { attempts, state: deriveState(attempts) });
    const seen = [];
    for (let i = 0; i < 175; i += 7) seen.push(await runtime.exerciseSource.next({ sessionId: 'brief', index: i }));
    expect(seen.every((e) => e.level === 2 && e.skill === 'counting')).toBe(true);
    expect(seen.some((e) => e.exposure.mode === 'brief')).toBe(true);
  });
});

describe('Cambio de versión de la regla (D7)', () => {
  it('recalculates and stores progress saved with another rule version', async () => {
    const store = new InMemoryRepository();
    const attempts = Array.from({ length: 5 }, (_, i) => attempt('counting', 1, true, i + 1));
    for (const a of attempts) await store.recordAttempt(a);
    const stale = { ...toProgress(deriveState([]), 'old'), ruleVersion: 0 };
    await store.saveProgress(stale);

    const { state } = await loadAdaptiveHistory(store, () => new Date('2026-03-01T00:00:00Z'));
    const saved = await store.loadProgress('local');
    expect(saved).toMatchObject({ ruleVersion: RULE_V1.version, updatedAt: '2026-03-01T00:00:00.000Z' });
    expect(saved?.objectives['counting-1'].status).toBe('consolidated');
    expect(state.objectives['counting-1'].status).toBe('consolidated');
  });

  it('computes and stores progress when none exists', async () => {
    const store = new InMemoryRepository();
    await loadAdaptiveHistory(store);
    expect((await store.loadProgress('local'))?.ruleVersion).toBe(RULE_V1.version);
  });

  it('does not rewrite progress saved with the current version', async () => {
    const store = new InMemoryRepository();
    await store.saveProgress(toProgress(deriveState([]), 'keep-me'));
    await loadAdaptiveHistory(store);
    expect((await store.loadProgress('local'))?.updatedAt).toBe('keep-me');
  });
});
