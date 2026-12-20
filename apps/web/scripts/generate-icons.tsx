// Generates the app icons from the original cloud mascot (design D5).
// Run: pnpm --filter @nubo/web icons   (the PNG/SVG outputs are committed; CI does not run this).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import { MascotArt } from '../../../packages/ui/src/assets/MascotArt';
import { colors } from '../../../packages/ui/src/tokens';

// tsx compiles files outside apps/web with the classic JSX runtime, which needs React in scope.
(globalThis as { React?: unknown }).React = React;

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
mkdirSync(out, { recursive: true });

const mascot = renderToStaticMarkup(
  <svg>
    <MascotArt state="wait" />
  </svg>,
)
  .replace(/^<svg>|<\/svg>$/g, '')
  .replace(
  /var\(--color-([a-z0-9-]+)\)/g,
  (_, name: keyof typeof colors) => colors[name],
);

/** Square icon: sky background plus the mascot centred at `share` of the side. */
function iconSvg(size: number, share: number, rounded: boolean) {
  const scale = (size * share) / 200;
  const offset = (size - 200 * scale) / 2;
  const radius = rounded ? size * 0.22 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${colors['dusk-2']}"/><stop offset="1" stop-color="${colors['dusk-1']}"/>
  </linearGradient></defs>
  <rect width="${size}" height="${size}" rx="${radius}" fill="url(#sky)"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">${mascot}</g>
</svg>`;
}

const png = async (name: string, size: number, share: number) => {
  await sharp(Buffer.from(iconSvg(size, share, false))).png().toFile(resolve(out, name));
  console.log(`${name} ${size}x${size}`);
};

await png('icon-192.png', 192, 0.84);
await png('icon-512.png', 512, 0.84);
await png('icon-maskable-512.png', 512, 0.62); // safe zone: the mascot stays inside the central 80 % circle
await png('apple-touch-icon.png', 180, 0.84); // iOS rounds the corners itself and needs no transparency
writeFileSync(resolve(out, 'favicon.svg'), iconSvg(64, 0.9, true));
console.log('favicon.svg');
