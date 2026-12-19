// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { colors, contrastPairs, MIN_CONTRAST, type ContrastPair } from './tokens';

export function failingPairs(palette: Record<string, string>, pairs: readonly ContrastPair[]) {
  return pairs
    .map((pair) => ({
      ...pair,
      ratio: contrastRatio(palette[pair.fg]!, palette[pair.bg]!),
      min: MIN_CONTRAST[pair.kind],
    }))
    .filter((p) => p.ratio < p.min);
}

describe('contrast (WCAG)', () => {
  it('computes known ratios', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 1);
  });

  it('every declared text pair reaches 4.5:1 and every mark pair 3:1', () => {
    const failing = failingPairs(colors, contrastPairs);
    expect(failing.map((p) => `${p.fg}/${p.bg} ${p.ratio.toFixed(2)} < ${p.min} (${p.use})`)).toEqual([]);
  });

  it('fails when a pair is lowered below its minimum', () => {
    const washedOut = { ...colors, 'ink-soft': '#9C95C8' };
    const failing = failingPairs(washedOut, contrastPairs);
    expect(failing.some((p) => p.fg === 'ink-soft')).toBe(true);
  });

  it('declares only known colors', () => {
    for (const pair of contrastPairs) {
      expect(colors).toHaveProperty(pair.fg);
      expect(colors).toHaveProperty(pair.bg);
    }
  });
});
