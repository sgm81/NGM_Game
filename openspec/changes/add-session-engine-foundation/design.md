# Design

## Context

El repositorio solo contiene los documentos de requisitos. Stack-Nubo.md fija el stack de la fase 1 (TypeScript, React, Vite, XState, IndexedDB, Vitest, Playwright, GitHub Actions) y exige que el motor pedagógico no dependa de React ni de la base de datos. Los requisitos están en `specs/activity-session` y `specs/session-recovery`; la motivación, en proposal.md.

## Goals / Non-Goals

**Goals:**
- Un motor de sesión cuyas reglas de tiempo e idempotencia se puedan probar por completo en Node con un reloj falso, sin navegador.
- Un formato de almacenamiento de sesiones e intentos que la fase 2 pueda sincronizar sin migrar identificadores.
- Una capa web fina que solo conecta los eventos del navegador y el almacenamiento con el motor.

**Non-Goals:**
- El diseño definitivo de la interfaz, la estructura de rutas o el estado de los perfiles; la pantalla web es un banco de pruebas.
- Una capa de persistencia genérica para entidades futuras (progreso, recompensas); solo se guardan sesiones e intentos.

## Decisions

### D1. Workspaces de pnpm, sin orquestador de builds por ahora
`pnpm-workspace.yaml` en la raíz con `apps/*` y `packages/*`. Los paquetes se consumen como código TypeScript mediante enlaces del workspace, y Vite y Vitest los resuelven directamente; no hay paso de build por paquete.
- *Alternativas:* workspaces de npm (menos estrictos con dependencias no declaradas); Turborepo o Nx (la caché no compensa la configuración con tres paquetes). Turborepo se puede añadir más adelante sin mover archivos.

### D2. Motor como máquina XState v5 con puertos inyectados
`packages/exercise-engine` exporta `createActivityMachine(deps)`, donde `deps` aporta:
- `clock.now()`: milisegundos monotónicos (`performance.now()` en el navegador, un reloj falso en las pruebas).
- `exerciseSource.next(context)`: devuelve el siguiente ejercicio (de prueba en este cambio; generadores más adelante).
- `repository`: `saveSession(session)`, `recordAttempt(attempt)`, `loadActive()`.
- `ids.newId()`: generador de UUID (`crypto.randomUUID()`).

El motor no importa nada de React, del DOM ni de IndexedDB. `packages/shared-types` contiene los tipos `ActivitySession`, `Attempt` y `Exercise` que usan ambos lados.
- *Alternativas:* un reducer escrito a mano (menos código, pero los entrelazados de pausa, carga, evaluación y fin de tiempo son justo lo que los statecharts hacen explícito); mantener la máquina en `apps/web` (incumple la restricción de independencia del motor).

### D3. Tiempo activo como segmentos acumulados
El contexto guarda `activeMsBefore` (suma de los segmentos de ejecución ya cerrados) y `segmentStartedAt` (valor del reloj cuando empezó el segmento actual, o null). Transcurrido = `activeMsBefore + (now − segmentStartedAt)`. Solo los estados `running` (`presenting`, `evaluating`, `feedback`) abren un segmento; `loading`, `paused` y `hidden` lo cierran. El temporizador de fin de tiempo es una transición diferida programada con los milisegundos restantes cada vez que se abre un segmento, así que no hay sondeo.
- *Alternativas:* contar tics de 1 segundo (deriva y se ralentiza en pestañas en segundo plano); marcas de hora del reloj de pared (les afectan los cambios del reloj del dispositivo, que la spec excluye).

### D4. Estados y casos límite del fin de tiempo
Estados principales: `idle → loading → running{presenting, evaluating, feedback} ↔ paused`, `hidden` (página no visible) y `completed` (estado final de XState).
- `completed` es final, así que la máquina no puede salir de él ni volver a entrar: el cierre ocurre una vez por construcción. Los efectos del cierre (guardar, avisar a la interfaz) se ejecutan al entrar.
- `TIME_UP` en `presenting` → `completed`; el ejercicio mostrado se marca sin contestar y no se crea intento.
- `TIME_UP` en `evaluating` activa `timeUpPending`; cuando termina la evaluación se registra el intento y la máquina pasa a `completed` en lugar de a `feedback`. El tiempo activo del envío se captura en `SUBMIT`, así que un envío en 599,5 s cuenta aunque el almacenamiento termine en 600,4 s.
- `SUBMIT` solo se acepta en `presenting`, lo que absorbe una doble pulsación; el segundo evento encuentra la máquina en `evaluating` y se descarta.
- El estado final ignora los eventos posteriores a `completed`.

### D5. Guardar registros de dominio, no snapshots de XState
IndexedDB (mediante el envoltorio `idb`) tiene dos almacenes de objetos en la base de datos `nubo`, versión 1:
- `sessions`, con clave `sessionId`: estado, `activeMs`, ejercicio actual (contenido completo, incluido el orden de las opciones), fase, número de intentos y marcas de tiempo.
- `attempts`, con clave `attemptId` e índice por `sessionId`: los campos que enumera la spec de session-recovery.

`recordAttempt` usa `add`; un `ConstraintError` sobre una clave existente se trata como éxito, lo que hace idempotentes los reintentos y la recarga tras enviar, tanto en el almacenamiento como en la máquina. Al restaurar se construye la entrada de la máquina a partir del registro de sesión y siempre se empieza en `paused`.
- *Alternativas:* guardar snapshots de XState (acopla los datos guardados a los detalles internos de la máquina y se rompe con cada cambio de nombre de un estado; inservible para sincronizar en la fase 2); localStorage (síncrono, con tamaño limitado y sin escritura por clave).

### D6. Puntos de guardado y cota ante cierres inesperados
El registro de sesión se guarda en cada cambio de estado que enumera la spec y, mientras la actividad está en marcha, cada 5 segundos activos. Así, el tiempo perdido tras un cierre inesperado no pasa de 5 segundos. Los guardados pasan por una pequeña cola en el adaptador web: si fallan, el último registro y los intentos se conservan en memoria, se reintentan con espera creciente y se expone un indicador `unsaved` que la interfaz muestra.

### D7. Conexión con el navegador en `apps/web`
Un hook de React crea la máquina con los puertos reales y traduce `visibilitychange` a `PAGE_HIDDEN` / `PAGE_VISIBLE`. La fuente de prueba devuelve ejercicios «toca el número N» con un orden de opciones fijo que depende del índice del ejercicio, suficiente para comprobar que una recarga recupera el mismo ejercicio. Los controles miden al menos 44×44 px CSS.

### D8. Estrategia de pruebas
- Vitest en `packages/exercise-engine` con un reloj falso y un repositorio en memoria: todos los escenarios de tiempo, de fin de tiempo y de idempotencia de ambas specs, más la simulación de dos ritmos.
- Vitest con `fake-indexeddb` para el repositorio de IndexedDB (`add` idempotente, restauración).
- Playwright en `apps/web` usando `page.clock` para controlar `performance.now()` y los temporizadores: pausa en 04:00, recarga con 06:00 restantes, doble pulsación, envío justo antes del límite y cierre con una pregunta pendiente.
- La integración continua ejecuta comprobación de tipos, Vitest, build y Playwright (Chromium) en cada pull request.

## Risks / Trade-offs

- [Las pestañas en segundo plano ralentizan los temporizadores, así que el fin de tiempo podría dispararse tarde] → El reloj ya se para con `PAGE_HIDDEN`, y el tiempo transcurrido se calcula con `clock.now()`, no contando tics.
- [IndexedDB no disponible, por ejemplo en algunos modos privados] → Se usa el repositorio en memoria y se mantiene visible el aviso de que no se guarda; la actividad funciona, pero no sobrevive a una recarga.
- [Node 22.17 en la máquina actual está por debajo del 22.20 que exigen OpenSpec y el proyecto] → Declarar `engines` y `.nvmrc` con 22.20; la integración continua usa esa versión.
- [XState añade curva de aprendizaje para un espacio de estados pequeño] → Un solo archivo de máquina con el diagrama de estados en un comentario y pruebas por transición.
- [La fuente de prueba oculta problemas que traerán los generadores reales, como tiempos de carga variables] → El estado `loading` y su regla de reloj ya se prueban con una fuente de prueba que puede retrasarse.

## Migration Plan

Proyecto desde cero; no hay nada que migrar. La versión 1 de la base de datos se crea en la primera carga. Los cambios de esquema posteriores suben la versión de IndexedDB con un paso de actualización.
