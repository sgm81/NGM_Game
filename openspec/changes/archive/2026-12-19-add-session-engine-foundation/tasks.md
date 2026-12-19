# Tasks

## 1. Monorepo y herramientas

- [x] 1.1 Añadir el `package.json` raíz (privado, `packageManager` pnpm, `engines.node >=22.20`), `.nvmrc`, `pnpm-workspace.yaml` (`apps/*`, `packages/*`), `.gitignore` y `tsconfig.base.json` (estricto); verificar que `corepack enable && pnpm install` funciona
- [x] 1.2 Crear `packages/shared-types` y `packages/exercise-engine` como paquetes TypeScript de solo código fuente con Vitest configurado; verificar que `pnpm -r typecheck` y `pnpm -r test` pasan con una prueba provisional
- [x] 1.3 Montar `apps/web` con Vite, React y TypeScript importando ambos paquetes mediante enlaces del workspace; verificar que `pnpm --filter web build` funciona y que `pnpm --filter web dev` sirve la página
- [x] 1.4 Añadir Playwright a `apps/web` (Chromium) con una prueba básica que carga la página; verificar que `pnpm --filter web e2e` pasa
- [x] 1.5 Añadir `.github/workflows/ci.yml` (Node 22.20, caché de pnpm) que ejecute comprobación de tipos, Vitest, build y Playwright en los pull requests; verificar que el workflow pasa en verde en una rama de prueba

## 2. Tipos compartidos y puertos del motor

- [x] 2.1 Definir `Exercise`, `ActivitySession`, `Attempt`, `SessionStatus` y `ExercisePhase` en `packages/shared-types` con los campos de intento que exige session-recovery (RF08); verificar que la comprobación de tipos pasa
- [x] 2.2 Definir los puertos del motor (`Clock`, `ExerciseSource`, `SessionRepository`, `IdFactory`) y los dobles de prueba (reloj falso, repositorio en memoria, fuente de prueba con retardo) en `packages/exercise-engine`; verificar con una prueba unitaria que maneja el reloj falso y el repositorio en memoria

## 3. Motor de sesión de actividad (RF05, RF22)

- [x] 3.1 Implementar los estados de la máquina XState `idle → loading → running{presenting, evaluating, feedback} ↔ paused`, `hidden` y el final `completed`, con el modelo de segmentos de tiempo activo (diseño D3); verificar con los escenarios de Vitest: el reloj arranca con el primer ejercicio listo, el tiempo de corrección cuenta, y se excluye el tiempo de carga y de página oculta
- [x] 3.2 Implementar pausa y reanudación conservando el mismo ejercicio y su fase; verificar con los escenarios de Vitest «Una pausa en 04:00 deja 06:00» y «Al reanudar se muestra el mismo ejercicio»
- [x] 3.3 Implementar la transición diferida de fin de tiempo y el cierre único; verificar con los escenarios de Vitest «Cierre a los 600 segundos» y «El cierre no se repite» (exactamente un aviso de cierre)
- [x] 3.4 Implementar las reglas de envío en el límite (`timeUpPending`, tiempo de envío capturado en `SUBMIT`, ejercicio sin contestar excluido, entradas tras el cierre ignoradas); verificar con los cuatro escenarios de Vitest correspondientes, incluido el caso de 599,5 s / 600,4 s
- [x] 3.5 Añadir la simulación de dos ritmos (respuestas cada 10 s y cada 40 s) y el caso de «cuarto ejercicio tras tres en un minuto»; verificar que ambos terminan a los 600 segundos activos con distinto número de intentos
- [x] 3.6 Verificar que el paquete del motor no depende de React, del DOM ni de IndexedDB añadiendo una comprobación (lint de `dependencies` del paquete o prueba de importaciones) que falle si se introduce alguna

## 4. Persistencia y recuperación (RF08, RF22)

- [x] 4.1 Hacer que el motor llame a `saveSession` al empezar, al presentar un ejercicio, al enviar, al pausar, al reanudar y al cerrar, además de cada 5 segundos activos mientras está en marcha; verificar con el repositorio en memoria que cada evento y cada punto de control producen un guardado
- [x] 4.2 Implementar la restauración desde una sesión guardada (siempre en `paused`, mismo ejercicio y orden de opciones, tiempo activo guardado; las sesiones completadas siguen completadas); verificar con los escenarios de Vitest de recuperación tras recarga, 06:00 restantes tras recargar y actividad completada que no se reabre
- [x] 4.3 Generar el ID de intento en `SUBMIT` y descartar un segundo `SUBMIT` durante la evaluación; verificar en Vitest «Una doble pulsación crea un intento» y «Recargar tras enviar no duplica»
- [x] 4.4 Implementar el repositorio de IndexedDB en `apps/web` con `idb` (base de datos `nubo` v1, almacenes `sessions` y `attempts`, `add` con `ConstraintError` tratado como éxito); verificar con `fake-indexeddb` que un ID de intento repetido deja un solo registro y que `loadActive` devuelve la sesión guardada
- [x] 4.5 Añadir la cola de guardado con reintentos y el indicador `unsaved`, y la alternativa en memoria cuando IndexedDB no está disponible; verificar «El guardado falla y luego funciona» con un repositorio que rechaza una vez

## 5. Banco de pruebas web

- [x] 5.1 Implementar la fuente de ejercicios de prueba («toca el número N», orden de opciones derivado del índice del ejercicio) y un hook que crea la máquina con los puertos reales y traduce `visibilitychange`; verificar con una prueba de componente que ocultar la página envía `PAGE_HIDDEN`
- [x] 5.2 Construir la pantalla mínima de actividad: empezar, ejercicio con opciones, envío, pausa/reanudación, barra de tiempo restante, indicador de no guardado y marcador provisional de fin de actividad, con controles de al menos 44×44 px CSS y foco visible; verificar a mano en el servidor de desarrollo y con la prueba básica de Playwright actualizada

## 6. Verificación de extremo a extremo

- [x] 6.1 Playwright con `page.clock`: pausar en 04:00, esperar, reanudar y comprobar que quedan 06:00; recargar en 04:00 y comprobar el mismo ejercicio y 06:00 restantes tras reanudar
- [x] 6.2 Playwright con `page.clock`: una doble pulsación en enviar registra un intento; un envío en 599,5 s cuenta; llegar a 600 s con una pregunta pendiente muestra la pantalla final y no registra intento para ella; recargar tras el cierre muestra la actividad completada
- [x] 6.3 Añadir al `README.md` una sección breve de puesta en marcha (Node 22.20, Corepack, comandos de pnpm) y verificar que un clon limpio puede ejecutar la instalación, las pruebas y los e2e siguiéndola

## Workflow follow-up

- Archivar el cambio cuando el pull request esté fusionado y la integración continua en verde.
