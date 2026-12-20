# Tasks

## 1. Compilación bajo subruta

- [x] 1.1 Leer la `base` de Vite de `NUBO_BASE` con `/` por defecto (D2); verificar que `pnpm build` local sigue generando rutas en `/`
- [x] 1.2 Crear `scripts/check-pages-build.mjs` (D3); verificar que pasa con `NUBO_BASE=/NGM_Game/ pnpm --filter @nubo/web build`

## 2. Publicación

- [x] 2.1 Crear `.github/workflows/deploy.yml` (D1) con las versiones actuales de las acciones de Pages
- [x] 2.2 Activar GitHub Pages con origen «GitHub Actions» en el repositorio (con permiso del usuario)
- [ ] 2.3 Tras el merge, verificar que el flujo publica y que `https://sgm81.github.io/NGM_Game/` carga, registra el service worker y funciona sin conexión (Playwright contra la URL publicada o comprobación manual)

## 3. Documentación

- [x] 3.1 Añadir al `Readme.md` la dirección publicada y cómo instalarla en la tablet; verificar que `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm e2e` pasan

## Workflow follow-up

- Probar la instalación en la tablet real y archivar el cambio.
