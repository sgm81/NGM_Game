import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FORBIDDEN_IMPORTS = /^(react|react-dom|react\/.*|idb|dexie|fake-indexeddb.*)$/;
const FORBIDDEN_GLOBALS = /\b(document|window|indexedDB|localStorage|sessionStorage|navigator)\b/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return path.endsWith('.ts') && !path.endsWith('.test.ts') ? [path] : [];
  });
}

describe('engine independence (RF: engine must not depend on React or storage)', () => {
  it('declares no React, DOM or database dependency', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    const names = Object.keys(pkg.dependencies ?? {});
    expect(names.filter((n) => FORBIDDEN_IMPORTS.test(n))).toEqual([]);
    expect(names.sort()).toEqual(['@nubo/shared-types', 'xstate']);
  });

  it('imports nothing that touches React, the DOM or IndexedDB', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(join(root, 'src'))) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
        if (FORBIDDEN_IMPORTS.test(match[1]!)) offenders.push(`${file}: imports ${match[1]}`);
      }
      const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      if (FORBIDDEN_GLOBALS.test(code)) offenders.push(`${file}: uses a browser global`);
    }
    expect(offenders).toEqual([]);
  });
});
