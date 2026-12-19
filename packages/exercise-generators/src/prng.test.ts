import { describe, expect, it } from 'vitest';
import { attemptSeed, createRng, hashSeed } from './prng';

describe('PRNG (D2)', () => {
  it('gives the same sequence for the same string', () => {
    const a = createRng(hashSeed('s1:0:0'));
    const b = createRng(hashSeed('s1:0:0'));
    const seqA = Array.from({ length: 50 }, () => a.next());
    const seqB = Array.from({ length: 50 }, () => b.next());
    expect(seqA).toEqual(seqB);
    const c = createRng(hashSeed('s1:0:1'));
    expect(Array.from({ length: 50 }, () => c.next())).not.toEqual(seqA);
  });

  it('hashes with FNV-1a (known vectors)', () => {
    expect(hashSeed('')).toBe(0x811c9dc5);
    expect(hashSeed('a')).toBe(0xe40c292c);
    expect(attemptSeed('s', 2, 3)).toBe(hashSeed('s:2:3'));
  });

  it('int(1, 10) covers the whole range in 10,000 draws and stays inside it', () => {
    const rng = createRng(hashSeed('range'));
    const seen = new Set<number>();
    for (let i = 0; i < 10_000; i++) {
      const n = rng.int(1, 10);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(10);
      seen.add(n);
    }
    expect([...seen].sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('next() stays in [0, 1)', () => {
    const rng = createRng(1);
    for (let i = 0; i < 10_000; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('pick and shuffle are deterministic and shuffle keeps the elements', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const a = createRng(7);
    const b = createRng(7);
    expect(a.pick(items)).toBe(b.pick(items));
    const shuffled = a.shuffle(items);
    expect(shuffled).toEqual(b.shuffle(items));
    expect([...shuffled].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6]);
    expect(() => a.pick([])).toThrow();
  });
});
