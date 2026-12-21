import { describe, expect, it } from 'vitest';
import { checkGateAnswer, createGateQuestion } from './gate';
import { parseRoute } from './route';

describe('question for adults', () => {
  it('uses factors 3–9 and 6–9 and the answer is their product', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const q = createGateQuestion();
      expect(q.a).toBeGreaterThanOrEqual(3);
      expect(q.a).toBeLessThanOrEqual(9);
      expect(q.b).toBeGreaterThanOrEqual(6);
      expect(q.b).toBeLessThanOrEqual(9);
      expect(q.answer).toBe(q.a * q.b);
      seen.add(`${q.a}x${q.b}`);
    }
    expect(seen.size).toBe(28);
  });

  it('never repeats the previous question, even when the generator insists', () => {
    const previous = { a: 7, b: 8, answer: 56 };
    // First draw gives exactly 7 × 8 (0.57 → 7, 0.5 → 8); the second a different pair.
    const draws = [4 / 7 + 0.01, 0.5, 0, 0];
    const q = createGateQuestion(() => draws.shift() ?? 0, previous);
    expect([q.a, q.b]).toEqual([3, 6]);
  });

  it('accepts only a whole number written in digits that equals the product', () => {
    const q = { a: 7, b: 8, answer: 56 };
    expect(checkGateAnswer(q, '56')).toBe(true);
    expect(checkGateAnswer(q, ' 56 ')).toBe(true);
    for (const wrong of ['', '   ', '54', 'cincuenta y seis', '56.0', '56,5', '5.6e1', '-56', '0x38', '056a', '+56']) {
      expect(checkGateAnswer(q, wrong), wrong).toBe(false);
    }
  });
});

describe('routes', () => {
  it('the panel lives under #/familia', () => {
    expect(parseRoute('#/familia')).toEqual({ kind: 'family', section: 'progreso' });
    expect(parseRoute('#/familia/')).toEqual({ kind: 'family', section: 'progreso' });
    expect(parseRoute('#/familia/progreso')).toEqual({ kind: 'family', section: 'progreso' });
    expect(parseRoute('#/familia/calendario')).toEqual({ kind: 'family', section: 'calendario' });
  });

  it('an unknown section of the panel still asks the gate (it is not the child screen)', () => {
    expect(parseRoute('#/familia/otra/cosa')).toEqual({ kind: 'family', section: 'progreso' });
    expect(parseRoute('#/familia/ajustes-raros')).toEqual({ kind: 'family', section: 'progreso' });
    expect(parseRoute('#/familia/ajustes')).toEqual({ kind: 'family', section: 'ajustes' });
  });

  it('anything else is the child screen', () => {
    for (const hash of ['', '#', '#/', '#/familiar', '#familia', '#/otra']) {
      expect(parseRoute(hash).kind, hash).toBe('child');
    }
  });
});
