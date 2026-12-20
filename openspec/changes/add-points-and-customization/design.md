# Design

## Context

Ver `proposal.md`. Hoy `Entry` monta la pantalla infantil (diagnóstico o práctica) y, por ruta `#/familia…`, el panel adulto como capa diferida. Los intentos (`attempts`, con `learnerId`, `submittedAt`, `result`, `firstTryUnaided`) y las sesiones (`status`, `completedAt`) ya están en IndexedDB (versión 3); el diagnóstico tiene almacenes aparte. `Mascot` y `Ballerina` son SVG por código con la guía de arte (`ArtPart`, `ArtLine`, tokens). La bailarina vive en la franja inferior de `SkyBackground`.

## Goals / Non-Goals

**Goals:** reglas de puntos puras, deterministas e idempotentes; compra segura (sin saldo, no se registra); arte original que se ve en todas las pantallas sin romper la maquetación; datos migrados sin pérdida.
**Non-Goals:** retos, mensajes, diplomas, ajustes de la tienda, multiusuario, dinero real (ver proposal).

## Decisions

### D1. Las ganancias se derivan; solo se guardan los gastos

Guardar un saldo o movimientos de ganancia crearía dos fuentes de verdad que pueden divergir (recargas, reintentos). Las estrellas ganadas se calculan siempre de los intentos y sesiones, igual que la adaptación (`deriveState`): `earnedMovements(attempts, sessions)`. Cada movimiento lleva un id estable: `ex:<sessionId>` (esfuerzo y primer intento de esa sesión) y `done:<sessionId>` (+5). Los intentos se deduplican por id; un intento sin sesión conocida se agrupa por su `sessionId` y su día es el de su `submittedAt`. Solo cuentan intentos con `learnerId` local y `skill` (como el panel); los del diagnóstico están en otros almacenes y no entran. Lo que sí se guarda es el **gasto**: la compra (`purchases`) y lo equipado (`wardrobe`).

Reglas (constantes en `rules.ts`, marcadas «pendiente de revisión pedagógica»): `STARS_PER_ANSWER = 1`, `STARS_FIRST_TRY = 1`, `STARS_ACTIVITY_COMPLETE = 5`.

### D2. Libro y saldo puros

`buildLedger({ attempts, sessions, purchases }, now?)` devuelve `{ entries, balance }`. Cada entrada: `{ id, at, day, kind: 'exercises' | 'activity' | 'purchase', concept, delta, balance }`. Orden cronológico por `(at, orden de tipo, id)` para calcular el saldo acumulado (ganar antes de gastar si coinciden); la vista del panel lo da la vuelta (más reciente primero). Momento de «ejercicios»: el último `submittedAt` de la sesión; de «actividad completada»: `completedAt`; de la compra: su `at`. El día es el local (`AAAA-MM-DD`) usando los componentes de la fecha, nunca sumando milisegundos. Una sesión con 0 respuestas y sin completar no genera línea. El saldo nunca es negativo porque `purchase` (D3) solo registra compras con saldo suficiente y las ganancias solo suman; `buildLedger` es aritmética y no oculta ningún movimiento.

### D3. Catálogo y compra en el módulo puro

`@nubo/points-engine` (sin React ni IndexedDB, con prueba de independencia como `adaptive-engine`) contiene: `CATALOG` (id, ranura, nombre, precio), `SLOTS`, y `purchase(state, itemId, newPurchaseId, at)` → `{ ok: true, purchase } | { ok: false, reason: 'insufficient' | 'owned' | 'unknown', missing? }`. `balanceOf` se calcula con el libro; la compra se decide con ese saldo, nunca con uno de la pantalla. Equipar es `equip(wardrobe, itemId | null, slot)` y solo acepta objetos poseídos (o el aspecto base). Precios (provisionales): colores de tutú 10–20, zapatillas 8–12, lazos de Nubo 8–10, accesorios de pelo 10–25, adornos de Nubo 20–30. Una actividad típica da entre 20 y 45 estrellas, así que alcanza para algo.

### D4. Almacenamiento: versión 4, solo añade almacenes

`purchases` (clave `id`; `{ id, learnerId, itemId, price, at }`) y `wardrobe` (clave `learnerId`; `{ learnerId, equipped: { tutu?, hair?, slippers?, bow?, crown? }}`). La migración solo crea almacenes (como la v3): nada guardado se lee, mueve ni cambia. Un `WardrobeRepository` (IndexedDB y memoria) con `loadPurchases`, `loadWardrobe`, `addPurchase` (idempotente por id: si existe, no hace nada) y `saveWardrobe`. `StorageHandle` gana `wardrobe?` (como `assessment?`), así los tests que no lo usan no cambian. La compra se hace en un servicio (`wardrobe/service.ts`) cuyas operaciones de un mismo almacenamiento **se ejecutan una tras otra** (cola serializada): lee intentos, sesiones y compras, decide con el módulo puro y añade la compra, de modo que dos pulsaciones seguidas ven el estado que dejó la primera. Además `purchases` tiene un índice único por objeto y `addPurchase` comprueba id y objeto dentro de una transacción, así que ni un reintento ni otra pestaña pueden cobrar dos veces el mismo objeto.

### D5. Ruta y pantalla del Camerino

`#/camerino` se añade a `parseRoute` (`{ kind: 'wardrobe' }`). Como el panel: el árbol infantil sigue montado con `inert`, `useActivity` recibe `suspended` (se pausa si había ejercicio) y el Camerino es una capa a pantalla completa, **con el mismo cielo y los mismos personajes** que la pantalla infantil (no la variante adulta). `React.lazy` lo mantiene fuera de la carga inicial. Salir (`Volver`) quita el hash con `replaceState`. Los accesos son `<a href="#/camerino">` en la bienvenida y la pantalla final (`WardrobeLink`), nunca en ejercicio, pausa o diagnóstico.

### D6. Atuendo compartido por contexto, no por parámetros de cada pantalla

Un `WardrobeProvider` (en `Entry`, sobre el árbol infantil y el Camerino) carga compras y vestuario, calcula el saldo y expone `{ ready, balance, ledger, equipped, buy, equip, refresh }`. `Shell` y las pantallas leen `useOutfit()` y pasan `outfit` a `Mascot` y a `SkyBackground` (que lo pasa a `Ballerina`). Así `ActivityScreen` solo cambia en la bienvenida y el final (enlace y resumen de estrellas), y no choca con el cambio paralelo de envío de respuestas. Dentro del arte, un contexto React (`OutfitContext`) evita pasar el atuendo por todos los componentes de pose (`Standing`, `Sitting`, `Legs`, `Head`…). Sin proveedor (tests de `ui`) el atuendo es el base.

### D7. Arte

Colores solo con tokens; se añaden dos tokens (`mint`, `sky`) a `tokens.ts` y `tokens.css`. Tutú: la capa frontal y trasera de cada versión salen de una paleta por objeto. Zapatillas: color de las dos zapatillas (y de la de la pose sentada). Pelo: pasador de estrella junto al moño; corona de flores sobre la frente (cinco flores de cinco pétalos); lacito en el moño. Nubo: lazo recoloreado y tiara dorada o estrellita sobre la nube, dibujada antes de los brazos para que la pose de celebración no la tape. Todo dentro de las cajas existentes (el SVG de la bailarina es 100×150 con `overflow: visible`; la nube 200×200), de modo que no cambian ni la maquetación ni las pruebas de solapamiento. Sin animación nueva; el brillo de las gemas es estático.

### D8. Pantalla del Camerino y mensaje amable

Una columna con: cabecera (saldo con icono de estrella y texto), vista previa grande de la bailarina y de Nubo con lo equipado, y una rejilla de tarjetas por grupo («Bailarina», «Nubo»). Cada tarjeta es un botón de al menos 44×44 px con dibujo de muestra, nombre y estado con icono y texto («★ 12», «Tuyo», «Puesto ✓»). Pulsar uno no poseído intenta comprar; uno poseído lo pone o lo quita. Resultado en `role="status"` (`aria-live="polite"`), con frases cortas: «¡Es tuyo!», «Aún te faltan 4 estrellas. ¡Con otra actividad lo consigues!», «Ya lo tienes». La frase de falta usa el mismo tono amable de la corrección (nunca el sonido de fallo) y se lee igual en voz alta si hay narración. El Camerino no cambia el reloj de actividad.

### D9. Panel: sección «Estrellas»

`#/familia/estrellas`; `Section` gana `'estrellas'`. `loadPanelData` añade `purchases` y `StarsView` pinta el saldo y una `<table>` con `<caption>`, columnas Día, Concepto, Variación y Saldo, la variación con signo («+25», «−10») y un texto de ayuda para lectores de pantalla. Solo lectura. Reutiliza `buildLedger`.

### D10. Peso

El módulo puro es muy pequeño; el Camerino y su arte de muestra van en un trozo diferido. El arte de los atuendos se carga con `Mascot`/`Ballerina` (necesario en la primera pantalla) y es compacto. Se comprueba con `check-bundle-size.mjs`.

## Risks / Trade-offs

- La regla de ganancia es provisional (revisión pedagógica). Como se deriva de los intentos, cambiar la regla recalcula el libro; las compras ya hechas quedarían pagadas a precio histórico (`price` guardado) y si una regla futura diese menos estrellas que la actual, el saldo podría quedar negativo en el libro: se mostraría tal cual (no se oculta nada) y se decidiría entonces cómo compensarlo.
- Si IndexedDB no está disponible hay memoria: lo ganado y comprado se pierde al recargar, igual que el resto.
- Una compra y un cierre de actividad en la misma pestaña a la vez no pueden darse (compra solo fuera de actividad).
- Los intentos anteriores a la versión 2 no tienen `learnerId` y no cuentan, como en la adaptación.

## Open Questions

- Revisión pedagógica de los valores de la regla de ganancia y de los precios (pendiente; no bloquea).
