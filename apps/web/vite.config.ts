import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { manifest } from './pwa-manifest';

export default defineConfig({
  // Sub-path where the app is served. '/' locally and in CI; the Pages deploy sets e.g. '/NGM_Game/'.
  base: process.env.NUBO_BASE ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt' without skipWaiting: a new version waits and never reloads an activity (design D2).
      registerType: 'prompt',
      injectRegister: false,
      manifest,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
