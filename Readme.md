# Nubo

Aplicación web (PWA) de aprendizaje adaptativo en la que un niño practica de forma autónoma en actividades de 10 minutos y la familia sigue su progreso. Los requisitos están en [Requisitos-Smartick.md](Requisitos-Smartick.md) y la arquitectura en [Stack-Nubo.md](Stack-Nubo.md). Las specs y los cambios planificados se gestionan con [OpenSpec](https://github.com/Fission-AI/OpenSpec) en `openspec/`.

## Puesta en marcha

Requisitos: Node **22.20 o superior** (ver `.nvmrc`) y pnpm, cuya versión fija el repositorio mediante Corepack.

```sh
corepack enable        # una vez por máquina; activa la versión de pnpm fijada
pnpm install
```

Si tu máquina no permite `corepack enable`, ejecuta cualquiera de los comandos siguientes como `corepack pnpm <comando>`.

## Comandos habituales

| Comando | Qué hace |
|---|---|
| `pnpm --filter @nubo/web dev` | Arranca la aplicación en http://localhost:5173 |
| `pnpm typecheck` | Comprueba los tipos de todos los paquetes |
| `pnpm test` | Pruebas unitarias y de componentes (Vitest) |
| `pnpm build` | Comprueba tipos y compila la aplicación web |
| `pnpm --filter @nubo/web exec playwright install chromium` | Descarga el navegador para las pruebas de extremo a extremo (una vez) |
| `pnpm e2e` | Pruebas de extremo a extremo (Playwright). Compila y sirve la aplicación por sí mismo |

## Estructura

| Ruta | Contenido |
|---|---|
| `apps/web/` | PWA en React: pantalla de actividad y almacenamiento en IndexedDB |
| `packages/exercise-engine/` | Máquina de estados de la sesión y reloj de tiempo activo. Sin dependencias de React ni de almacenamiento |
| `packages/shared-types/` | Tipos compartidos por el motor y la aplicación |
| `openspec/` | Specs (`specs/`) y cambios planificados (`changes/`) |

## Notas

- El progreso se guarda en el navegador (IndexedDB). Borrar los datos del sitio lo elimina. Si IndexedDB no está disponible, la aplicación sigue funcionando pero avisa de que una recarga perderá el progreso.
- Los ejercicios son provisionales y fijos («toca el número N») hasta que lleguen los generadores en un cambio posterior.
