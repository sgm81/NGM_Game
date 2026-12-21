import type { Attempt } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import {
  RULE_V1,
  applyAttempt,
  deriveState,
  initialState,
  nextObjective,
  objectiveName,
  objectives,
  prerequisiteOf,
  progressOf,
  turnSkillOf,
  SKILLS,
  SKILL_SUBJECT,
  objectivesOfSubject,
} from './index';
import { makeAttempts, window5 } from './test-helpers';

const apply = (attempts: Attempt[]) => attempts.reduce(applyAttempt, initialState());

describe('formas en la progresión', () => {
  it('formas empieza en el nivel 1 sin respuestas y no depende de contar', () => {
    const s = initialState();
    expect(s.skills.shapes.target).toBe('shapes-1');
    expect(nextObjective(s, 'shapes')).toBe('shapes-1');
  });

  it('consolida formas 1 y pasa a formas 2 con la misma regla', () => {
    const s = apply(makeAttempts('shapes', 1, window5(4)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'consolidate', next: 'shapes-2', objective: 'shapes-1' });
    expect(s.decisions[0]!.reason).toBe(
      '5 respuestas de formas (nivel 1) con 4 aciertos al primer intento: consolidado. Pasa a formas (nivel 2).',
    );
    expect(nextObjective(s, 'shapes')).toBe('shapes-2');
    expect(progressOf(s).consolidated).toBe(1);
  });

  it('con 2 o 3 aciertos sigue en formas 1', () => {
    const s = apply(makeAttempts('shapes', 1, window5(3)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'stay', next: 'shapes-1' });
  });

  it('con 0 o 1 aciertos en formas 1 sigue en formas 1 (sin prerrequisito) y pide explicación', () => {
    const s = apply(makeAttempts('shapes', 1, window5(1)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'shapes-1', needsExplanation: true });
    expect(s.skills.shapes.remediation).toBeNull();
  });

  it('fallar formas 2 recupera formas 1 en el turno de formas y vuelve al superarlo', () => {
    const reach = [
      ...makeAttempts('shapes', 1, window5(5)),
      ...makeAttempts('shapes', 2, window5(0), { startSecond: 10 }),
    ];
    const failed = apply(reach);
    expect(failed.skills.shapes.remediation).toMatchObject({ prerequisite: 'shapes-1', from: 'shapes-2' });
    expect(nextObjective(failed, 'shapes')).toBe('shapes-1');
    const back = makeAttempts('shapes', 1, window5(3), { startSecond: 40, turn: 'shapes', startOrder: 10 });
    const s = apply([...reach, ...back]);
    expect(s.skills.shapes.remediation).toBeNull();
    expect(nextObjective(s, 'shapes')).toBe('shapes-2');
  });

  it('las demás habilidades no cambian con las respuestas de formas', () => {
    const s = apply(makeAttempts('shapes', 1, window5(5)));
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(nextObjective(s, 'addition')).toBe('addition-1');
  });
});

describe('series en la progresión', () => {
  it('series empieza en el nivel 1 sin respuestas y no depende de contar', () => {
    const s = initialState();
    expect(s.skills.series.target).toBe('series-1');
    expect(nextObjective(s, 'series')).toBe('series-1');
  });

  it('consolida series 1 y pasa a series 2 con la misma regla', () => {
    const s = apply(makeAttempts('series', 1, window5(4)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'consolidate', next: 'series-2', objective: 'series-1' });
    expect(s.decisions[0]!.reason).toBe(
      '5 respuestas de series (nivel 1) con 4 aciertos al primer intento: consolidado. Pasa a series (nivel 2).',
    );
    expect(nextObjective(s, 'series')).toBe('series-2');
    expect(progressOf(s).consolidated).toBe(1);
  });

  it('con 2 o 3 aciertos sigue en series 1', () => {
    const s = apply(makeAttempts('series', 1, window5(2)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'stay', next: 'series-1' });
  });

  it('con 0 o 1 aciertos en series 1 sigue en series 1 (sin prerrequisito) y pide explicación', () => {
    const s = apply(makeAttempts('series', 1, window5(0)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'series-1', needsExplanation: true });
    expect(s.skills.series.remediation).toBeNull();
  });

  it('fallar series 2 recupera series 1 en el turno de series y vuelve al superarlo', () => {
    const reach = [
      ...makeAttempts('series', 1, window5(5)),
      ...makeAttempts('series', 2, window5(0), { startSecond: 10 }),
    ];
    const failed = apply(reach);
    expect(failed.skills.series.remediation).toMatchObject({ prerequisite: 'series-1', from: 'series-2' });
    expect(nextObjective(failed, 'series')).toBe('series-1');
    const back = makeAttempts('series', 1, window5(3), { startSecond: 40, turn: 'series', startOrder: 10 });
    const s = apply([...reach, ...back]);
    expect(s.skills.series.remediation).toBeNull();
    expect(nextObjective(s, 'series')).toBe('series-2');
  });

  it('el turno de cada habilidad sale de la posición con siete habilidades', () => {
    const [first] = makeAttempts('series', 1, [true], { turn: 'series', startOrder: 1 });
    expect(first!.order).toBe(5);
    expect(turnSkillOf(first!)).toBe('series');
    expect(turnSkillOf({ ...first!, order: 8 })).toBe('counting');
    expect(SKILLS).toEqual(['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds']);
  });

  it('las demás habilidades no cambian con las respuestas de series', () => {
    const s = apply(makeAttempts('series', 1, window5(5)));
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(nextObjective(s, 'shapes')).toBe('shapes-1');
  });
});

describe('lectura en la progresión', () => {
  it('letras y sonidos empiezan en el nivel 1 y no dependen de contar', () => {
    const s = initialState();
    expect(nextObjective(s, 'letters')).toBe('letters-1');
    expect(nextObjective(s, 'sounds')).toBe('sounds-1');
    expect(prerequisiteOf('letters-1')).toBeNull();
    expect(prerequisiteOf('sounds-1')).toBeNull();
    expect(prerequisiteOf('letters-2')).toBe('letters-1');
    expect(prerequisiteOf('sounds-2')).toBe('sounds-1');
    expect(objectiveName('letters-1')).toBe('letras (nivel 1)');
    expect(objectiveName('sounds-2')).toBe('sonidos (nivel 2)');
  });

  it('consolida letras 1 y pasa a letras 2 con la misma regla', () => {
    const s = apply(makeAttempts('letters', 1, window5(4)));
    expect(s.decisions[0]).toMatchObject({ outcome: 'consolidate', next: 'letters-2', objective: 'letters-1' });
    expect(s.decisions[0]!.reason).toBe(
      '5 respuestas de letras (nivel 1) con 4 aciertos al primer intento: consolidado. Pasa a letras (nivel 2).',
    );
    expect(nextObjective(s, 'letters')).toBe('letters-2');
    expect(nextObjective(s, 'sounds')).toBe('sounds-1');
  });

  it('con 2 o 3 aciertos sigue en sonidos 1 y con 0 o 1 pide explicación sin prerrequisito', () => {
    expect(apply(makeAttempts('sounds', 1, window5(3))).decisions[0]).toMatchObject({ outcome: 'stay', next: 'sounds-1' });
    const low = apply(makeAttempts('sounds', 1, window5(1)));
    expect(low.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'sounds-1', needsExplanation: true });
    expect(low.skills.sounds.remediation).toBeNull();
  });

  it('fallar sonidos 2 recupera sonidos 1 en el turno de sonidos y vuelve al superarlo', () => {
    const reach = [...makeAttempts('sounds', 1, window5(5)), ...makeAttempts('sounds', 2, window5(0), { startSecond: 10 })];
    const failed = apply(reach);
    expect(failed.skills.sounds.remediation).toMatchObject({ prerequisite: 'sounds-1', from: 'sounds-2' });
    expect(nextObjective(failed, 'sounds')).toBe('sounds-1');
    const back = makeAttempts('sounds', 1, window5(3), { startSecond: 40, turn: 'sounds', startOrder: 10 });
    expect(nextObjective(apply([...reach, ...back]), 'sounds')).toBe('sounds-2');
  });

  it('cada habilidad pertenece a una materia', () => {
    expect(objectivesOfSubject('lectura')).toEqual(['letters-1', 'letters-2', 'sounds-1', 'sounds-2']);
    expect(objectivesOfSubject('matematicas')).toHaveLength(10);
    expect(SKILL_SUBJECT.letters).toBe('lectura');
    expect(turnSkillOf({ ...makeAttempts('sounds', 1, [true], { turn: 'sounds' })[0]! })).toBe('sounds');
  });
});

describe('objectives and prerequisites', () => {
  it('defines fourteen objectives', () => {
    expect(objectives).toEqual([
      'counting-1', 'counting-2', 'comparison-1', 'comparison-2', 'addition-1', 'addition-2', 'shapes-1', 'shapes-2', 'series-1', 'series-2',
      'letters-1', 'letters-2', 'sounds-1', 'sounds-2',
    ]);
  });

  it('Series es independiente de contar', () => {
    expect(prerequisiteOf('series-1')).toBeNull();
    expect(prerequisiteOf('series-2')).toBe('series-1');
    expect(objectiveName('series-2')).toBe('series (nivel 2)');
  });

  it('Formas es independiente de contar', () => {
    expect(prerequisiteOf('shapes-1')).toBeNull();
    expect(prerequisiteOf('shapes-2')).toBe('shapes-1');
    expect(objectiveName('shapes-2')).toBe('formas (nivel 2)');
  });

  it('Prerrequisito de sumar en nivel 1', () => {
    expect(prerequisiteOf('addition-1')).toBe('counting-1');
    expect(prerequisiteOf('counting-1')).toBeNull();
    expect(prerequisiteOf('counting-2')).toBe('counting-1');
    expect(prerequisiteOf('comparison-1')).toBe('counting-1');
    expect(prerequisiteOf('comparison-2')).toBe('comparison-1');
    expect(prerequisiteOf('addition-2')).toBe('addition-1');
  });

  it('RULE_V1 holds the thresholds', () => {
    expect(RULE_V1).toMatchObject({ version: 1, windowSize: 5, consolidateMin: 4, stayMin: 2 });
  });
});

describe('windows of five', () => {
  it('Inicio sin historial: nothing assessed, every skill starts at level 1', () => {
    const s = initialState();
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(nextObjective(s, 'comparison')).toBe('comparison-1');
    expect(nextObjective(s, 'addition')).toBe('addition-1');
    expect(progressOf(s).objectives.every((o) => o.status === 'unassessed')).toBe(true);
  });

  it('La ventana se cierra con la quinta respuesta', () => {
    const attempts = makeAttempts('counting', 1, window5(5));
    const four = apply(attempts.slice(0, 4));
    expect(four.decisions).toHaveLength(0);
    expect(four.objectives['counting-1'].window).toHaveLength(4);
    const five = applyAttempt(four, attempts[4]!);
    expect(five.decisions).toHaveLength(1);
    expect(five.objectives['counting-1'].window).toEqual([]);
  });

  it('Un ejercicio sin contestar no cuenta: only submitted attempts exist', () => {
    // An unanswered exercise never produces an attempt, so it cannot enter a window.
    const state = apply(makeAttempts('counting', 1, [true, true, true, true]));
    expect(state.objectives['counting-1'].answered).toBe(4);
    expect(state.decisions).toHaveLength(0);
  });

  it('a correct answer that was not first-try unaided does not count', () => {
    const attempts = makeAttempts('counting', 1, window5(5)).map((a, i) =>
      i === 0 ? { ...a, firstTryUnaided: false } : a,
    );
    const s = apply(attempts);
    expect(s.decisions[0]!.correct).toBe(4);
  });

  it('a correct answer after «volver a ver» (help, RF22) does not add to the round of five', () => {
    const helped = makeAttempts('counting', 2, window5(5)).map((a, i) =>
      i === 0
        ? {
            ...a,
            firstTryUnaided: false,
            exposure: { mode: 'brief' as const, plannedMs: 4000, shownMs: 8000, shown: ['objects' as const], hidden: [], replays: 1, visualSupport: true },
          }
        : a,
    );
    const s = apply(helped);
    expect(s.objectives['counting-2'].answered).toBe(5);
    expect(s.decisions[0]!.correct).toBe(4);
    expect(s.objectives['counting-2'].correctFirstTry).toBe(4);
  });

  it('attempts of other levels go to their own window', () => {
    const s = apply([
      ...makeAttempts('counting', 1, [true, true]),
      ...makeAttempts('counting', 2, [true, true, true], { startSecond: 10 }),
    ]);
    expect(s.objectives['counting-1'].window).toHaveLength(2);
    expect(s.objectives['counting-2'].window).toHaveLength(3);
  });
});

describe('decisions', () => {
  it('Cuatro aciertos suben de nivel', () => {
    const s = apply(makeAttempts('counting', 1, window5(4)));
    expect(s.objectives['counting-1'].status).toBe('consolidated');
    expect(nextObjective(s, 'counting')).toBe('counting-2');
    expect(s.decisions[0]).toMatchObject({ outcome: 'consolidate', next: 'counting-2', needsExplanation: false });
  });

  it('five hits also consolidate', () => {
    expect(nextObjective(apply(makeAttempts('addition', 1, window5(5))), 'addition')).toBe('addition-2');
  });

  it('Tres aciertos mantienen el nivel', () => {
    const s = apply(makeAttempts('addition', 1, window5(3)));
    expect(nextObjective(s, 'addition')).toBe('addition-1');
    expect(s.objectives['addition-1'].status).toBe('practicing');
    expect(s.decisions[0]).toMatchObject({ outcome: 'stay', needsExplanation: false });
    expect(nextObjective(apply(makeAttempts('addition', 1, window5(2))), 'addition')).toBe('addition-1');
  });

  it('Un acierto recupera el prerrequisito', () => {
    const s = apply(makeAttempts('addition', 1, window5(1)));
    expect(nextObjective(s, 'addition')).toBe('counting-1');
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(s.objectives['addition-1'].status).toBe('low');
    expect(s.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'counting-1', needsExplanation: true });
    expect(s.skills.addition.remediation).toEqual({ prerequisite: 'counting-1', from: 'addition-1', window: [], windowCorrect: 0 });
  });

  it('Sin prerrequisito se mantiene el objetivo', () => {
    const s = apply(makeAttempts('counting', 1, window5(0)));
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(s.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'counting-1', needsExplanation: true });
    expect(s.objectives['counting-1'].status).toBe('low');
  });

  const fail1 = () => makeAttempts('addition', 1, window5(1));
  const recovery = (hits: number, extra: Parameters<typeof makeAttempts>[3] = {}) =>
    makeAttempts('counting', 1, window5(hits), { startSecond: 20, turn: 'addition', ...extra });

  it('Un acierto recupera el prerrequisito: la recuperación tiene su propia ventana, aunque la del prerrequisito ya tuviera 3 respuestas', () => {
    // Three open answers of counting 1 (its own turns), then addition 1 fails.
    const open = makeAttempts('counting', 1, [true, false, true], { startSecond: 0, turn: 'counting' });
    let s = apply([...open, ...makeAttempts('addition', 1, window5(1), { startSecond: 10 })]);
    expect(s.skills.addition.remediation).toMatchObject({ prerequisite: 'counting-1', window: [] });
    expect(s.objectives['counting-1'].window).toHaveLength(3);
    // Four recovery exercises are not enough to decide, and the open window closes on the fifth counting answer
    // without ending the recovery.
    s = [...recovery(4, { startSecond: 30 }).slice(0, 4)].reduce(applyAttempt, s);
    expect(s.skills.addition.remediation).not.toBeNull();
    expect(nextObjective(s, 'addition')).toBe('counting-1');
    expect(s.decisions.filter((d) => d.objective === 'counting-1')).toHaveLength(1); // the objective's own window
    expect(s.decisions.some((d) => d.outcome === 'resume')).toBe(false);
    // The fifth recovery exercise closes the recovery.
    s = applyAttempt(s, recovery(4, { startSecond: 30 })[4]!);
    expect(s.skills.addition.remediation).toBeNull();
  });

  it('Recuperación superada: vuelve al objetivo original tras exactamente cinco ejercicios', () => {
    const attempts = recovery(3);
    let s = apply(fail1());
    for (const a of attempts.slice(0, 4)) {
      s = applyAttempt(s, a);
      expect(nextObjective(s, 'addition')).toBe('counting-1');
    }
    s = applyAttempt(s, attempts[4]!);
    expect(s.skills.addition.remediation).toBeNull();
    expect(nextObjective(s, 'addition')).toBe('addition-1');
    const last = s.decisions.at(-1)!;
    expect(last).toMatchObject({ outcome: 'resume', objective: 'counting-1', next: 'addition-1', correct: 3, needsExplanation: false });
    expect(last.attemptIds).toEqual(attempts.map((a) => a.id));
    expect(last.reason).toBe(
      'Recuperación de contar (nivel 1) para sumar (nivel 1): 5 respuestas con 3 aciertos al primer intento: vuelve a sumar (nivel 1).',
    );
    // The answers still count for the prerequisite's own progress.
    expect(s.objectives['counting-1'].answered).toBe(5);
  });

  it('Recuperación fallida: aplica la misma regla al prerrequisito (otro nivel hacia abajo)', () => {
    const reachLevel2 = [
      ...makeAttempts('addition', 1, window5(5)),
      ...makeAttempts('addition', 2, window5(0), { startSecond: 10 }),
    ];
    const s = apply([
      ...reachLevel2,
      ...makeAttempts('addition', 1, window5(1), { startSecond: 20, turn: 'addition', startOrder: 10 }),
    ]);
    expect(s.skills.addition.remediation).toMatchObject({ prerequisite: 'counting-1', from: 'addition-2', window: [] });
    expect(s.decisions.at(-1)).toMatchObject({ outcome: 'remediate', objective: 'addition-1', next: 'counting-1', needsExplanation: true });
  });

  it('Recuperación fallida de un objetivo sin prerrequisito: sigue practicándolo con otra ventana', () => {
    const s = apply([...fail1(), ...recovery(0)]);
    expect(s.skills.addition.remediation).toMatchObject({ prerequisite: 'counting-1', from: 'addition-1', window: [] });
    expect(nextObjective(s, 'addition')).toBe('counting-1');
    expect(s.decisions.at(-1)).toMatchObject({ outcome: 'remediate', objective: 'counting-1', next: 'counting-1', needsExplanation: true });
    expect(s.decisions.at(-1)!.reason).toContain('sigue en contar (nivel 1)');
  });

  it('one level down: failing addition 1 recovery moves to counting 1 and returns to addition 2 when passed', () => {
    const reachLevel2 = [
      ...makeAttempts('addition', 1, window5(5)),
      ...makeAttempts('addition', 2, window5(0), { startSecond: 10 }),
    ];
    // addition 2 failed → recover addition 1 in the addition turn
    const failedRecovery = makeAttempts('addition', 1, window5(1), { startSecond: 20, turn: 'addition', startOrder: 10 });
    const back = makeAttempts('counting', 1, window5(3), { startSecond: 40, turn: 'addition', startOrder: 20 });
    const s = apply([...reachLevel2, ...failedRecovery, ...back]);
    expect(s.skills.addition.remediation).toBeNull();
    expect(nextObjective(s, 'addition')).toBe('addition-2');
  });

  it('the top level stays when consolidated', () => {
    const s = apply(makeAttempts('counting', 2, window5(5)));
    // counting-2 is not the target yet; consolidating it does not move the target back or beyond.
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    const both = apply([
      ...makeAttempts('counting', 1, window5(5)),
      ...makeAttempts('counting', 2, window5(5), { startSecond: 10 }),
    ]);
    expect(nextObjective(both, 'counting')).toBe('counting-2');
    expect(both.decisions[1]).toMatchObject({ outcome: 'consolidate', next: 'counting-2' });
  });

  it('Dos secuencias distintas, dos decisiones explicadas', () => {
    const a = apply(makeAttempts('counting', 1, window5(5))).decisions[0]!;
    const b = apply(makeAttempts('counting', 1, window5(1))).decisions[0]!;
    expect(a).toMatchObject({ outcome: 'consolidate', next: 'counting-2', ruleVersion: 1, correct: 5 });
    expect(b).toMatchObject({ outcome: 'remediate', next: 'counting-1', needsExplanation: true, correct: 1 });
    expect(a.attemptIds).toHaveLength(5);
    expect(b.attemptIds).toHaveLength(5);
    expect(a.reason).toBe(
      '5 respuestas de contar (nivel 1) con 5 aciertos al primer intento: consolidado. Pasa a contar (nivel 2).',
    );
    expect(b.reason).toContain('1 acierto');
    expect(b.reason).toContain('explicación visual');
  });

  it('decidedAt is the submission time of the fifth attempt', () => {
    const attempts = makeAttempts('counting', 1, window5(5));
    expect(apply(attempts).decisions[0]!.decidedAt).toBe(attempts[4]!.submittedAt);
  });

  it('applyAttempt does not modify its input', () => {
    const s0 = initialState();
    const snapshot = structuredClone(s0);
    applyAttempt(s0, makeAttempts('counting', 1, [true])[0]!);
    expect(s0).toEqual(snapshot);
  });
});

describe('deriveState', () => {
  const sequence = [
    ...makeAttempts('counting', 1, window5(4), { sessionId: 'a' }),
    ...makeAttempts('addition', 1, window5(1), { sessionId: 'a', startOrder: 6, startSecond: 10 }),
    ...makeAttempts('counting', 1, window5(2), { sessionId: 'b', startSecond: 100 }),
    ...makeAttempts('comparison', 1, [true, false, true], { sessionId: 'b', startOrder: 6, startSecond: 110 }),
  ];

  it('Recalcular da lo mismo', () => {
    expect(deriveState(sequence).decisions).toEqual(deriveState(sequence).decisions);
    expect(deriveState(sequence)).toEqual(deriveState([...sequence].reverse()));
  });

  it('applying one by one equals deriving at once', () => {
    expect(deriveState(sequence)).toEqual(sequence.reduce(applyAttempt, initialState()));
  });

  it('counts a repeated attempt id once and ignores attempts without a skill (v1 data)', () => {
    const legacy = { ...sequence[0]!, id: 'old', skill: undefined } as unknown as Attempt;
    expect(deriveState([...sequence, ...sequence, legacy])).toEqual(deriveState(sequence));
  });

  it('orders by time, then session, then position', () => {
    const [a, b] = makeAttempts('counting', 1, [true, false]);
    const same = { ...b!, submittedAt: a!.submittedAt, sessionId: 's0', order: 9 };
    expect(deriveState([a!, same]).objectives['counting-1'].window).toEqual([same.id, a!.id]);
  });

  it('progress never drops below the consolidated objectives', () => {
    let state = initialState();
    let best = 0;
    const stream = [
      ...makeAttempts('counting', 1, window5(5)),
      ...makeAttempts('counting', 1, window5(0), { startSecond: 20 }),
      ...makeAttempts('addition', 1, window5(1), { startSecond: 40 }),
      ...makeAttempts('addition', 1, window5(5), { startSecond: 60 }),
      ...makeAttempts('counting', 1, window5(1), { startSecond: 80 }),
    ];
    for (const attempt of stream) {
      state = applyAttempt(state, attempt);
      const { consolidated } = progressOf(state);
      expect(consolidated).toBeGreaterThanOrEqual(best);
      best = consolidated;
    }
    expect(best).toBe(2);
  });

  it('is deterministic over many pseudo-random sequences', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let run = 0; run < 30; run++) {
      const skills = ['counting', 'comparison', 'addition'] as const;
      const attempts = Array.from({ length: 80 }, (_, i) =>
        makeAttempts(skills[i % 3]!, 1, [rnd() < 0.6], { startSecond: i, startOrder: i + 1 })[0]!,
      );
      expect(attempts.reduce(applyAttempt, initialState())).toEqual(deriveState(attempts));
      expect(deriveState(attempts)).toEqual(deriveState([...attempts].reverse()));
    }
  });
});

describe('progress', () => {
  it('Sin evaluar no es rendimiento bajo', () => {
    const p = progressOf(apply(makeAttempts('comparison', 1, window5(1))));
    const status = (id: string) => p.objectives.find((o) => o.objective === id)!.status;
    expect(status('comparison-2')).toBe('unassessed');
    expect(status('comparison-1')).toBe('low');
  });

  it('Consolidado se mantiene', () => {
    const s = apply([
      ...makeAttempts('counting', 1, window5(5)),
      ...makeAttempts('counting', 1, window5(2), { startSecond: 20 }),
    ]);
    expect(s.objectives['counting-1'].status).toBe('consolidated');
  });

  it('Dos de catorce', () => {
    const p = progressOf(
      apply([...makeAttempts('counting', 1, window5(5)), ...makeAttempts('addition', 1, window5(4), { startSecond: 20 })]),
    );
    expect(p).toMatchObject({ consolidated: 2, total: 14, percent: 14 });
  });

  it('Detalle tras practicar', () => {
    const attempts = makeAttempts('counting', 1, window5(3));
    const detail = progressOf(apply(attempts)).objectives[0]!;
    expect(detail).toMatchObject({
      objective: 'counting-1',
      answered: 5,
      correctFirstTry: 3,
      lastPracticedAt: attempts[4]!.submittedAt,
    });
    expect(detail.lastDecision?.reason).toContain('3 aciertos');
  });
});

describe('review windows (objective below the skill target)', () => {
  it('a consolidated review says where the skill continues, never "el nivel más alto"', () => {
    const s = apply([
      ...makeAttempts('counting', 1, window5(5)),
      ...makeAttempts('counting', 1, window5(5), { startSecond: 10 }),
    ]);
    expect(s.skills.counting.target).toBe('counting-2');
    const last = s.objectives['counting-1'].lastDecision!;
    expect(last.outcome).toBe('consolidate');
    expect(last.next).toBe('counting-2');
    expect(last.reason).toContain('consolidado como repaso');
    expect(last.reason).toContain('La habilidad sigue en contar (nivel 2)');
    expect(last.reason).not.toContain('el nivel más alto');
  });

  it('a weak review keeps the target and asks for a visual explanation, without starting a recovery', () => {
    const s = apply([
      ...makeAttempts('counting', 1, window5(5)),
      ...makeAttempts('counting', 1, window5(1), { startSecond: 10 }),
    ]);
    const last = s.objectives['counting-1'].lastDecision!;
    expect(last.next).toBe('counting-2');
    expect(last.reason).toContain('repaso con pocos aciertos');
    expect(last.reason).toContain('Hace falta una explicación visual');
    expect(s.skills.counting.remediation).toBeNull();
    expect(nextObjective(s, 'counting')).toBe('counting-2');
  });
});
