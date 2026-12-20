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
import { placeSkills } from './assessment';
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
  review = false,
): string {
  const head = `${RULE.windowSize} respuestas de ${objectiveName(objective)} con ${correct} ${
    correct === 1 ? 'acierto' : 'aciertos'
  } al primer intento`;
  let tail: string;
  if (review) {
    // The objective was practised as a review (a lower level, or a prerequisite being
    // recovered by another skill): the skill keeps its own target.
    const result =
      outcome === 'consolidate'
        ? 'consolidado como repaso'
        : outcome === 'stay'
          ? 'repaso con resultado intermedio'
          : 'repaso con pocos aciertos';
    tail = `: ${result}. La habilidad sigue en ${objectiveName(next)}.${
      outcome === 'remediate' ? ' Hace falta una explicación visual.' : ''
    }`;
  } else if (outcome === 'consolidate') {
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
  return head + tail;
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
  // An answer to the prerequisite given in the turn of a skill that is recovering it
  // also fills that recovery's own window.
  const recoveringSkill = turnSkillOf(attempt);
  const recovery = state.skills[recoveringSkill].remediation;
  const inRecovery = recovery !== null && recovery.prerequisite === id;
  if (inRecovery) {
    recovery.window.push(attempt.id);
    if (correct) recovery.windowCorrect += 1;
  }
  if (objective.window.length >= RULE.windowSize) closeObjectiveWindow(state, attempt, id);
  if (inRecovery && recovery.window.length >= RULE.windowSize) closeRecovery(state, attempt, recoveringSkill);
}

function closeObjectiveWindow(state: AdaptiveState, attempt: Attempt, id: ObjectiveId): void {
  const objective = state.objectives[id];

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
  let next: ObjectiveId = id;
  const review = own.target !== id;

  // The skill's own target.
  if (review) {
    // Where the skill really continues: its recovery prerequisite, if any, or its target.
    next = nextObjective(state, skill);
  } else {
    if (outcome === 'consolidate') {
      const upper = nextLevelOf(id);
      if (upper) own.target = upper;
      next = upper ?? id;
    } else if (outcome === 'stay') {
      next = id;
    } else if (prerequisite) {
      own.remediation = { prerequisite, from: id, window: [], windowCorrect: 0 };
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
    reason: reasonFor(id, hits, outcome, next, review),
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

export interface DeriveOptions {
  /** Answers of the completed initial assessment (RF04). They place the skills; they are not practice. */
  assessment?: readonly Attempt[];
}

/**
 * State after replaying the attempts in order, ignoring duplicates and old attempts without skill.
 * The placement of the initial assessment sets the starting objective of each skill and is recorded
 * among the decisions; it does not count in any window, answer total or status.
 */
export function deriveState(attempts: readonly Attempt[], options: DeriveOptions = {}): AdaptiveState {
  const state = initialState();
  for (const decision of placeSkills(options.assessment ?? [])) {
    state.skills[parseObjective(decision.next).skill].target = decision.next;
    state.decisions.push(decision);
  }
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

/** Skill whose turn an attempt was answered in: the skills take turns by position in the activity. */
export function turnSkillOf(attempt: Attempt): Skill {
  return SKILLS[(attempt.order - 1) % SKILLS.length]!;
}

/** The recovery window of a skill closed: go back to the original objective, or recover one level further. */
function closeRecovery(state: AdaptiveState, attempt: Attempt, skill: Skill): void {
  const remediation = state.skills[skill].remediation!;
  const { prerequisite, from } = remediation;
  const hits = remediation.windowCorrect;
  const attemptIds = remediation.window;
  const deeper = prerequisiteOf(prerequisite);
  const head = `Recuperación de ${objectiveName(prerequisite)} para ${objectiveName(from)}: ${
    RULE.windowSize
  } respuestas con ${hits} ${hits === 1 ? 'acierto' : 'aciertos'} al primer intento`;
  let outcome: Decision['outcome'];
  let next: ObjectiveId;
  let tail: string;
  if (hits >= RULE.stayMin) {
    outcome = 'resume';
    next = from;
    state.skills[skill].remediation = null;
    tail = `: vuelve a ${objectiveName(from)}.`;
  } else if (deeper) {
    outcome = 'remediate';
    next = deeper;
    state.skills[skill].remediation = { prerequisite: deeper, from, window: [], windowCorrect: 0 };
    tail = `: recupera ${objectiveName(deeper)}. Hace falta una explicación visual.`;
  } else {
    outcome = 'remediate';
    next = prerequisite;
    state.skills[skill].remediation = { prerequisite, from, window: [], windowCorrect: 0 };
    tail = `: sigue en ${objectiveName(prerequisite)}, que no tiene prerrequisito. Hace falta una explicación visual.`;
  }
  state.decisions.push({
    ruleVersion: RULE.version,
    objective: prerequisite,
    attemptIds,
    correct: hits,
    outcome,
    next,
    needsExplanation: outcome === 'remediate',
    reason: head + tail,
    decidedAt: attempt.submittedAt,
  });
}
