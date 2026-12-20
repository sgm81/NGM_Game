# Design

## Context

La CI (`.github/workflows/ci.yml`, trabajo `verify`) corre en PR y en push a `main`. La PWA (`vite-plugin-pwa`) registra el service worker con `virtual:pwa-register`, que respeta la `base` de Vite, y el manifiesto usa rutas relativas (`./`). El repositorio es público, así que GitHub Pages es gratuito.

## Goals / Non-Goals

**Goals:** HTTPS estable para la tablet; publicar solo versiones verificadas; nada de datos personales publicados.

**Non-Goals:** dominio propio, previsualizaciones por PR, control de acceso.

## Decisions

### D1. Flujo separado disparado por `workflow_run`
`deploy.yml` escucha `workflow_run` de `CI` (`completed`, rama `main`) y solo actúa si `conclusion == success` y el evento original es `push`; también admite `workflow_dispatch`. Hace checkout del `head_sha` verificado, compila y publica con `actions/configure-pages`, `upload-pages-artifact` y `deploy-pages` (versiones actuales). Alternativa descartada: añadir el despliegue a `ci.yml`, que mezclaría permisos de escritura de Pages en las ejecuciones de PR.

### D2. Subruta por variable de entorno
`vite.config.ts` usa `base: process.env.NUBO_BASE ?? '/'`; el flujo la toma de `configure-pages` (`base_path` + `/`). En local, en la CI y en los e2e no cambia nada.

### D3. Comprobación del build
`scripts/check-pages-build.mjs <dist> <base>` falla si alguna ruta absoluta de `index.html` no cuelga de la base, si falta el manifiesto enlazado, `sw.js` o los iconos, o si `start_url`/`scope` salen de la base.

## Risks / Trade-offs

- **Cualquiera con el enlace puede abrir la app.** → Aceptado por el usuario; no hay datos en el servidor.
- **Caché del service worker** retrasa ver una versión nueva hasta cerrar y abrir la app. → Es la política de actualización deseada (no interrumpir actividades).
