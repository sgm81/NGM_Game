import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FORBIDDEN_IMPORTS = /^(react|react-dom|react\/.*|idb|dexie|fake-indexeddb.*|xstate)$/;
const FORBIDDEN_GLOBALS = /(?<![.\w])(document|window|indexedDB|localStorage|sessionStorage|navigator)\b(?!\s*:)/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return path.endsWith('.ts') && !path.endsWith('.test.ts') ? [path] : [];
  });
}

export function findOffenders(files: string[]): string[] {
  const offenders: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
      if (FORBIDDEN_IMPORTS.test(match[1]!)) offenders.push(`${file}: imports ${match[1]}`);
    }
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    if (FORBIDDEN_GLOBALS.test(code)) offenders.push(`${file}: uses a browser global`);
  }
  return offenders;
}

describe('milestones engine independence (runs in Node, no DOM)', () => {
  it('runs without a browser environment', () => {
    expect('document' in globalThis).toBe(false);
    expect('indexedDB' in globalThis).toBe(false);
  });

  it('declares only the pure engines as dependencies', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    expect(Object.keys(pkg.dependencies ?? {})).toEqual(['@nubo/adaptive-engine', '@nubo/shared-types']);
  });

  it('imports nothing that touches React, the DOM or IndexedDB', () => {
    expect(findOffenders(sourceFiles(join(root, 'src')))).toEqual([]);
  });

  it('the check fails when a file imports react', () => {
    const dir = mkdtempSync(join(tmpdir(), 'nubo-indep-'));
    const bad = join(dir, 'bad.ts');
    writeFileSync(bad, "import { useState } from 'react';\nexport const x = useState;\n");
    expect(findOffenders([bad])).toEqual([`${bad}: imports react`]);
  });
});
