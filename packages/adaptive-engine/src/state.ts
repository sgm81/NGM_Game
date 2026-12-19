import type {
  AdaptiveState,
  Attempt,
  Decision,
  ObjectiveId,
  ObjectiveState,
  Skill,
} from '@nubo/shared-types';
import {
  SKILLS,
  nextLevelOf,
  objectiveId,
  objectiveName,
  objectives,
  parseObjective,
  prerequisiteOf,
} from './objectives';
import { RULE } from './rule';

export function initialState(): AdaptiveState {
  const objectiveStates = {} as Record<ObjectiveId, ObjectiveState>;
  for (const id of objectives) {
    objectiveStates[id] = {
      status: 'unassessed',
      window: [],
      windowCorrect: 0,
      answered: 0,
      correctFirstTry: 0,
      lastPracticedAt: null,
      lastDecision: null,
    };
  }
  const skills = {} as AdaptiveState['skills'];
  for (const skill of SKILLS) skills[skill] = { target: objectiveId(skill, 1), remediation: null };
  return { objectives: objectiveStates, skills, decisions: [] };
}

function reasonFor(
  objective: ObjectiveId,
  correct: number,
  outcome: Decision['outcome'],
  next: ObjectiveId,
  extra: string,
): string {
  const head = `${RULE.windowSize} respuestas de ${objectiveName(objective)} con ${correct} ${
    correct === 1 ? 'acierto' : 'aciertos'
  } al primer intento`;
  let tail: string;
  if (outcome === 'consolidate') {
    tail =
      next === objective
        ? `: consolidado. Sigue en ${objectiveName(next)}, el nivel más alto.`
        : `: consolidado. Pasa a ${objectiveName(next)}.`;
  } else if (outcome === 'stay') {
    tail = `: sigue en ${objectiveName(objective)} con ejemplos nuevos.`;
  } else if (next === objective) {
    tail = `: sigue en ${objectiveName(objective)}, que no tiene prerrequisito. Hace falta una explicación visual.`;
  } else {
    tail = `: recupera ${objectiveName(next)}. Hace falta una explicación visual.`;
  }
  return head + tail + extra;
}

/**
 * Applies one attempt to a state that the caller owns (mutates it). The public
 * functions copy first, so callers never see partial updates.
 */
function step(state: AdaptiveState, attempt: Attempt): void {
  const id = objectiveId(attempt.skill, attempt.level);
  const objective = state.objectives[id];
  const correct = attempt.result === 'correct' && attempt.firstTryUnaided;

  objective.answered += 1;
  if (correct) objective.correctFirstTry += 1;
  objective.lastPracticedAt = attempt.submittedAt;
  objective.window.push(attempt.id);
  if (correct) objective.windowCorrect += 1;
  if (objective.window.length < RULE.windowSize) return;

  // The window is closed: decide.
  const attemptIds = objective.window;
  const hits = objective.windowCorrect;
  objective.window = [];
  objective.windowCorrect = 0;

  const outcome: Decision['outcome'] =
    hits >= RULE.consolidateMin ? 'consolidate' : hits >= RULE.stayMin ? 'stay' : 'remediate';
  if (outcome === 'consolidate') objective.status = 'consolidated';
  else if (objective.status !== 'consolidated') {
    objective.status = outcome === 'stay' ? 'practicing' : 'low';
  }

  const { skill } = parseObjective(id);
  const own = state.skills[skill];
  const prerequisite = prerequisiteOf(id);
  const notes: string[] = [];
  let next: ObjectiveId = id;

  // A recovery that was waiting for this objective ends (or goes one level down).
  for (const other of SKILLS) {
    const remediation = state.skills[other].remediation;
    if (!remediation || remediation.prerequisite !== id) continue;
    if (hits >= RULE.stayMin) {
      state.skills[other].remediation = null;
      notes.push(` Vuelve a ${objectiveName(remediation.from)}.`);
      if (other !== skill || own.target !== id) next = remediation.from;
    } else if (prerequisite) {
      state.skills[other].remediation = { prerequisite, from: remediation.from };
      notes.push(` Recupera ${objectiveName(prerequisite)} antes de volver a ${objectiveName(remediation.from)}.`);
      next = prerequisite;
    } else {
      notes.push(` Sigue en ${objectiveName(id)} antes de volver a ${objectiveName(remediation.from)}.`);
    }
  }

  // The skill's own target.
  if (own.target === id) {
    if (outcome === 'consolidate') {
      const upper = nextLevelOf(id);
      if (upper) own.target = upper;
      next = upper ?? id;
    } else if (outcome === 'stay') {
      next = id;
    } else if (prerequisite) {
      own.remediation = { prerequisite, from: id };
      next = prerequisite;
    } else {
      next = id;
    }
  }

  const decision: Decision = {
    ruleVersion: RULE.version,
    objective: id,
    attemptIds,
    correct: hits,
    outcome,
    next,
    needsExplanation: outcome === 'remediate',
    reason: reasonFor(id, hits, outcome, next, notes.join('')),
    decidedAt: attempt.submittedAt,
  };
  objective.lastDecision = decision;
  state.decisions.push(decision);
}

/** New state after one more attempt. The input state is not modified. */
export function applyAttempt(state: AdaptiveState, attempt: Attempt): AdaptiveState {
  const copy = structuredClone(state);
  step(copy, attempt);
  return copy;
}

/** Order used to replay attempts: submission time, then session, then position. */
export function compareAttempts(a: Attempt, b: Attempt): number {
  if (a.submittedAt !== b.submittedAt) return a.submittedAt < b.submittedAt ? -1 : 1;
  if (a.sessionId !== b.sessionId) return a.sessionId < b.sessionId ? -1 : 1;
  return a.order - b.order;
}

/** Attempts that take part in the adaptation: with a skill, from the local learner. */
function isAdaptive(attempt: Attempt): boolean {
  return Boolean(attempt.skill) && Boolean(attempt.level);
}

/** State after replaying the attempts in order, ignoring duplicates and old attempts without skill. */
export function deriveState(attempts: readonly Attempt[]): AdaptiveState {
  const state = initialState();
  const seen = new Set<string>();
  for (const attempt of [...attempts].sort(compareAttempts)) {
    if (seen.has(attempt.id) || !isAdaptive(attempt)) continue;
    seen.add(attempt.id);
    step(state, attempt);
  }
  return state;
}

/** Objective the next exercise of a skill should practise: the recovery prerequisite or the target. */
export function nextObjective(state: AdaptiveState, skill: Skill): ObjectiveId {
  const { target, remediation } = state.skills[skill];
  return remediation ? remediation.prerequisite : target;
}
