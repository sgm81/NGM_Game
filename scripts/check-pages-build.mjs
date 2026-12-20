// Checks that a build made for a sub-path (GitHub Pages) points every asset at that sub-path.
// Usage: node scripts/check-pages-build.mjs <distDir> <base>   e.g. apps/web/dist /NGM_Game/
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [dist, base] = process.argv.slice(2);
if (!dist || !base || !base.startsWith('/') || !base.endsWith('/')) {
  console.error('Usage: check-pages-build.mjs <distDir> <base starting and ending with />');
  process.exit(2);
}

const problems = [];
const html = readFileSync(join(dist, 'index.html'), 'utf8');

// Every root-absolute src/href in index.html must live under the base.
for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
  if (!url.startsWith(base)) problems.push(`index.html references ${url} outside ${base}`);
}
if (!html.includes(`${base}manifest.webmanifest`)) problems.push('index.html does not link the manifest under the base');

for (const file of ['sw.js', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png']) {
  if (!existsSync(join(dist, file))) problems.push(`missing ${file}`);
}

const manifest = JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8'));
for (const key of ['start_url', 'scope']) {
  if (manifest[key]?.startsWith('/') && !manifest[key].startsWith(base)) {
    problems.push(`manifest ${key} ${manifest[key]} is outside ${base}`);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Pages build OK under ${base}`);
