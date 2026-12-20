# Tasks

## 1. Módulo puro `@nubo/challenges-engine`

- [x] 1.1 Crear el paquete `packages/challenges-engine` (package.json, tsconfig, `independence.test.ts` como en `points-engine`) con tipos, límites con nombre y `validateChallengeDraft`/`validateMessageDraft` (D1, D5); verificar con Vitest los casos de «Reto no válido» y «Mensaje no válido» (texto vacío o de 141 caracteres, objetivo 0 o fuera de rango, límite de ayer, fin anterior al inicio, duración > 366 días)
- [x] 1.2 Implementar `challengeProgress` y `challengeStatus` (D2) con reloj inyectado (`today` por parámetro); verificar con Vitest «Dos sesiones el mismo día», «Días distintos», «Antes de crear el reto o tras el límite no cuenta», «Estrellas ganadas desde la creación», «Gastar no retrocede», «Vence sin conseguirse», «Conseguido el último día» (sigue conseguido después), cancelado y que sumar días se hace con componentes de fecha (sin saltar ni repetir el día del cambio de hora); los días «Hecho» con zona `Europe/Madrid` se comprueban con las pruebas del calendario y con e2e
- [x] 1.3 Implementar `messageStatus`, `currentMessage` y orden de listas (D6, D8); verificar con Vitest «Estados según el día», «Último día entero» y «Varios vigentes»

## 2. Almacenamiento (versión 5)

- [x] 2.1 Subir `DB_VERSION` a 5 con los almacenes `challenges` y `messages`; crear `ChallengesRepository` (IndexedDB y memoria, guardado idempotente) y `StorageHandle.challenges`; verificar con `fake-indexeddb` «Migración desde la versión 4» (datos de práctica, compras y vestuario intactos), «Recargar conserva el reto», guardado idempotente y que `migration.test.ts` y `wardrobe-repository.test.ts` siguen pasando con la versión nueva

## 3. Voz

- [x] 3.1 Añadir a `audio-engine` `messagePhrase`, `challengeDonePhrase` y las claves fijas del catálogo (`ch-…`, también en `KEY_PATTERN`); verificar con Vitest que el texto leído coincide con el escrito y que un mensaje libre se lee tal cual

## 4. Servicio, proveedor y tarjeta «Para ti»

- [x] 4.1 Crear `challenges/inputs.ts` (días de práctica y estrellas por día, D3), `service.ts` (crear, editar, cancelar, marcar celebración; operaciones en serie por almacenamiento), `ChallengesProvider` con reloj inyectable y `strings.ts`; verificar con Vitest que los días de práctica coinciden con los «Hecho» del calendario y que guardar dos veces no duplica
- [x] 4.2 Crear la tarjeta `ForYou` (D9) y montarla en la bienvenida y la pantalla final de `ActivityScreen` (cambio mínimo: la tarjeta y `narrator.stopped()` + `acknowledge` al pulsar «Empezar»); verificar con Vitest de componente «Vigente», «Último día entero», «Varios vigentes», «Reto activo en la bienvenida», «Lectura y repetición», «Empezar corta la lectura», «Sin voz o sin sonido», «Una sola vez» y que no aparece en ejercicio, pausa ni diagnóstico

## 5. Panel de la familia

- [x] 5.1 Añadir las secciones `retos` y `mensajes` a la ruta y a la navegación de `AdultArea` (D8) y las vistas `ChallengesView` y `MessagesView` con formulario, vista previa, lista, editar y cancelar con confirmación; verificar con Vitest de componente «Crear un reto de tres días», «Reto no válido», «Programar un mensaje», «Editar un reto activo», «Cancelar con confirmación», «Sin acciones en un reto conseguido», «Solo con la pregunta de adultos» y que los estados llevan icono y texto

## 6. Recorridos y capturas

- [x] 6.1 Añadir e2e con reloj pausado: crear un reto y un mensaje en el panel y verlos como la niña (texto, altavoz, voz falsa leyéndolos); terminar una actividad y ver la celebración, una sola vez, sin cambiar el saldo; un reto de 3 días no avanza con dos sesiones el mismo día; recargar conserva todo; sin desplazamiento ni solapamiento con la bailarina a 1280×800 y 820×1180 con tarjeta completa
- [x] 6.2 Añadir a las capturas de revisión visual (`test-results/visual/`) el panel «Retos» y «Mensajes» (formulario con vista previa y lista) y la bienvenida y la pantalla final con la tarjeta, a 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir
- [x] 6.3 Actualizar `Readme.md` (retos y mensajes, almacenes v5, decisión de no dar estrellas); verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && node scripts/check-bundle-size.mjs && E2E_PORT=4175 pnpm e2e`

## Workflow follow-up

- Revisión pedagógica: ¿estrellas extra al completar un reto?, límites y tono de los mensajes (pendiente).
- Archivar después de que este cambio se fusione.
