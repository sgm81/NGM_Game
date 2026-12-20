import type { ActivitySession, Attempt } from '@nubo/shared-types';
import { describe, expect, it } from 'vitest';
import { CATALOG, SLOTS, SLOT_OWNER, itemById } from './catalog';
import { balanceOf, buildLedger, earnedMovements, localDay, type Purchase } from './ledger';
import { purchase, sanitizeEquipped, toggleEquipped, type Wardrobe } from './shop';

let n = 0;
function answers(sessionId: string, results: Array<'hit' | 'miss' | 'aided'>, at = '2026-03-02T10:00:00.000Z'): Attempt[] {
  const base = Date.parse(at);
  return results.map((r, i) => ({
    id: `a-${++n}`,
    learnerId: 'local',
    sessionId,
    exerciseId: `${sessionId}-${i}`,
    skill: 'counting',
    level: 1,
    template: 'counting',
    comboKey: `c:${i}`,
    answerOptionId: 'n1',
    result: r === 'miss' ? 'incorrect' : 'correct',
    firstTryUnaided: r === 'hit',
    order: i + 1,
    activeMsAtSubmit: i * 1000,
    submittedAt: new Date(base + i * 1000).toISOString(),
  }));
}

function session(id: string, completedAt: string | null): ActivitySession {
  return {
    id,
    status: completedAt ? 'completed' : 'paused',
    activeMs: 0,
    currentExercise: null,
    phase: null,
    exercisesPresented: 0,
    attemptCount: 0,
    pendingAttempt: null,
    unansweredExerciseIds: [],
    startedAt: '2026-03-02T10:00:00.000Z',
    updatedAt: completedAt ?? '2026-03-02T10:05:00.000Z',
    completedAt,
  };
}

const hits = (k: number) => Array<'hit'>(k).fill('hit');
const bought = (id: string, itemId: string, price: number, at: string): Purchase => ({ id, learnerId: 'local', itemId, price, at });

describe('earning', () => {
  it('Ganancia de una actividad: 12 answers, 8 at first try, completed = 25', () => {
    const results = [...hits(8), 'miss', 'miss', 'aided', 'aided'] as Array<'hit' | 'miss' | 'aided'>;
    const attempts = answers('s1', results);
    const ledger = buildLedger({ attempts, sessions: [session('s1', '2026-03-02T10:10:00.000Z')], purchases: [] });
    expect(ledger.balance).toBe(12 + 8 + 5);
    expect(ledger.entries.map((e) => e.delta)).toEqual([20, 5]);
  });

  it('«Volver a ver» es ayuda (RF22): da la estrella de responder, no la de a la primera y sin ayuda', () => {
    // One correct answer with help (aided) and one correct without: 1 + 2 stars, not completed.
    const attempts = answers('s1', ['aided', 'hit']).map((a, i) =>
      i === 0 ? { ...a, exposure: { mode: 'brief' as const, plannedMs: 4000, shownMs: 8000, shown: ['objects' as const], hidden: [], replays: 1, visualSupport: true } } : a,
    );
    expect(attempts[0]!.result).toBe('correct');
    expect(balanceOf({ attempts, sessions: [session('s1', null)], purchases: [] })).toBe(1 + 2);
  });

  it('Fallar no resta: ten misses and not completed = 10, never negative', () => {
    const attempts = answers('s1', Array<'miss'>(10).fill('miss'));
    const ledger = buildLedger({ attempts, sessions: [session('s1', null)], purchases: [] });
    expect(ledger.balance).toBe(10);
    expect(ledger.entries.every((e) => e.delta > 0)).toBe(true);
  });

  it('Una actividad sin completar no da la bonificación', () => {
    const attempts = answers('s1', hits(4));
    expect(balanceOf({ attempts, sessions: [session('s1', null)], purchases: [] })).toBe(8);
  });

  it('el diagnóstico no da estrellas: sin intentos de práctica no hay movimientos', () => {
    const ledger = buildLedger({ attempts: [], sessions: [], purchases: [] });
    expect(ledger.entries).toEqual([]);
    expect(ledger.balance).toBe(0);
  });

  it('a session with no answers and not completed gives nothing, a completed one gives 5', () => {
    expect(earnedMovements([], [session('s1', null)])).toEqual([]);
    expect(earnedMovements([], [session('s1', '2026-03-02T10:10:00.000Z')]).map((m) => m.delta)).toEqual([5]);
  });

  it('Intentos repetidos: a duplicated attempt id and a duplicated session do not add', () => {
    const attempts = answers('s1', hits(3));
    const input = { attempts: [...attempts, attempts[0]!], sessions: [session('s1', '2026-03-02T10:10:00.000Z'), session('s1', '2026-03-02T10:10:00.000Z')], purchases: [] };
    expect(balanceOf(input)).toBe(6 + 5);
  });

  it('Mismo resultado siempre, whatever the order of the input', () => {
    const a = answers('s1', hits(3), '2026-03-02T10:00:00.000Z');
    const b = answers('s2', [...hits(2), 'miss'], '2026-03-03T10:00:00.000Z');
    const sessions = [session('s1', '2026-03-02T10:10:00.000Z'), session('s2', '2026-03-03T10:10:00.000Z')];
    const purchases = [bought('p1', 'tutu-violet', 10, '2026-03-04T09:00:00.000Z')];
    const one = buildLedger({ attempts: [...a, ...b], sessions, purchases });
    const two = buildLedger({ attempts: [...b, ...a].reverse(), sessions: [...sessions].reverse(), purchases });
    expect(two).toEqual(one);
    expect(JSON.stringify(buildLedger({ attempts: [...a, ...b], sessions, purchases }))).toBe(JSON.stringify(one));
  });
});

describe('ledger', () => {
  it('Cada movimiento muestra sus datos: day, concept, delta and balance', () => {
    const attempts = answers('s1', hits(10));
    const ledger = buildLedger(
      {
        attempts,
        sessions: [session('s1', '2026-03-02T10:10:00.000Z')],
        purchases: [bought('p1', 'tutu-violet', 10, '2026-03-02T12:00:00.000Z')],
      },
      (id) => itemById(id)?.name,
    );
    expect(ledger.entries.map((e) => [e.kind, e.delta, e.balance])).toEqual([
      ['exercises', 20, 20],
      ['activity', 5, 25],
      ['purchase', -10, 15],
    ]);
    const last = ledger.entries[2]!;
    expect(last.concept).toBe('Compra: Tutú violeta');
    expect(last.day).toBe(localDay('2026-03-02T12:00:00.000Z'));
    expect(ledger.entries[0]!.concept).toContain('10 respondidos');
  });

  it('El saldo es la suma and the last balance is the current one', () => {
    const attempts = answers('s1', hits(20));
    const purchases = [bought('p1', 'tutu-gold', 20, '2026-03-02T12:00:00.000Z'), bought('p2', 'bow-gold', 10, '2026-03-02T12:01:00.000Z')];
    const ledger = buildLedger({ attempts, sessions: [session('s1', '2026-03-02T10:10:00.000Z')], purchases });
    const sum = ledger.entries.reduce((total, e) => total + e.delta, 0);
    expect(ledger.balance).toBe(sum);
    expect(ledger.entries.at(-1)!.balance).toBe(ledger.balance);
    expect(ledger.entries.every((e) => e.balance >= 0)).toBe(true);
  });

  it('a duplicated purchase id is counted once', () => {
    const attempts = answers('s1', hits(10));
    const p = bought('p1', 'tutu-violet', 10, '2026-03-02T12:00:00.000Z');
    expect(balanceOf({ attempts, sessions: [], purchases: [p, p] })).toBe(10);
  });

  it('days are the local calendar day, also around the daylight saving change', () => {
    const iso = '2026-03-29T00:30:00.000Z';
    const d = new Date(iso);
    const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect(localDay(iso)).toBe(expected);
  });
});

describe('shop', () => {
  const attempts = answers('s1', hits(10)); // 20 stars
  const base = { attempts, sessions: [] as ActivitySession[], purchases: [] as Purchase[] };
  const request = (itemId: string) => ({ itemId, purchaseId: 'p-new', learnerId: 'local', at: '2026-03-02T12:00:00.000Z' });

  it('catalog: unique ids, valid slots, positive integer prices, owners', () => {
    expect(new Set(CATALOG.map((i) => i.id)).size).toBe(CATALOG.length);
    for (const item of CATALOG) {
      expect(SLOTS).toContain(item.slot);
      expect(Number.isInteger(item.price) && item.price > 0).toBe(true);
    }
    for (const slot of SLOTS) {
      expect(CATALOG.some((i) => i.slot === slot)).toBe(true);
      expect(['ballerina', 'nubo']).toContain(SLOT_OWNER[slot]);
    }
  });

  it('one activity buys something: affordable items exist with 25 stars, and with the smallest activity of 10 answers', () => {
    expect(CATALOG.some((i) => i.price <= 20)).toBe(true);
    expect(Math.min(...CATALOG.map((i) => i.price))).toBeLessThanOrEqual(10);
  });

  it('Compra con saldo: returns a purchase to record', () => {
    const result = purchase(base, request('tutu-violet'));
    expect(result).toEqual({ ok: true, purchase: { id: 'p-new', learnerId: 'local', itemId: 'tutu-violet', price: 10, at: '2026-03-02T12:00:00.000Z' } });
  });

  it('Saldo insuficiente: nothing to record and it says how many stars are missing', () => {
    const poor = { ...base, attempts: answers('s2', hits(3)) }; // 6 stars
    expect(purchase(poor, request('tutu-violet'))).toEqual({ ok: false, reason: 'insufficient', missing: 4 });
    expect(balanceOf(poor)).toBe(6);
  });

  it('exactly enough is enough', () => {
    expect(purchase({ ...base, attempts: answers('s3', hits(5)) }, request('tutu-violet')).ok).toBe(true);
  });

  it('Ya poseído: not charged again', () => {
    const owned = { ...base, purchases: [bought('p0', 'tutu-violet', 10, '2026-03-02T11:00:00.000Z')] };
    expect(purchase(owned, request('tutu-violet'))).toEqual({ ok: false, reason: 'owned' });
  });

  it('Cuando el saldo cambia entre medias: the decision uses the stored history', () => {
    const spent = { ...base, purchases: [bought('p0', 'crown-tiara', 30, '2026-03-02T11:00:00.000Z')] }; // 20 - 30 would be negative, so use more stars
    const rich = { ...spent, attempts: answers('s4', hits(15)) }; // 30 stars - 30 = 0
    expect(purchase(rich, request('tutu-violet'))).toEqual({ ok: false, reason: 'insufficient', missing: 10 });
  });

  it('unknown items are refused', () => {
    expect(purchase(base, request('nope'))).toEqual({ ok: false, reason: 'unknown' });
  });

  it('equip: only owned items, one per slot, toggling takes it off', () => {
    const owned = new Set(['tutu-violet', 'tutu-mint']);
    let w: Wardrobe = { learnerId: 'local', equipped: {} };
    w = toggleEquipped(w, 'tutu-violet', owned);
    expect(w.equipped).toEqual({ tutu: 'tutu-violet' });
    w = toggleEquipped(w, 'tutu-mint', owned);
    expect(w.equipped).toEqual({ tutu: 'tutu-mint' });
    expect(toggleEquipped(w, 'tutu-gold', owned)).toBe(w);
    w = toggleEquipped(w, 'tutu-mint', owned);
    expect(w.equipped).toEqual({});
  });

  it('sanitizeEquipped drops unknown, unowned and misplaced items', () => {
    const owned = new Set(['tutu-violet']);
    expect(sanitizeEquipped({ tutu: 'tutu-violet', hair: 'tutu-violet', crown: 'crown-tiara', bow: 'zzz' }, owned)).toEqual({ tutu: 'tutu-violet' });
  });
});
