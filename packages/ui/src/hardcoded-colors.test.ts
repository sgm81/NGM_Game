// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../../..');
const SCANNED = ['apps/web/src', 'packages/ui/src', 'packages/exercise-renderers/src'];
const COLOR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

export function filesWithHandWrittenColors(files: Array<{ path: string; text: string }>): string[] {
  return files.filter((f) => COLOR.test(f.text)).map((f) => f.path);
}

describe('no hand-written colors outside the tokens (D9)', () => {
  it('apps/web/src, packages/ui/src and packages/exercise-renderers/src only use design tokens', () => {
    const files = SCANNED.flatMap((dir) => listFiles(join(root, dir)))
      .map((f) => relative(root, f))
      .filter((f) => /\.(tsx?|css)$/.test(f))
      .filter((f) => !/\/tokens\.(ts|css)$/.test(f) && !/\.test\.tsx?$/.test(f))
      .map((path) => ({ path, text: readFileSync(join(root, path), 'utf8') }));
    expect(files.length).toBeGreaterThan(5);
    expect(filesWithHandWrittenColors(files)).toEqual([]);
  });

  it('detects a hex, rgb() or hsl() color and reports the file', () => {
    const found = filesWithHandWrittenColors([
      { path: 'a.tsx', text: 'const c = "#fff";' },
      { path: 'b.css', text: 'a { color: rgb(1 2 3); }' },
      { path: 'c.css', text: 'a { color: hsl(10 20% 30%); }' },
      { path: 'd.tsx', text: 'style={{ fill: "var(--color-ink)" }}' },
    ]);
    expect(found).toEqual(['a.tsx', 'b.css', 'c.css']);
  });
});
