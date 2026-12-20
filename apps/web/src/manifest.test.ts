// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { colors } from '../../../packages/ui/src/tokens';
import { manifest } from '../pwa-manifest';

describe('web app manifest (offline-app)', () => {
  it('is Nubo, in Spanish, standalone', () => {
    expect(manifest).toMatchObject({ name: 'Nubo', short_name: 'Nubo', lang: 'es', display: 'standalone' });
  });

  it('uses palette colours for theme and background', () => {
    expect(Object.values(colors)).toContain(manifest.theme_color);
    expect(Object.values(colors)).toContain(manifest.background_color);
  });

  it('declares 192, 512 and maskable 512 icons', () => {
    const icons = manifest.icons.map((i) => `${i.sizes}:${i.purpose ?? 'any'}`);
    expect(icons).toEqual(['192x192:any', '512x512:any', '512x512:maskable']);
  });
});
