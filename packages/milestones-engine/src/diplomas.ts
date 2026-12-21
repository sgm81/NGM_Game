import { deriveState } from '@nubo/adaptive-engine';
import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { SUBJECTS, diplomaId } from './subjects';
import type { Diploma, MilestoneDef, MilestoneStatus, Subject } from './types';

export interface MilestoneInput {
  attempts: readonly Attempt[];
  /** Practice sessions (not the assessment). */
  sessions: readonly ActivitySession[];
  /** Answers of the completed initial assessment, as the adaptation receives them. */
  assessment?: readonly Attempt[];
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day of an instant, from the components of the date (never adding milliseconds). */
export function localDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const moved = new Date(y, m - 1, d + delta);
  return `${moved.getFullYear()}-${pad(moved.getMonth() + 1)}-${pad(moved.getDate())}`;
}

const byCompletion = (a: ActivitySession, b: ActivitySession) => {
  const x = a.completedAt!;
  const y = b.completedAt!;
  return x === y ? (a.id < b.id ? -1 : 1) : x < y ? -1 : 1;
};

function completedSessions(sessions: readonly ActivitySession[]): ActivitySession[] {
  const seen = new Set<string>();
  const out: ActivitySession[] = [];
  for (const s of sessions) {
    if (s.status !== 'completed' || !s.completedAt || seen.has(s.id)) continue;
    seen.add(s.id);
    out.push(s);
  }
  return out.sort(byCompletion);
}

interface PracticeDay {
  day: string;
  /** First session completed that day. */
  first: ActivitySession;
}

function practiceDays(done: readonly ActivitySession[]): PracticeDay[] {
  const days = new Map<string, PracticeDay>();
  for (const s of done) {
    const day = localDay(s.completedAt!);
    if (!days.has(day)) days.set(day, { day, first: s });
  }
  return [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
}

/** Diplomas of one subject, oldest first. Pure: same data, same result, whatever the order. */
function subjectDiplomas(subject: Subject, input: MilestoneInput): Diploma[] {
  const diplomas: Diploma[] = [];
  const make = (def: MilestoneDef, earnedAt: string, sessionId: string | null) =>
    diplomas.push({
      id: diplomaId(subject.id, def.id),
      subject: subject.id,
      milestone: def.id,
      earnedAt,
      day: localDay(earnedAt),
      sessionId,
    });

  const state = deriveState(input.attempts, { assessment: input.assessment });
  const sessionOfAttempt = new Map(input.attempts.map((a) => [a.id, a.sessionId]));
  const done = subject.countsSessions ? completedSessions(input.sessions) : [];
  const days = practiceDays(done);

  for (const def of subject.milestones) {
    if (def.kind === 'objective') {
      const decision = state.decisions.find((d) => d.objective === def.objective && d.outcome === 'consolidate');
      if (decision) make(def, decision.decidedAt, sessionOfAttempt.get(decision.attemptIds.at(-1)!) ?? null);
    } else if (def.kind === 'activities') {
      const session = done[def.count! - 1];
      if (session) make(def, session.completedAt!, session.id);
    } else {
      let run = 0;
      for (let i = 0; i < days.length; i++) {
        run = i > 0 && days[i]!.day === shiftDay(days[i - 1]!.day, 1) ? run + 1 : 1;
        if (run >= def.count!) {
          const reached = days[i]!;
          make(def, reached.first.completedAt!, reached.first.id);
          break;
        }
      }
    }
  }
  return diplomas;
}

/** Every diploma earned, in registry order, oldest first inside a subject. Each exists once, with its date. */
export function earnedDiplomas(input: MilestoneInput, subjects: readonly Subject[] = SUBJECTS): Diploma[] {
  return subjects.flatMap((subject) =>
    subjectDiplomas(subject, input).sort((a, b) => (a.earnedAt === b.earnedAt ? (a.id < b.id ? -1 : 1) : a.earnedAt < b.earnedAt ? -1 : 1)),
  );
}

/** Length of the practice run that ends today or yesterday (it is still alive); 0 otherwise. */
function currentStreak(days: readonly PracticeDay[], today: string): number {
  const last = days.at(-1);
  if (!last || (last.day !== today && last.day !== shiftDay(today, -1))) return 0;
  let run = 1;
  for (let i = days.length - 1; i > 0 && days[i - 1]!.day === shiftDay(days[i]!.day, -1); i--) run++;
  return run;
}

/** Every milestone of a subject with its diploma, or its progress if pending. `now` is injected. */
export function milestoneStatuses(subject: Subject, input: MilestoneInput, now: Date): MilestoneStatus[] {
  const earned = new Map(subjectDiplomas(subject, input).map((d) => [d.milestone, d]));
  const done = subject.countsSessions ? completedSessions(input.sessions) : [];
  const streak = currentStreak(practiceDays(done), localDay(now.toISOString()));
  return subject.milestones.map((def) => {
    const diploma = earned.get(def.id) ?? null;
    let progress: MilestoneStatus['progress'] = null;
    if (!diploma && def.kind === 'activities') progress = { current: Math.min(done.length, def.count! - 1), target: def.count! };
    if (!diploma && def.kind === 'streak') progress = { current: Math.min(streak, def.count! - 1), target: def.count! };
    return { def, diploma, progress };
  });
}

export const subjectById = (id: string, subjects: readonly Subject[] = SUBJECTS): Subject | undefined =>
  subjects.find((s) => s.id === id);
