import type { Attempt } from '@nubo/shared-types';

export interface SupportRow {
  /** Answers given. */
  answered: number;
  /** Correct at the first try and without help (the same measure the adaptation uses). */
  hits: number;
  /** Times the child asked to see the stimulus again («volver a ver»). */
  helps: number;
}

/** Practice split by whether the stimulus was on screen when the child answered (RF21, RF22). */
export interface SupportReport {
  withSupport: SupportRow;
  withoutSupport: SupportRow;
}

/**
 * A pure function of the attempts. An answer is «sin apoyo visual» when its stimulus was covered at the
 * moment of answering; the rest, including every answer saved before RF21 (no `exposure`), are «con apoyo».
 */
export function supportReport(attempts: readonly Attempt[]): SupportReport {
  const report: SupportReport = {
    withSupport: { answered: 0, hits: 0, helps: 0 },
    withoutSupport: { answered: 0, hits: 0, helps: 0 },
  };
  const seen = new Set<string>();
  for (const a of attempts) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    const row = a.exposure?.visualSupport === false ? report.withoutSupport : report.withSupport;
    row.answered += 1;
    if (a.result === 'correct' && a.firstTryUnaided) row.hits += 1;
    row.helps += a.exposure?.replays ?? 0;
  }
  return report;
}
