/** Thresholds of the adaptation rule (Requisitos-Smartick.md, section 3). Pending specialist review. */
export const RULE_V1 = {
  version: 1,
  /** Answers per window. */
  windowSize: 5,
  /** Correct first-try answers needed to consolidate. */
  consolidateMin: 4,
  /** Correct first-try answers needed to stay (below it, the prerequisite is practised). */
  stayMin: 2,
} as const;

export const RULE = RULE_V1;
