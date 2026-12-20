import { colors } from '../../packages/ui/src/tokens';

/** Web app manifest of Nubo (design D4). Colours come from the palette tokens. */
export const manifest = {
  id: './',
  name: 'Nubo',
  short_name: 'Nubo',
  description: 'Practica contando, comparando y sumando con Nubo.',
  lang: 'es',
  start_url: './',
  scope: './',
  display: 'standalone' as const,
  theme_color: colors['dusk-1'],
  background_color: colors['dusk-1'],
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
