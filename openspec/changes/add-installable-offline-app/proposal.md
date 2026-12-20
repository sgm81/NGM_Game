# Proposal

## Why

Nubo se va a usar en una tableta, en casa y en el coche, donde la conexión no está garantizada. `Stack-Nubo.md` fija que la aplicación sea una PWA con service worker que conserve la aplicación y sus recursos tras la primera carga, pero hoy no hay manifiesto, ni iconos, ni service worker: sin red, la app no abre, y en el iPad no se puede añadir a la pantalla de inicio a pantalla completa. Además, el CI muestra avisos de obsolescencia de Node 20 por las versiones de las acciones de GitHub.

## What Changes

- **Manifiesto web** «Nubo» en castellano, modo `standalone`, con colores de tema y de fondo tomados de la paleta, y orientación libre (se usa en vertical y en horizontal).
- **Iconos originales** derivados de la mascota nube (192, 512, maskable 512, `apple-touch-icon` 180 y favicon), generados por un guion reproducible y registrados en `assets/REGISTRO.md`.
- **Service worker** (con `vite-plugin-pwa`, MIT) que precachea la carcasa de la app y todos los recursos del empaquetado (JS, CSS, fuente, iconos), de modo que tras la primera visita se pueda completar una actividad entera sin red.
- **Política de actualización silenciosa**: una versión nueva nunca interrumpe una actividad; se instala en segundo plano y se aplica en el siguiente arranque de la app. Sin avisos ni botones dirigidos al niño.
- **Meta etiquetas de iPadOS** para que «Añadir a pantalla de inicio» abra la app a pantalla completa, con el icono y el título correctos.
- **Mantenimiento de CI**: subir las acciones de `ci.yml` a sus versiones mayores actuales (`actions/checkout` v7, `actions/setup-node` v7, `actions/upload-artifact` v7, `pnpm/action-setup` v6).

### Fuera de alcance

- Notificaciones push, sincronización en segundo plano, copia de datos en la nube o backend.
- Cualquier cambio en la lógica de actividad, adaptación, audio o generación de ejercicios.
- Aviso o botón de «hay una versión nueva» (ni para el niño ni en el panel adulto; podría añadirse con el panel adulto).
- Distribución en tiendas de aplicaciones.

Cubre: RF08 y RF22 (el trabajo y la actividad en curso se conservan, ahora también sin red y a través de una actualización). Cumple el apartado «Uso sin conexión» de `Stack-Nubo.md`; el requisito de calidad «respuestas pendientes conservadas sin conexión» de `openspec/config.yaml`.

## Capabilities

### New Capabilities
- `offline-app`: instalación en la pantalla de inicio (manifiesto, iconos, meta etiquetas de iPadOS), uso completo sin conexión tras la primera visita y política de actualización que no interrumpe la actividad.

### Modified Capabilities
<!-- Ninguna: no cambia ningún requisito de las capacidades existentes. -->

## Impact

- `apps/web`: `vite.config.ts` (plugin PWA), `index.html` (meta etiquetas, manifiesto), `src/main.tsx` y un módulo nuevo de registro del service worker, `public/` con los iconos.
- `apps/web/scripts/`: guion de generación de iconos desde la mascota.
- `assets/REGISTRO.md`: filas de los iconos.
- `.github/workflows/ci.yml`: versiones de las acciones.
- Dependencias nuevas: `vite-plugin-pwa` (MIT, y con él `workbox-build` y `workbox-window`, MIT); de desarrollo, `sharp` (Apache-2.0), `tsx` (MIT) para generar los iconos y `workbox-window` (MIT, necesario en el empaquetado).
- El presupuesto de 500 KB gzip de la carga inicial no cambia (el service worker y el registro son pequeños y el precaché no cuenta como carga inicial).
