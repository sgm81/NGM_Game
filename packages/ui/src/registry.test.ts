// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../../..');
const REGISTRY = join(root, 'assets/REGISTRO.md');
const ASSET_DIRS = ['packages/ui/src/assets', 'packages/exercise-renderers/src/assets', 'packages/audio-engine/src/assets', 'apps/web/public'];

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

/** Files without a row in the registry (a row mentions the path in backticks). */
export function unregistered(files: string[], registry: string): string[] {
  return files.filter((file) => !registry.includes(`\`${file}\``));
}

describe('asset registry (D9)', () => {
  const registry = readFileSync(REGISTRY, 'utf8');

  it('has a row for every file in the asset folders', () => {
    const files = ASSET_DIRS.flatMap((dir) => listFiles(join(root, dir))).map((f) => relative(root, f));
    expect(files.length).toBeGreaterThan(0);
    expect(unregistered(files, registry)).toEqual([]);
  });

  it('fails when a file is added without a row', () => {
    expect(unregistered(['packages/ui/src/assets/NuevoDibujo.svg'], registry)).toEqual([
      'packages/ui/src/assets/NuevoDibujo.svg',
    ]);
  });

  it('registers the font with its license', () => {
    expect(registry).toMatch(/Fredoka[^\n]*SIL Open Font License/);
  });

  it('has origin, author and license in every row', () => {
    const rows = registry.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Recurso') && !l.startsWith('|---'));
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      const cells = row.split('|').slice(1, -1).map((c) => c.trim());
      expect(cells.length, row).toBe(6);
      expect(cells.every(Boolean), row).toBe(true);
    }
  });
});
