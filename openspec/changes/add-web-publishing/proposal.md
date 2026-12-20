# Proposal

## Why

Nubo ya se puede instalar y funciona sin conexión, pero el service worker solo se activa si la app se sirve por HTTPS, y hasta ahora solo corre en el ordenador de desarrollo. Para instalarla en la tablet hace falta publicarla en una dirección HTTPS estable.

## What Changes

- Publicación automática en GitHub Pages (`https://sgm81.github.io/NGM_Game/`) cada vez que la CI pasa en `main`, y también a mano desde Actions.
- La app se puede compilar bajo una subruta (`NUBO_BASE`); en local y en la CI sigue usando `/`.
- Una comprobación del build publicado: todos los recursos, el manifiesto y el service worker cuelgan de la subruta.
- Readme con la dirección y cómo instalarla.

### Fuera de alcance

- Dominio propio, servidor o backend; los datos del niño siguen solo en el dispositivo (IndexedDB) y no se publican.
- Entornos de previsualización por PR.
- Restringir quién puede abrir la app: cualquiera con el enlace puede usarla (el usuario lo ha aceptado).

Cubre: soporte de despliegue para RF07/RF08 en la tablet (instalación y uso sin conexión). No cambia ningún requisito funcional.

## Capabilities

### New Capabilities
- `web-publishing`: publicación automática de la app compilada bajo la subruta de GitHub Pages, solo tras una CI en verde.

### Modified Capabilities
<!-- Ninguna. -->

## Impact

- `.github/workflows/deploy.yml` nuevo (se dispara al terminar `CI` en `main`); `apps/web/vite.config.ts` (`base` desde `NUBO_BASE`); `scripts/check-pages-build.mjs`; `Readme.md`.
- Configuración del repositorio: GitHub Pages con origen «GitHub Actions» (activado con permiso del usuario).
