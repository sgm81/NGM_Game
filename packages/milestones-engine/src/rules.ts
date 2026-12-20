/**
 * Thresholds of the milestones (RF16). The requirements leave them undefined: this is a simple,
 * explainable proposal PENDING PEDAGOGICAL REVIEW. Changing them recalculates the diplomas.
 */
export const MILESTONES_RULE_V1 = {
  version: 1,
  /** Completed activities that give a diploma. */
  activityCounts: [1, 5, 10],
  /** Consecutive practice days that give a diploma. */
  streakDays: [3, 7],
} as const;

export const MILESTONES_RULE = MILESTONES_RULE_V1;
