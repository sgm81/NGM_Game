import { parseObjective } from '@nubo/adaptive-engine';
import type { ObjectiveId } from '@nubo/shared-types';
import type { MilestoneDef } from '@nubo/milestones-engine';
import type { DiplomaMotif } from '@nubo/ui';

/** The drawing of a milestone: the skill and level, the steps of activities, or the days of a streak. */
export function artOf(def: MilestoneDef): { motif: DiplomaMotif; tier: number } {
  if (def.kind === 'objective') {
    const { skill, level } = parseObjective(def.objective as ObjectiveId);
    return { motif: skill, tier: level };
  }
  if (def.kind === 'activities') return { motif: 'activities', tier: def.count === 1 ? 1 : def.count! >= 10 ? 3 : 2 };
  return { motif: 'streak', tier: def.count! };
}
