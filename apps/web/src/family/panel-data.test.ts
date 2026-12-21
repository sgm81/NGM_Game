import 'fake-indexeddb/auto';
import { deriveState, placeSkills, progressOf } from '@nubo/adaptive-engine';
import { describe, expect, it } from 'vitest';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository, type StorageHandle } from '../storage';
import { makeAnswers, makeSession } from './fixtures';
import { loadPanelData } from './panel-data';
import { progressView, STATUS_LABELS } from './progress-view';

function storageWith(parts: { attempts?: ReturnType<typeof makeAnswers>; sessions?: ReturnType<typeof makeSession>[]; assessment?: ReturnType<typeof makeAnswers>; assessmentDone?: boolean }) {
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  const handle: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(assessment),
    persistent: true,
  };
  return (async () => {
    for (const a of parts.attempts ?? []) await practice.recordAttempt(a);
    for (const s of parts.sessions ?? []) await practice.saveSession(s);
    for (const a of parts.assessment ?? []) await assessment.recordAttempt(a);
    if (parts.assessmentDone !== undefined) {
      await assessment.saveSession(makeSession('as', { completedAt: parts.assessmentDone ? '2026-03-01T10:00:00.000Z' : null }));
    }
    return handle;
  })();
}

describe('progress of the family panel', () => {
  it('two of fourteen: contar 1 and sumar 1 consolidated', async () => {
    const attempts = [
      ...makeAnswers('counting', 1, [true, true, true, true, false], { startOrder: 1 }),
      ...makeAnswers('addition', 1, [true, true, true, true, true], { startOrder: 6, at: '2026-03-02T10:01:00.000Z' }),
    ];
    const view = progressView((await loadPanelData(await storageWith({ attempts }))).state);
    expect([view.consolidated, view.total, view.percent]).toEqual([2, 14, 14]);
    expect(view.groups.map((g) => [g.skill, g.objectives.map((o) => o.objective)])).toEqual([
      ['counting', ['counting-1', 'counting-2']],
      ['comparison', ['comparison-1', 'comparison-2']],
      ['addition', ['addition-1', 'addition-2']],
      ['shapes', ['shapes-1', 'shapes-2']],
      ['series', ['series-1', 'series-2']],
      ['letters', ['letters-1', 'letters-2']],
      ['sounds', ['sounds-1', 'sounds-2']],
    ]);
  });

  it('unassessed and low are different statuses with different icons and text', async () => {
    // One hit in a closed window of comparison 1; comparison 2 has no answers.
    const attempts = makeAnswers('comparison', 1, [true, false, false, false, false]);
    const view = progressView((await loadPanelData(await storageWith({ attempts }))).state);
    const comparison = view.groups.find((g) => g.skill === 'comparison')!.objectives;
    expect(comparison.map((o) => o.status)).toEqual(['low', 'unassessed']);
    const icons = Object.values(STATUS_LABELS).map((l) => l.icon);
    const texts = Object.values(STATUS_LABELS).map((l) => l.text);
    expect(new Set(icons).size).toBe(4);
    expect(new Set(texts).size).toBe(4);
    expect(STATUS_LABELS.unassessed.text).not.toMatch(/bajo/i);
  });

  it('shows answers, hits, last practice and the decision reason', async () => {
    const attempts = makeAnswers('counting', 1, [true, true, true, true, false]);
    const view = progressView((await loadPanelData(await storageWith({ attempts }))).state);
    const o = view.groups[0]!.objectives[0]!;
    expect([o.answered, o.correctFirstTry]).toEqual([5, 4]);
    expect(o.lastPracticedAt).toBe(attempts[4]!.submittedAt);
    expect(o.lastDecision?.reason).toContain('consolidado');
    const untouched = view.groups[0]!.objectives[1]!;
    expect([untouched.answered, untouched.lastPracticedAt, untouched.lastDecision]).toEqual([0, null, null]);
  });

  it('coincides with the state recalculated from every attempt', async () => {
    const attempts = [
      ...makeAnswers('counting', 1, [true, true, false, true, true]),
      ...makeAnswers('comparison', 1, [false, false, true, false, false], { startOrder: 6 }),
    ];
    const data = await loadPanelData(await storageWith({ attempts }));
    expect(progressOf(data.state)).toEqual(progressOf(deriveState(attempts)));
  });

  it('includes the placement of a completed diagnostic and none for an unfinished one', async () => {
    const assessment = makeAnswers('counting', 1, [true, true, true], { sessionId: 'as' });
    const done = progressView((await loadPanelData(await storageWith({ assessment, assessmentDone: true }))).state);
    expect(done.placements).toEqual(placeSkills(assessment));
    expect(done.placements).toHaveLength(1);
    const half = progressView((await loadPanelData(await storageWith({ assessment, assessmentDone: false }))).state);
    expect(half.placements).toEqual([]);
    const none = progressView((await loadPanelData(await storageWith({}))).state);
    expect(none.placements).toEqual([]);
    expect(none.consolidated).toBe(0);
  });

  it('the diagnostic answers do not count as practice', async () => {
    const assessment = makeAnswers('counting', 1, [true, true, true], { sessionId: 'as' });
    const view = progressView((await loadPanelData(await storageWith({ assessment, assessmentDone: true }))).state);
    expect(view.groups[0]!.objectives[0]!.answered).toBe(0);
  });
});
