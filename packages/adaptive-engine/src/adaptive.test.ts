import type { Attempt } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import {
  RULE_V1,
  applyAttempt,
  deriveState,
  initialState,
  nextObjective,
  objectives,
  prerequisiteOf,
  progressOf,
} from './index';
import { makeAttempts, window5 } from './test-helpers';

const apply = (attempts: Attempt[]) => attempts.reduce(applyAttempt, initialState());

describe('objectives and prerequisites', () => {
  it('defines six objectives', () => {
    expect(objectives).toEqual([
      'counting-1', 'counting-2', 'comparison-1', 'comparison-2', 'addition-1', 'addition-2',
    ]);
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
    expect(s.skills.addition.remediation).toEqual({ prerequisite: 'counting-1', from: 'addition-1' });
  });

  it('Sin prerrequisito se mantiene el objetivo', () => {
    const s = apply(makeAttempts('counting', 1, window5(0)));
    expect(nextObjective(s, 'counting')).toBe('counting-1');
    expect(s.decisions[0]).toMatchObject({ outcome: 'remediate', next: 'counting-1', needsExplanation: true });
    expect(s.objectives['counting-1'].status).toBe('low');
  });

  it('Recuperación superada', () => {
    const s = apply([
      ...makeAttempts('addition', 1, window5(1)),
      ...makeAttempts('counting', 1, window5(3), { startSecond: 20 }),
    ]);
    expect(s.skills.addition.remediation).toBeNull();
    expect(nextObjective(s, 'addition')).toBe('addition-1');
    expect(s.decisions[1]!.reason).toContain('Vuelve a sumar (nivel 1)');
  });

  it('a failed recovery applies the rule to the prerequisite (one level further down)', () => {
    const reachLevel2 = [
      ...makeAttempts('addition', 1, window5(5)),
      ...makeAttempts('addition', 2, window5(0), { startSecond: 10 }),
    ];
    const s = apply([...reachLevel2, ...makeAttempts('addition', 1, window5(1), { startSecond: 20 })]);
    expect(s.skills.addition.remediation).toEqual({ prerequisite: 'counting-1', from: 'addition-2' });
    expect(nextObjective(s, 'addition')).toBe('counting-1');
    const back = apply([...reachLevel2, ...makeAttempts('addition', 1, window5(3), { startSecond: 20 })]);
    expect(back.skills.addition.remediation).toBeNull();
    expect(nextObjective(back, 'addition')).toBe('addition-2');
  });

  it('a failed recovery of an objective without prerequisite keeps practising it', () => {
    const s = apply([
      ...makeAttempts('addition', 1, window5(1)),
      ...makeAttempts('counting', 1, window5(0), { startSecond: 20 }),
    ]);
    expect(nextObjective(s, 'addition')).toBe('counting-1');
    expect(s.skills.addition.remediation?.from).toBe('addition-1');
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

  it('Dos de seis', () => {
    const p = progressOf(
      apply([...makeAttempts('counting', 1, window5(5)), ...makeAttempts('addition', 1, window5(4), { startSecond: 20 })]),
    );
    expect(p).toMatchObject({ consolidated: 2, total: 6, percent: 33 });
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
