import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { STARS_ACTIVITY_COMPLETE, STARS_FIRST_TRY, STARS_PER_ANSWER } from './rules';

/** A purchase as stored. Spending is the only thing that is stored; earnings are derived. */
export interface Purchase {
  id: string;
  learnerId: string;
  itemId: string;
  /** Price paid, kept so a later price change does not rewrite history. */
  price: number;
  /** ISO 8601 time of the purchase. */
  at: string;
}

export type MovementKind = 'exercises' | 'activity' | 'purchase';

/** An earning before the running balance is known. */
export interface Movement {
  /** Stable id: counting the same thing twice is impossible. */
  id: string;
  kind: MovementKind;
  /** ISO 8601 time. */
  at: string;
  /** Local calendar day, `YYYY-MM-DD`. */
  day: string;
  /** Text for the ledger, in Spanish. */
  concept: string;
  /** Signed change in stars. */
  delta: number;
  /** For purchases: the item bought. */
  itemId?: string;
}

export interface LedgerEntry extends Movement {
  /** Balance after applying this movement, in chronological order. */
  balance: number;
}

export interface Ledger {
  /** Chronological, oldest first. */
  entries: LedgerEntry[];
  balance: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day of an instant. Components of the date, never added milliseconds. */
export function localDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const concepts = {
  exercises: (answered: number, firstTry: number) =>
    `Ejercicios de la actividad: ${plural(answered, 'respondido', 'respondidos')}, ${plural(firstTry, 'acierto a la primera', 'aciertos a la primera')}`,
  activity: 'Actividad de 10 minutos completada',
  purchase: (name: string) => `Compra: ${name}`,
} as const;

/**
 * Stars earned, derived from the stored practice attempts and sessions (RF15). Deterministic and
 * idempotent: attempts are de-duplicated by id and every movement has a stable id, so a reload, a
 * retried save or a repeated record never counts twice. Assessment answers are not passed in.
 */
export function earnedMovements(attempts: readonly Attempt[], sessions: readonly ActivitySession[]): Movement[] {
  const unique = new Map<string, Attempt>();
  for (const attempt of attempts) if (!unique.has(attempt.id)) unique.set(attempt.id, attempt);

  const bySession = new Map<string, Attempt[]>();
  for (const attempt of unique.values()) {
    const list = bySession.get(attempt.sessionId) ?? [];
    list.push(attempt);
    bySession.set(attempt.sessionId, list);
  }

  const movements: Movement[] = [];
  for (const [sessionId, list] of bySession) {
    const answered = list.length;
    const firstTry = list.filter((a) => a.result === 'correct' && a.firstTryUnaided).length;
    const at = list.map((a) => a.submittedAt).reduce((latest, t) => (t > latest ? t : latest));
    movements.push({
      id: `ex:${sessionId}`,
      kind: 'exercises',
      at,
      day: localDay(at),
      concept: concepts.exercises(answered, firstTry),
      delta: answered * STARS_PER_ANSWER + firstTry * STARS_FIRST_TRY,
    });
  }

  const doneSeen = new Set<string>();
  for (const session of sessions) {
    if (session.status !== 'completed' || doneSeen.has(session.id)) continue;
    doneSeen.add(session.id);
    const at = session.completedAt ?? session.updatedAt;
    movements.push({
      id: `done:${session.id}`,
      kind: 'activity',
      at,
      day: localDay(at),
      concept: concepts.activity,
      delta: STARS_ACTIVITY_COMPLETE,
    });
  }
  return movements;
}

const KIND_ORDER: Record<MovementKind, number> = { exercises: 0, activity: 1, purchase: 2 };

/** Concept shown for a purchase; `nameOf` gives the item's name (unknown ids keep a neutral text). */
export function purchaseMovements(purchases: readonly Purchase[], nameOf: (itemId: string) => string | undefined): Movement[] {
  const seen = new Set<string>();
  const movements: Movement[] = [];
  for (const p of purchases) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    movements.push({
      id: `buy:${p.id}`,
      kind: 'purchase',
      at: p.at,
      day: localDay(p.at),
      concept: concepts.purchase(nameOf(p.itemId) ?? 'un objeto'),
      delta: -p.price,
      itemId: p.itemId,
    });
  }
  return movements;
}

export interface LedgerInput {
  attempts: readonly Attempt[];
  sessions: readonly ActivitySession[];
  purchases: readonly Purchase[];
}

/**
 * Every movement in chronological order with its resulting balance. Earnings come before spending
 * when they share a moment. The input order does not matter.
 */
export function buildLedger(input: LedgerInput, nameOf: (itemId: string) => string | undefined = () => undefined): Ledger {
  const all = [...earnedMovements(input.attempts, input.sessions), ...purchaseMovements(input.purchases, nameOf)].sort(
    (a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  );
  let balance = 0;
  const entries = all.map((m) => ({ ...m, balance: (balance += m.delta) }));
  return { entries, balance };
}

export const balanceOf = (input: LedgerInput): number => buildLedger(input).balance;
