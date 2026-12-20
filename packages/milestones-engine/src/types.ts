import type { ObjectiveId } from '@nubo/shared-types';

export type MilestoneKind = 'objective' | 'activities' | 'streak';

export interface MilestoneDef {
  /** Unique inside the subject: `objetivo:counting-1`, `actividades:5`, `racha:3`. */
  id: string;
  kind: MilestoneKind;
  objective?: ObjectiveId;
  /** Activities or days to reach (activities and streak). */
  count?: number;
  /** Short name for the adult. */
  name: string;
  /** The rule in plain words, for the adult. */
  rule: string;
}

export interface ObjectiveGuide {
  objective: ObjectiveId;
  title: string;
  practises: string;
  helpAtHome: string[];
  watchFor: string;
}

export interface GeneralGuide {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface Subject {
  id: string;
  name: string;
  objectives: readonly ObjectiveId[];
  /** Sessions carry no subject yet: only a subject that says so counts them for activity and streak milestones. */
  countsSessions: boolean;
  milestones: readonly MilestoneDef[];
  guides: readonly ObjectiveGuide[];
  general: readonly GeneralGuide[];
}

export interface Diploma {
  /** `<subject>/<milestone id>`. */
  id: string;
  subject: string;
  milestone: string;
  /** ISO instant of the data that closed the milestone. */
  earnedAt: string;
  /** Local calendar day, `YYYY-MM-DD`. */
  day: string;
  /** Session of the data that closed the milestone, when known. */
  sessionId: string | null;
}

export interface MilestoneStatus {
  def: MilestoneDef;
  diploma: Diploma | null;
  /** Progress towards a pending milestone; null when it has no numeric progress. */
  progress: { current: number; target: number } | null;
}
