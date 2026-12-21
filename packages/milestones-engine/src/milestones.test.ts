import type { ActivitySession, Attempt, ObjectiveId } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { MILESTONES_RULE, SUBJECTS, earnedDiplomas, milestoneStatuses, type Subject } from './index';

const session = (id: string, completedAt: string | null): ActivitySession => ({
  id, status: completedAt ? 'completed' : 'paused', activeMs: 600_000, currentExercise: null, phase: null,
  exercisesPresented: 0, attemptCount: 0, pendingAttempt: null, unansweredExerciseIds: [],
  startedAt: completedAt ?? '2026-01-01T00:00:00.000Z', updatedAt: completedAt ?? '2026-01-01T00:00:00.000Z', completedAt,
});

const round = (sessionId: string, id: string, hits: boolean[], at: string, skill: 'counting' | 'comparison' | 'addition' | 'letters' | 'sounds' = 'counting', level: 1 | 2 = 1): Attempt[] =>
  hits.map((hit, i) => ({
    id: `${sessionId}-${id}-${i}`, learnerId: 'local', sessionId, exerciseId: `e${i}`, skill, level, template: skill, comboKey: `${i}`,
    answerOptionId: 'n1', result: hit ? 'correct' : 'incorrect', firstTryUnaided: hit, order: i + 1, activeMsAtSubmit: i * 1000,
    submittedAt: new Date(new Date(at).getTime() + i * 1000).toISOString(),
  }));

// Local midnight-safe instants (the test process runs in Europe/Madrid, see vitest config via TZ below).
const at = (day: string, hour = 12) => new Date(`${day}T${String(hour).padStart(2, '0')}:00:00`).toISOString();
const maths = SUBJECTS[0]!;
const ids = (input: Parameters<typeof earnedDiplomas>[0]) => earnedDiplomas(input).map((d) => d.milestone);

describe('diplomas de formas (RF16)', () => {
  const shapesRound = (id: string, hits: boolean[], when: string, level: 1 | 2 = 1) =>
    round('s1', id, hits, when, 'shapes' as never, level);

  it('Consolidar formas 1: el diploma «Objetivo consolidado: formas (nivel 1)» con la fecha de la decisión', () => {
    const attempts = shapesRound('a', [true, true, true, true, false], at('2026-03-02'));
    const [d] = earnedDiplomas({ attempts, sessions: [] });
    expect(d).toMatchObject({ id: 'matematicas/objetivo:shapes-1', day: '2026-03-02', sessionId: 's1' });
    const def = maths.milestones.find((m) => m.id === 'objetivo:shapes-1')!;
    expect(def.name).toBe('Objetivo consolidado: formas (nivel 1)');
  });

  it('formas 2 solo se consolida con su propia ronda y no da el de formas 1', () => {
    const attempts = shapesRound('b', [true, true, true, true, true], at('2026-03-03'), 2);
    expect(ids({ attempts, sessions: [] })).toEqual(['objetivo:shapes-2']);
  });

  it('hay un hito y una guía por cada objetivo de formas, sin enlaces', () => {
    for (const objective of ['shapes-1', 'shapes-2'] as ObjectiveId[]) {
      expect(maths.milestones.filter((m) => m.objective === objective)).toHaveLength(1);
      const guide = maths.guides.find((g) => g.objective === objective)!;
      expect(guide.title.length).toBeGreaterThan(5);
      expect(guide.practises.length).toBeGreaterThan(20);
      expect(guide.helpAtHome.length).toBeGreaterThanOrEqual(3);
      expect(JSON.stringify(guide)).not.toMatch(/https?:|<[a-z]/i);
    }
  });
});

describe('diplomas de series (RF16)', () => {
  const seriesRound = (id: string, hits: boolean[], when: string, level: 1 | 2 = 1) =>
    round('s1', id, hits, when, 'series' as never, level);

  it('Consolidar series 1: el diploma «Objetivo consolidado: series (nivel 1)» con la fecha de la decisión', () => {
    const attempts = seriesRound('a', [true, true, true, true, false], at('2026-03-02'));
    const [d] = earnedDiplomas({ attempts, sessions: [] });
    expect(d).toMatchObject({ id: 'matematicas/objetivo:series-1', day: '2026-03-02', sessionId: 's1' });
    const def = maths.milestones.find((m) => m.id === 'objetivo:series-1')!;
    expect(def.name).toBe('Objetivo consolidado: series (nivel 1)');
  });

  it('series 2 solo se consolida con su propia ronda y no da el de series 1', () => {
    const attempts = seriesRound('b', [true, true, true, true, true], at('2026-03-03'), 2);
    expect(ids({ attempts, sessions: [] })).toEqual(['objetivo:series-2']);
  });

  it('hay un hito y una guía por cada objetivo de series, sin enlaces', () => {
    for (const objective of ['series-1', 'series-2'] as ObjectiveId[]) {
      expect(maths.milestones.filter((m) => m.objective === objective)).toHaveLength(1);
      const guide = maths.guides.find((g) => g.objective === objective)!;
      expect(guide.title.length).toBeGreaterThan(5);
      expect(guide.practises.length).toBeGreaterThan(20);
      expect(guide.helpAtHome.length).toBeGreaterThanOrEqual(3);
      expect(guide.watchFor.length).toBeGreaterThan(20);
      expect(JSON.stringify(guide)).not.toMatch(/https?:|<[a-z]/i);
    }
  });
});

describe('Lectura como materia (RF16)', () => {
  const reading = SUBJECTS.find((s) => s.id === 'lectura')!;
  const readingRound = (skill: 'letters' | 'sounds', hits: boolean[], when: string, level: 1 | 2 = 1) => round('s1', `${skill}${level}`, hits, when, skill, level);

  it('hay dos materias, con sus propios objetivos, hitos y guías', () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual(['matematicas', 'lectura']);
    expect(reading.name).toBe('Lectura');
    expect(reading.objectives).toEqual(['letters-1', 'letters-2', 'sounds-1', 'sounds-2']);
    expect(maths.objectives).toHaveLength(10);
    expect(maths.objectives.some((o) => reading.objectives.includes(o))).toBe(false);
    // One milestone and one guide per objective of the subject; activities and streaks stay in maths.
    expect(reading.milestones.map((m) => m.objective)).toEqual(reading.objectives);
    expect(reading.milestones.every((m) => m.kind === 'objective')).toBe(true);
    expect(reading.guides.map((g) => g.objective)).toEqual(reading.objectives);
    expect(maths.milestones.filter((m) => m.kind === 'objective')).toHaveLength(10);
    expect(maths.milestones).toHaveLength(15);
    expect(maths.guides.map((g) => g.objective).some((o) => reading.objectives.includes(o))).toBe(false);
  });

  it('Consolidar letras 1: el diploma de Lectura con la fecha de la decisión, y Matemáticas no cambia', () => {
    const attempts = readingRound('letters', [true, true, true, true, false], at('2026-03-02'));
    const all = earnedDiplomas({ attempts, sessions: [] });
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ id: 'lectura/objetivo:letters-1', subject: 'lectura', day: '2026-03-02', sessionId: 's1' });
    expect(reading.milestones.find((m) => m.id === 'objetivo:letters-1')!.name).toBe('Objetivo consolidado: letras (nivel 1)');
    expect(all.filter((d) => d.subject === 'matematicas')).toEqual([]);
  });

  it('sonidos 2 solo se consolida con su propia ronda', () => {
    const attempts = readingRound('sounds', [true, true, true, true, true], at('2026-03-03'), 2);
    expect(earnedDiplomas({ attempts, sessions: [] }).map((d) => d.id)).toEqual(['lectura/objetivo:sounds-2']);
  });

  it('las sesiones completadas no dan hitos de Lectura (siguen siendo de Matemáticas)', () => {
    const sessions = [session('s0', at('2026-03-04'))];
    const statuses = milestoneStatuses(reading, { attempts: [], sessions }, new Date(at('2026-03-04', 20)));
    expect(statuses).toHaveLength(4);
    expect(statuses.every((s) => s.diploma === null && s.progress === null)).toBe(true);
    expect(earnedDiplomas({ attempts: [], sessions }).map((d) => d.subject)).toEqual(['matematicas']);
  });

  it('las guías de lectura son originales, sin enlaces ni etiquetas', () => {
    for (const guide of reading.guides) {
      expect(guide.title.length).toBeGreaterThan(5);
      expect(guide.practises.length).toBeGreaterThan(20);
      expect(guide.helpAtHome.length).toBeGreaterThanOrEqual(3);
      expect(guide.watchFor.length).toBeGreaterThan(20);
      expect(JSON.stringify(guide)).not.toMatch(/https?:|<[a-z]/i);
    }
    expect(reading.general.length).toBeGreaterThan(0);
  });
});

describe('milestones (RF16)', () => {
  it('has no diplomas without practice', () => {
    expect(earnedDiplomas({ attempts: [], sessions: [] })).toEqual([]);
  });

  it('gives the objective diploma when a round consolidates, with its date and session', () => {
    const attempts = round('s1', 'a', [true, true, true, true, false], at('2026-03-02'));
    const [d] = earnedDiplomas({ attempts, sessions: [] });
    expect(d).toMatchObject({ id: 'matematicas/objetivo:counting-1', day: '2026-03-02', sessionId: 's1' });
    expect(d!.earnedAt).toBe(attempts[4]!.submittedAt);
  });

  it('does not give it with three hits in a round', () => {
    expect(ids({ attempts: round('s1', 'a', [true, true, true, false, false], at('2026-03-02')), sessions: [] })).toEqual([]);
  });

  it('gives activity diplomas 1, 5 and 10 by completed sessions only', () => {
    const sessions = [
      ...Array.from({ length: 5 }, (_, i) => session(`s${i}`, at(`2026-03-0${i + 1}`))),
      session('open', null),
    ];
    expect(ids({ attempts: [], sessions }).filter((m) => m.startsWith('actividades'))).toEqual(['actividades:1', 'actividades:5']);
    const five = earnedDiplomas({ attempts: [], sessions }).find((d) => d.milestone === 'actividades:5')!;
    expect(five).toMatchObject({ day: '2026-03-05', sessionId: 's4' });
  });

  it('gives a streak after consecutive local days, dated at the last day', () => {
    const sessions = ['2026-03-01', '2026-03-02', '2026-03-03'].map((d, i) => session(`s${i}`, at(d)));
    const streak = earnedDiplomas({ attempts: [], sessions }).find((d) => d.milestone === 'racha:3')!;
    expect(streak).toMatchObject({ day: '2026-03-03', sessionId: 's2' });
  });

  it('a broken streak gives nothing; two sessions the same day count once', () => {
    const broken = ['2026-03-01', '2026-03-02', '2026-03-04'].map((d, i) => session(`s${i}`, at(d)));
    expect(ids({ attempts: [], sessions: broken })).not.toContain('racha:3');
    const twice = [session('a', at('2026-03-01', 9)), session('b', at('2026-03-01', 18)), session('c', at('2026-03-02'))];
    expect(ids({ attempts: [], sessions: twice })).not.toContain('racha:3');
  });

  it('a streak crosses the daylight-saving change in Europe/Madrid', () => {
    // 2026-03-29 has 23 hours in Madrid.
    const sessions = ['2026-03-28', '2026-03-29', '2026-03-30'].map((d, i) => session(`s${i}`, at(d, 1)));
    expect(ids({ attempts: [], sessions })).toContain('racha:3');
  });

  it('is the same in any order and with repeated attempts and sessions', () => {
    const attempts = round('s1', 'a', [true, true, true, true, true], at('2026-03-02'));
    const sessions = [session('s2', at('2026-03-03')), session('s1', at('2026-03-02'))];
    const a = earnedDiplomas({ attempts, sessions });
    const b = earnedDiplomas({ attempts: [...attempts].reverse().concat(attempts), sessions: [...sessions, ...sessions].reverse() });
    expect(b).toEqual(a);
    expect(new Set(a.map((d) => d.id)).size).toBe(a.length);
  });

  it('progress of pending milestones uses the injected clock', () => {
    const sessions = [session('s0', at('2026-03-04')), session('s1', at('2026-03-05'))];
    const status = (now: string) => milestoneStatuses(maths, { attempts: [], sessions }, new Date(now));
    const get = (list: ReturnType<typeof status>, id: string) => list.find((s) => s.def.id === id)!;
    expect(get(status(at('2026-03-05', 20)), 'racha:3').progress).toEqual({ current: 2, target: 3 });
    expect(get(status(at('2026-03-06', 8)), 'racha:3').progress).toEqual({ current: 2, target: 3 });
    expect(get(status(at('2026-03-09', 8)), 'racha:3').progress).toEqual({ current: 0, target: 3 });
    expect(get(status(at('2026-03-05')), 'actividades:5').progress).toEqual({ current: 2, target: 5 });
    expect(get(status(at('2026-03-05')), 'actividades:1').diploma).not.toBeNull();
  });

  it('counts sessions only for a subject that says so', () => {
    const other: Subject = { ...maths, id: 'otra', countsSessions: false, milestones: maths.milestones.filter((m) => m.kind !== 'objective') };
    expect(earnedDiplomas({ attempts: [], sessions: [session('s', at('2026-03-01'))] }, [other])).toEqual([]);
  });

  it('keeps the registry coherent', () => {
    const milestoneIds = maths.milestones.map((m) => m.id);
    expect(new Set(milestoneIds).size).toBe(milestoneIds.length);
    for (const objective of maths.objectives as readonly ObjectiveId[]) {
      expect(milestoneIds).toContain(`objetivo:${objective}`);
      expect(maths.guides.find((g) => g.objective === objective)?.helpAtHome.length).toBeGreaterThan(1);
    }
    expect(maths.milestones.filter((m) => m.kind === 'activities').map((m) => m.count)).toEqual([...MILESTONES_RULE.activityCounts]);
  });

  it('writes the guides as plain Spanish text with no links or markup', () => {
    const text = [...maths.guides.flatMap((g) => [g.title, g.practises, g.watchFor, ...g.helpAtHome]), ...maths.general.flatMap((g) => [g.title, ...g.paragraphs])];
    for (const t of text) {
      expect(t.trim().length).toBeGreaterThan(10);
      expect(t).not.toMatch(/https?:|www\.|<[a-z/]|\]\(/i);
    }
  });
});
