import type { AdaptiveState, Decision, ObjectiveId, ObjectiveStatus } from '@nubo/shared-types';
import { objectives } from './objectives';

export interface ObjectiveProgress {
  objective: ObjectiveId;
  status: ObjectiveStatus;
  answered: number;
  correctFirstTry: number;
  lastPracticedAt: string | null;
  lastDecision: Decision | null;
}

export interface Progress {
  consolidated: number;
  /** Objectives defined, always visible next to `consolidated`. */
  total: number;
  /** Whole percentage: consolidated / total. */
  percent: number;
  objectives: ObjectiveProgress[];
}

/** Consolidated objectives over defined objectives, plus the detail of each (RF10, data only). */
export function progressOf(state: AdaptiveState): Progress {
  const detail = objectives.map((objective): ObjectiveProgress => {
    const s = state.objectives[objective];
    return {
      objective,
      status: s.status,
      answered: s.answered,
      correctFirstTry: s.correctFirstTry,
      lastPracticedAt: s.lastPracticedAt,
      lastDecision: s.lastDecision,
    };
  });
  const consolidated = detail.filter((o) => o.status === 'consolidated').length;
  return {
    consolidated,
    total: objectives.length,
    percent: Math.round((consolidated / objectives.length) * 100),
    objectives: detail,
  };
}
