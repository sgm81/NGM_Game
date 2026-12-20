# Design

## Context

- `apps/web` es Vite 7 + React 19; hoy no tiene `public/`, manifiesto ni service worker. `index.html` solo define `lang="es"`, viewport y título.
- Los datos viven en IndexedDB (no dependen del service worker). La actividad en curso se recupera tras una recarga (`session-recovery`).
- La mascota está dibujada en `packages/ui/src/assets/MascotArt.tsx` con colores `var(--color-*)` de `tokens.css`; los iconos deben salir de ella y de esos valores.
- La prueba `registry.test.ts` exige una fila en `assets/REGISTRO.md` por cada archivo de `apps/web/public/`.
- Playwright arranca `vite build && vite preview` en el puerto 4173, así que el service worker (que solo existe en el empaquetado) se puede probar de verdad. `scripts/check-bundle-size.mjs` mide solo lo enlazado desde `index.html`.

## Goals / Non-Goals

**Goals:**
- App instalable y totalmente usable sin red tras la primera visita.
- Actualizaciones que nunca cortan una actividad ni muestran avisos al niño.
- Iconos originales reproducibles.

**Non-Goals:**
- Push, sincronización en segundo plano, backend, avisos de actualización.

## Decisions

### D1. `vite-plugin-pwa` 2.0.0 con `generateSW`

Licencia MIT, mantenida, compatible con Vite 7 (peer `^7`), basada en Workbox (MIT). Se usa la estrategia `generateSW` con `globPatterns` que cubren `**/*.{js,css,html,svg,png,ico,woff2,webmanifest}`, de modo que precachea todo el empaquetado, incluida la fuente. `navigateFallback: 'index.html'` para que cualquier navegación sin red cargue la carcasa. Alternativa descartada: service worker escrito a mano (más código propio que mantener y probar).

### D2. Actualización: instalar en segundo plano, aplicar al arrancar

`registerType: 'prompt'` sin `skipWaiting` ni `clientsClaim` en actualizaciones: el service worker nuevo se instala y queda en espera, de modo que la pestaña o app abierta sigue con la versión que cargó (la actividad no se interrumpe y no hay mezcla de archivos de dos versiones). Se aplica cuando se cierra la app y se vuelve a abrir. Además, un módulo `pwa.ts` registra el service worker y, si el worker en espera se detecta durante los primeros segundos tras el arranque (cuando todavía no puede haber actividad en curso), lo activa y recarga; si se detecta más tarde se ignora y espera al siguiente arranque. La decisión es una función pura (`shouldApplyUpdate(msDesdeArranque)`) con prueba Vitest. Sin interfaz: no hay botón ni aviso. Alternativa descartada: `autoUpdate` (recarga la página en mitad de la actividad).

### D3. Primera instalación

En la primera visita no hay versión anterior, por lo que el worker se activa y toma el control (`clientsClaim` solo aplica a esa primera activación porque el worker nuevo en actualizaciones espera). El precaché se completa en segundo plano; la prueba Playwright espera a `navigator.serviceWorker.ready` y a que la página esté controlada antes de cortar la red.

### D4. Manifiesto

`name`/`short_name`: «Nubo»; `lang: es`; `display: standalone`; sin `orientation` fijo (la tableta se usa en ambas orientaciones); `start_url` y `scope` `./`; `theme_color` = `--color-dusk-1` (`#3B2C85`) y `background_color` = `--color-dusk-1` también, para que el arranque no parpadee con otro color que el cielo; `id` `./`. Iconos: 192 y 512 (`any`) y 512 `maskable`. Lo genera el plugin desde `vite.config.ts`, con los colores importados de un único sitio. Una prueba comprueba que coinciden con `tokens.css`.

### D5. Iconos desde la mascota

`apps/web/scripts/generate-icons.tsx` (con `tsx`) renderiza `MascotArt` en estado `wait` a SVG con `react-dom/server`, sustituye `var(--color-x)` por los valores de `tokens.css`, la coloca sobre un fondo de cielo `dusk-1` y la rasteriza con `sharp` a 192, 512, 512 maskable (mascota al 62 % para respetar la zona segura), 180 (`apple-touch-icon`, sin transparencia) y un `favicon.svg`. Los PNG resultantes se versionan en `apps/web/public/` (el guion no corre en el CI) y se registran como originales.

### D6. iPadOS

`index.html` añade `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-title` «Nubo», `apple-mobile-web-app-status-bar-style` `black-translucent`, `theme-color`, `<link rel="apple-touch-icon">` y `viewport-fit=cover`. `black-translucent` deja el cielo bajo la barra de estado; se comprueba que el contenido respeta las áreas seguras con una captura en el iPad (manual, ver riesgos).

### D7. CI

`checkout` v7, `setup-node` v7, `upload-artifact` v7 y `pnpm/action-setup` v6 (se verificó que existen las etiquetas `.0.0` y las últimas son 7.0.1, 7.2.0, 7.0.2 y 6.1.1). Se añade el paso de instalar Playwright solo con Chromium sin cambios.

## Risks / Trade-offs

- **Safari de iPad y el almacenamiento**: iPadOS puede purgar datos de sitios no usados durante semanas; instalar en la pantalla de inicio lo reduce. Fuera de control del código.
- **Solo se puede verificar en Chromium en el CI**: el comportamiento exacto de «Añadir a pantalla de inicio» en Safari se prueba a mano en la tableta (sección «Cómo instalarla» de la PR).
- **Versión en espera durante semanas**: si la app nunca se cierra del todo, la versión nueva tarda en aplicarse; es el precio de no interrumpir. Aceptable para uso familiar.
- **Caché con versión nueva incompleta**: Workbox descarga el precaché nuevo completo antes de activarlo, de modo que no hay estados mezclados.
