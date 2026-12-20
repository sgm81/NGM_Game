import type { Attempt, Decision, ExerciseLevel, Skill } from '@nubo/shared-types';
import { SKILLS, SKILL_NAMES, objectiveId, objectiveName } from './objectives';
import { RULE } from './rule';

/** Initial assessment (RF04). Like the adaptation thresholds, pending specialist review. */
export const ASSESSMENT_RULE_V1 = {
  version: 1,
  /** Questions per skill. */
  questionsPerSkill: 3,
  /** Questions in the whole assessment: the skills take turns, counting first. */
  totalQuestions: 9,
  /** Safety net: the assessment closes after this much active time. It is not expected to act. */
  maxActiveMs: 15 * 60_000,
} as const;

export const ASSESSMENT = ASSESSMENT_RULE_V1;

const isHit = (a: Attempt) => a.result === 'correct' && a.firstTryUnaided;

/** The valid answers of a skill, in the order they were given. */
function answersOf(answers: readonly Attempt[], skill: Skill): Attempt[] {
  const seen = new Set<string>();
  return answers
    .filter((a) => a.skill === skill && a.level && !seen.has(a.id) && seen.add(a.id))
    .sort((a, b) => a.order - b.order);
}

/**
 * Level of the next assessment question of a skill: a staircase that depends only on the earlier
 * answers of that skill. First question level 1; second level 2 after a hit; third level 2 after
 * two hits. Anything else stays at level 1.
 */
export function assessmentLevel(answers: readonly Attempt[], skill: Skill): ExerciseLevel {
  const own = answersOf(answers, skill);
  if (own.length === 1) return isHit(own[0]!) ? 2 : 1;
  if (own.length === 2) return isHit(own[0]!) && isHit(own[1]!) ? 2 : 1;
  return 1;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * One placement decision per skill that has answers: level 2 only if both level-2 questions were
 * hit, level 1 otherwise. Pure: the same answers always give the same decisions.
 */
export function placeSkills(answers: readonly Attempt[]): Decision[] {
  const decisions: Decision[] = [];
  for (const skill of SKILLS) {
    const own = answersOf(answers, skill);
    if (own.length === 0) continue;
    const hits = own.filter(isHit).length;
    const upper = own.filter((a) => a.level === 2);
    const level: ExerciseLevel = upper.length >= 2 && upper.every(isHit) ? 2 : 1;
    const target = objectiveId(skill, level);
    const needsExplanation = hits === 0;
    const head = `Diagnóstico de ${SKILL_NAMES[skill]}: ${plural(own.length, 'respuesta', 'respuestas')} con ${plural(
      hits,
      'acierto',
      'aciertos',
    )} al primer intento. `;
    const body =
      level === 2
        ? `Acertó las dos de nivel 2: empieza en ${objectiveName(target)}.`
        : `No se confirmó el nivel 2: empieza en ${objectiveName(target)}.`;
    decisions.push({
      ruleVersion: RULE.version,
      objective: target,
      attemptIds: own.map((a) => a.id),
      correct: hits,
      outcome: 'place',
      next: target,
      needsExplanation,
      reason: head + body + (needsExplanation ? ' Hace falta una explicación visual.' : ''),
      decidedAt: own[own.length - 1]!.submittedAt,
    });
  }
  return decisions;
}
