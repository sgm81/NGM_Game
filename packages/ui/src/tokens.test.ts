// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tokens } from './tokens';

function readThemeBlock(): Record<string, string> {
  const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
  const block = /@theme\s+static\s*{([\s\S]*?)}/.exec(css)?.[1] ?? '';
  const out: Record<string, string> = {};
  for (const match of block.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    const [, name, value] = match;
    if (name!.endsWith('-*')) continue;
    out[name!] = value!.trim();
  }
  return out;
}

describe('design tokens', () => {
  it('tokens.css (@theme) and tokens.ts declare the same names and values', () => {
    expect(readThemeBlock()).toEqual(tokens);
  });
});
