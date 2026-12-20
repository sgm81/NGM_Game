import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FORBIDDEN_IMPORTS = /^(react|react-dom|react\/.*|idb|dexie|fake-indexeddb.*)$/;
// Browser APIs reach this package only as injected objects, never as globals.
const FORBIDDEN_GLOBALS = /\b(document|window|indexedDB|localStorage|sessionStorage|navigator|AudioContext)\b/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return path.endsWith('.ts') && !path.endsWith('.test.ts') ? [path] : [];
  });
}

/** Source text without comments. */
const codeOf = (file: string) =>
  readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

describe('audio-engine independence (no React, no DOM globals)', () => {
  it('declares no React, DOM or database dependency', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    const names = Object.keys(pkg.dependencies ?? {});
    expect(names.filter((n) => FORBIDDEN_IMPORTS.test(n))).toEqual([]);
    expect(names.sort()).toEqual(['@nubo/exercise-generators', '@nubo/shared-types']);
  });

  it('imports nothing that touches React, the DOM or IndexedDB', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(join(root, 'src'))) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
        if (FORBIDDEN_IMPORTS.test(match[1]!)) offenders.push(`${file}: imports ${match[1]}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('uses browser APIs only through injected objects', () => {
    const offenders = sourceFiles(join(root, 'src'))
      .filter((file) => FORBIDDEN_GLOBALS.test(codeOf(file)))
      .map((file) => `${file}: uses a browser global`);
    expect(offenders).toEqual([]);
  });
});
