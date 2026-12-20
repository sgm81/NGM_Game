# Tasks

## 1. Módulo puro `@nubo/points-engine`

- [x] 1.1 Crear el paquete `packages/points-engine` (package.json, tsconfig, vitest, `independence.test.ts` como en `adaptive-engine`) con `rules.ts` (constantes marcadas «pendiente de revisión pedagógica»), el catálogo y las ranuras; verificar con Vitest que el paquete no importa React, DOM ni IndexedDB y que cada objeto tiene id único, ranura válida, precio entero positivo y que existe al menos un objeto asequible con 25 estrellas
- [x] 1.2 Implementar `earnedMovements` y `buildLedger`/`balanceOf` (D1, D2); verificar con Vitest «Ganancia de una actividad» (12+8+5), «Fallar no resta», «El diagnóstico no da estrellas» (sin intentos de diagnóstico → sin movimientos), «Una actividad sin completar no da la bonificación», «Intentos repetidos», «Mismo resultado siempre» (orden de entrada distinto), «El saldo es la suma» (nunca negativo), «Cada movimiento muestra sus datos» y el día local en `Europe/Madrid` con el cambio de hora
- [x] 1.3 Implementar `purchase` y `equip` (D3); verificar con Vitest «Compra con saldo», «Saldo insuficiente» (no se registra, indica cuántas faltan), «Ya poseído» (no cobra), «Cuando el saldo cambia entre medias», equipar solo lo poseído y una sola pieza por ranura

## 2. Almacenamiento (versión 4)

- [x] 2.1 Subir `DB_VERSION` a 4 con los almacenes `purchases` y `wardrobe`; crear `WardrobeRepository` (IndexedDB y memoria, `addPurchase` idempotente por id) y `StorageHandle.wardrobe`; verificar con `fake-indexeddb` «Datos anteriores al cambio» (base v3 con sesiones, intentos, progreso y diagnóstico se abre en v4 sin perder nada y el saldo cuenta esa práctica), compra idempotente, «Doble pulsación» (dos compras concurrentes del mismo objeto cobran una vez) y «Se conserva al recargar»

## 3. Arte original y componentes de interfaz

- [x] 3.1 Añadir los tokens `mint` y `sky` (`tokens.ts` y `tokens.css`) y el tipo `Outfit` con `OutfitContext`; dibujar los atuendos de la bailarina (tutú en cinco colores, zapatillas en cinco colores, pasador de estrella, corona de flores y lacito, en pie y sentada) y de Nubo (lazo en cinco colores, tiara y estrellita) con la guía de arte; `Mascot`, `Ballerina` y `SkyBackground` aceptan `outfit`; registrar el arte en `assets/REGISTRO.md`; verificar con Vitest que cada objeto se dibuja en todos los estados sin colores sueltos (`hardcoded-colors`), que el registro cubre los archivos nuevos y que con movimiento reducido no hay animación nueva
- [x] 3.2 Crear `WardrobeProvider` y `useOutfit` (D6), que `Shell` use el atuendo y `strings` del Camerino en un archivo propio (`wardrobe/strings.ts`); verificar con Vitest de componente que la bailarina y Nubo reciben lo equipado y que sin proveedor se ven con el aspecto base

## 4. Camerino, enlaces y panel

- [x] 4.1 Añadir la ruta `#/camerino` y la pantalla `Camerino` diferida (D5, D8) con el saldo, la vista previa, la rejilla por grupos, el estado de cada objeto con icono y texto y el mensaje amable en `role="status"`; `useActivity` se suspende como con el panel; verificar con Vitest de componente «Catálogo completo», «Compra con saldo», «Saldo insuficiente», «Mensaje amable», «Ya poseído», «Cambiar de objeto en la misma ranura», «Quitar», «Sin salidas de la aplicación» y «Dirección directa durante un ejercicio»
- [x] 4.2 Añadir `WardrobeLink` en la bienvenida y en la pantalla final de `ActivityScreen` y el resumen de estrellas ganadas (cambios mínimos y enfocados); verificar con Vitest «Acceso en la bienvenida y al terminar» y «Sin acceso durante un ejercicio» (ni en pausa ni en el diagnóstico)
- [x] 4.3 Crear la sección «Estrellas» del panel (`#/familia/estrellas`, `StarsView`, D9); verificar con Vitest «El libro en el panel» (orden, signo, saldo), «Sin movimientos» y que no ofrece ninguna acción que cambie datos

## 5. Recorridos y capturas

- [x] 5.1 Añadir e2e con reloj pausado: terminar una actividad suma las estrellas esperadas (y se ven en la pantalla final); comprar reduce el saldo y equipa, y se ve en la pantalla de actividad; una compra sin saldo no se registra y muestra el mensaje amable; el libro del panel muestra día, concepto, variación y saldo; recargar no suma dos veces; sin acceso al Camerino en un ejercicio; la dirección directa lo pausa; sin desbordamiento a 1280×800 y 820×1180; las pruebas de solapamiento de decoración y bailarina siguen pasando con todo equipado
- [x] 5.2 Añadir a las capturas de revisión visual el Camerino (con y sin saldo, con mensaje), la bailarina y Nubo con objetos equipados en la actividad y el libro del panel, a 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir hasta que estén bien
- [x] 5.3 Actualizar `Readme.md` (estrellas, Camerino, sección «Estrellas»); verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` y que el bundle cumple `scripts/check-bundle-size.mjs`

## Workflow follow-up

- Revisión pedagógica de la regla de ganancia y de los precios (pendiente).
- Retos (RF13) podrán dar estrellas con otro tipo de movimiento; ajustes para desactivar la tienda con RF11.
- Archivar después de que este cambio se fusione.
