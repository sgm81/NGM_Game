// Fails when the initial load (what index.html links, plus the fonts/images its CSS references)
// is larger than 500 KB gzipped. Run after `vite build` (design D9).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const LIMIT_BYTES = 500 * 1024;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.argv[2] ? resolve(process.argv[2]) : join(root, 'apps/web/dist');

const index = join(dist, 'index.html');
if (!existsSync(index)) {
  console.error(`No build found at ${dist}. Run "pnpm build" first.`);
  process.exit(2);
}

const local = (ref) => ref && !/^(https?:)?\/\//.test(ref) && !ref.startsWith('data:');
const toFile = (ref, from) =>
  ref.startsWith('/') ? join(dist, ref.split(/[?#]/)[0]) : resolve(dirname(from), ref.split(/[?#]/)[0]);

const files = new Set();
function add(file) {
  if (files.has(file) || !existsSync(file)) return;
  files.add(file);
  if (file.endsWith('.css')) {
    const css = readFileSync(file, 'utf8');
    for (const [, ref] of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (local(ref)) add(toFile(ref, file));
    }
  }
}

add(index);
const html = readFileSync(index, 'utf8');
for (const [, ref] of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
  if (local(ref)) add(toFile(ref, index));
}

let total = 0;
for (const file of files) {
  const size = gzipSync(readFileSync(file)).length;
  total += size;
  console.log(`${(size / 1024).toFixed(1).padStart(7)} KB  ${file.slice(dist.length + 1)}`);
}
console.log(`${(total / 1024).toFixed(1).padStart(7)} KB  total gzip (limit ${LIMIT_BYTES / 1024} KB)`);
if (total > LIMIT_BYTES) {
  console.error('Initial load is over the 500 KB budget.');
  process.exit(1);
}
