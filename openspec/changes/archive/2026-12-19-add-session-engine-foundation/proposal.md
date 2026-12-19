# Proposal

## Why

La promesa central de Nubo es un bloque de 10 minutos de práctica activa que se adapta al ritmo del niño. Todas las funciones posteriores (generadores, adaptación, panel familiar, recompensas) dependen de una actividad que mida bien su tiempo, sobreviva a pausas y recargas, y registre cada respuesta exactamente una vez. El repositorio está vacío, así que este cambio también prepara el monorepo, las herramientas y la integración continua sobre las que se construirán los siguientes.

## What Changes

- Crear el monorepo descrito en Stack-Nubo.md, limitado a lo que este cambio necesita: `apps/web`, `packages/exercise-engine` y `packages/shared-types`, con TypeScript, Vite, Vitest, Playwright y un workflow de GitHub Actions que comprueba tipos, ejecuta pruebas y compila en cada pull request.
- Añadir un motor de sesión de actividad, independiente del framework, que acumula solo tiempo activo, se pausa y se reanuda, y se cierra exactamente una vez a los 600 segundos activos (RF05, RF22).
- Contar las respuestas enviadas antes del límite y dejar sin evaluar la pregunta pendiente al llegar al límite (RF05).
- Guardar la sesión en el navegador para que una recarga recupere el ejercicio pendiente, su fase y el tiempo restante (RF08, RF22).
- Hacer idempotente el registro de intentos para que una doble pulsación o un guardado reintentado nunca cree un segundo intento (RF08).
- Ofrecer una fuente de ejercicios de prueba y una pantalla web mínima (empezar, responder, pausar, reanudar, aviso de fin de actividad) para poder probar los recorridos de principio a fin.

**Cobertura RF:** RF05, RF08 y RF22. Toca parcialmente RF20 (un envío produce un intento) solo en lo que exige la idempotencia.

**Fuera de alcance:**
- Generadores de ejercicios, variantes con semilla y validadores (RF19, RF21); la fuente de prueba devuelve ejercicios fijos.
- Dificultad adaptativa y dominio (RF06), diagnóstico (RF04).
- Selección antes de enviar, renderizadores reales de ejercicios, audio y teclado en pantalla (RF07, RF20, RF21).
- Contenido del resumen de la actividad (tiempo activo, aciertos al primer intento, ayudas). Este cambio solo termina la actividad y muestra un marcador provisional.
- Perfiles, panel familiar, calendario, progreso y recompensas (RF01–RF03, RF09–RF18).
- Manifiesto PWA, service worker y caché sin conexión; backend, cuentas y sincronización (fase 2).

## Capabilities

### New Capabilities
- `activity-session`: ciclo de vida de una actividad de práctica: reloj de tiempo activo, pausa y reanudación, el límite de 600 segundos, el cierre exactamente una vez y el tratamiento de los envíos cerca del límite.
- `session-recovery`: guardar en el dispositivo una actividad en curso, recuperarla tras una recarga y registrar cada intento exactamente una vez pese a dobles envíos o reintentos.

### Modified Capabilities
Ninguna (no hay specs previas).

## Impact

- Código nuevo: configuración raíz del workspace, `apps/web`, `packages/exercise-engine`, `packages/shared-types`, `.github/workflows/ci.yml`.
- Dependencias nuevas: workspace de pnpm, TypeScript, Vite, React, XState, un envoltorio de IndexedDB, Vitest, Playwright.
- Datos: primer esquema local de sesiones e intentos en IndexedDB. Los IDs de intento se crean en el cliente para que la sincronización de la fase 2 pueda eliminar duplicados.
- Entorno de desarrollo: Node ≥ 22.20 y pnpm mediante Corepack.
