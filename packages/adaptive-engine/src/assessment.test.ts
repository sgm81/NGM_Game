import type { Attempt, ExerciseLevel, Skill } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT,
  ASSESSMENT_SKILLS,
  RULE_V1,
  assessmentLevel,
  deriveState,
  nextObjective,
  placeSkills,
  progressOf,
} from './index';
import { makeAttempts } from './test-helpers';

/** Diagnostic answers of one skill, each at the level the staircase asked (from the hits given). */
function diagnose(skill: Skill, hits: boolean[], startOrder = 1): Attempt[] {
  const attempts: Attempt[] = [];
  hits.forEach((ok, i) => {
    const level = assessmentLevel(attempts, skill);
    attempts.push(
      ...makeAttempts(skill, level, [ok], { sessionId: 'dx', startOrder: startOrder + i * 3, startSecond: i }),
    );
  });
  return attempts;
}

describe('assessment staircase (RF04)', () => {
  it('has 9 questions, 3 per skill', () => {
    expect(ASSESSMENT).toMatchObject({ version: 1, questionsPerSkill: 3, totalQuestions: 9 });
  });

  it('Aciertos seguidos suben al nivel 2', () => {
    expect(assessmentLevel([], 'counting')).toBe(1);
    const first = diagnose('counting', [true]);
    expect(assessmentLevel(first, 'counting')).toBe(2);
    expect(assessmentLevel(diagnose('counting', [true, true]), 'counting')).toBe(2);
  });

  it('Un fallo mantiene el nivel 1', () => {
    const missed = diagnose('comparison', [false]);
    expect(assessmentLevel(missed, 'comparison')).toBe(1);
    expect(assessmentLevel(diagnose('comparison', [false, true]), 'comparison')).toBe(1);
    expect(assessmentLevel(diagnose('comparison', [false, false]), 'comparison')).toBe(1);
  });

  it('Acierto y fallo en el nivel 2 no se confirma', () => {
    const answers = diagnose('addition', [true, false]);
    expect(answers.map((a) => a.level)).toEqual([1, 2]);
    expect(assessmentLevel(answers, 'addition')).toBe(1);
  });

  it('depends only on the answers of its own skill', () => {
    const answers = [...diagnose('counting', [true]), ...diagnose('addition', [false])];
    expect(assessmentLevel(answers, 'counting')).toBe(2);
    expect(assessmentLevel(answers, 'comparison')).toBe(1);
  });

  it('ignores a duplicated answer', () => {
    const first = diagnose('counting', [true]);
    expect(assessmentLevel([...first, ...first], 'counting')).toBe(2);
  });
});

describe('placement (RF04, RF06)', () => {
  it('Tres aciertos colocan en el nivel 2, con su decisión explicada', () => {
    const answers = diagnose('counting', [true, true, true]);
    const [decision] = placeSkills(answers);
    expect(decision).toMatchObject({
      outcome: 'place',
      objective: 'counting-2',
      next: 'counting-2',
      correct: 3,
      needsExplanation: false,
      ruleVersion: RULE_V1.version,
    });
    expect(decision!.attemptIds).toEqual(answers.map((a) => a.id));
    expect(decision!.reason).toContain('Diagnóstico de contar');
    expect(decision!.reason).toContain('3 aciertos');
    expect(decision!.reason).toContain('contar (nivel 2)');
  });

  it('Dos secuencias distintas, dos colocaciones explicadas', () => {
    const answers = [...diagnose('addition', [true, true, true], 3), ...diagnose('comparison', [false, false, false], 2)];
    const decisions = placeSkills(answers);
    expect(decisions.map((d) => d.next)).toEqual(['comparison-1', 'addition-2']);
    const low = decisions.find((d) => d.objective === 'comparison-1')!;
    expect(low).toMatchObject({ correct: 0, needsExplanation: true });
    expect(low.reason).toContain('Hace falta una explicación visual');
    expect(low.reason).not.toBe(decisions.find((d) => d.objective === 'addition-2')!.reason);
  });

  it('one level-2 hit and one miss stays at level 1', () => {
    const [d] = placeSkills(diagnose('counting', [true, true, false]));
    expect(d).toMatchObject({ next: 'counting-1', correct: 2, needsExplanation: false });
    expect(d!.reason).toContain('No se confirmó el nivel 2');
  });

  it('places in skill order and skips a skill without answers', () => {
    const answers = [...diagnose('addition', [true]), ...diagnose('counting', [true])];
    expect(placeSkills(answers).map((d) => d.next)).toEqual(['counting-1', 'addition-1']);
  });

  it('Recalcular da lo mismo, in any input order', () => {
    const answers = [...diagnose('counting', [true, true, true]), ...diagnose('comparison', [true, false, true], 2)];
    expect(placeSkills(answers)).toEqual(placeSkills(answers));
    expect(placeSkills([...answers].reverse())).toEqual(placeSkills(answers));
  });
});

describe('el diagnóstico no incluye formas (RF04)', () => {
  it('no hay decisión de colocación de formas y formas sigue en su nivel 1', () => {
    const answers = [...diagnose('counting', [true, true, true]), ...diagnose('addition', [true, true, true], 3)];
    expect(placeSkills(answers).some((d) => d.objective.startsWith('shapes'))).toBe(false);
    const state = deriveState([], { assessment: answers });
    expect(state.skills.shapes.target).toBe('shapes-1');
    expect(state.skills.counting.target).toBe('counting-2');
    expect(ASSESSMENT_SKILLS).toEqual(['counting', 'comparison', 'addition']);
    expect(ASSESSMENT_SKILLS.length * ASSESSMENT.questionsPerSkill).toBe(ASSESSMENT.totalQuestions);
  });
});

describe('placement feeds the adaptation (RF04)', () => {
  const everything = () => [
    ...diagnose('counting', [true, true, true], 1),
    ...diagnose('comparison', [true, false, false], 2),
    ...diagnose('addition', [true, true, true], 3),
  ];

  it('Inicio tras el diagnóstico: the next objectives are the placed ones', () => {
    const state = deriveState([], { assessment: everything() });
    expect(nextObjective(state, 'counting')).toBe('counting-2');
    expect(nextObjective(state, 'comparison')).toBe('comparison-1');
    expect(nextObjective(state, 'addition')).toBe('addition-2');
  });

  it('El diagnóstico no es práctica: no answers, windows or statuses', () => {
    const state = deriveState([], { assessment: everything() });
    for (const o of progressOf(state).objectives) {
      expect(o).toMatchObject({ status: 'unassessed', answered: 0, correctFirstTry: 0 });
    }
    expect(Object.values(state.objectives).every((o) => o.window.length === 0 && o.windowCorrect === 0)).toBe(true);
    expect(state.decisions.map((d) => d.outcome)).toEqual(['place', 'place', 'place']);
  });

  it('practice continues from the placement: a poor window of counting 2 recovers counting 1', () => {
    const practice = makeAttempts('counting', 2, [false, false, false, false, false], { sessionId: 'p1' });
    const state = deriveState(practice, { assessment: everything() });
    expect(state.skills.counting.remediation?.prerequisite).toBe('counting-1');
    expect(state.decisions.map((d) => d.outcome)).toEqual(['place', 'place', 'place', 'remediate']);
  });

  it('Recalcular con diagnóstico da lo mismo', () => {
    const practice = makeAttempts('counting', 2, [true, true, true, true, false], { sessionId: 'p1' });
    const assessment = everything();
    const a = deriveState(practice, { assessment });
    const b = deriveState(practice, { assessment });
    expect(b).toEqual(a);
  });

  it('without assessment nothing changes', () => {
    expect(deriveState([])).toEqual(deriveState([], { assessment: [] }));
    expect(deriveState([]).skills.counting.target).toBe('counting-1');
  });
});

describe('level of the staircase is a valid exercise level', () => {
  it('only returns levels 1 and 2', () => {
    const levels = new Set<ExerciseLevel>();
    for (const hits of [[], [true], [true, true], [false], [true, false]]) {
      levels.add(assessmentLevel(diagnose('counting', hits), 'counting'));
    }
    expect([...levels].sort()).toEqual([1, 2]);
  });
});
