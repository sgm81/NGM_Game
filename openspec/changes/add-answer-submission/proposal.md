# Proposal

## Why

Hoy tocar una opción envía la respuesta en el acto: una niña de 5 años que toca sin querer, o que duda, ya ha contestado. RF20 pide separar presentación, selección, envío y corrección: poder cambiar la selección antes de enviar y que una doble pulsación registre un único intento. RF07 pide además un teclado en pantalla, de modo que un niño complete una actividad de conteo sin leer instrucciones ni usar teclado físico; hoy solo hay opciones de cifra.

## What Changes

- **Elegir y confirmar**: tocar una opción (una cifra, o un grupo en comparar) la **selecciona**: queda resaltada con un borde grueso, una marca de verificación y un texto accesible, no solo con color. Se puede cambiar de opción tantas veces como se quiera. No se registra nada hasta pulsar el botón grande **«¡Listo!»** (icono + texto, nombre accesible; deshabilitado mientras no hay nada elegido). La corrección, la adaptación y el registro del intento no cambian.
- **Un solo intento**: una doble pulsación en «¡Listo!» (o un envío repetido) registra exactamente un intento; se mantiene la idempotencia por identificador.
- **Teclado numérico en pantalla**: nueva forma de contestar. Un visor grande muestra el número escrito y un teclado de 0–9, **borrar** y la misma «¡Listo!» permite contestar sin teclado físico. Máximo 2 cifras; cada tecla tiene nombre accesible. Es una variante de contar y de sumar **en el nivel 2**: la semilla decide de forma determinista si el ejercicio se contesta con opciones o con teclado (comparar siempre con grupos; nivel 1 siempre con opciones).
- **Voz al elegir**: al elegir una opción o una tecla se oye el número (o «grupo de la izquierda/derecha»); la primera vez en cada ejercicio añade «Toca ¡Listo!». Todo con fragmentos del catálogo de voz.
- **Teclado físico y ratón**: siguen funcionando (Tab, Espacio/Intro en los botones). Escribir cifras y pulsar Intro es un extra, no un requisito.
- **Estado guardado**: la selección forma parte de la sesión guardada. Tras una recarga **se recupera la selección** (si el ejercicio se recupera en fase de presentación); nunca se duplica un intento.
- **Versiones de plantilla**: los ejercicios guardan su forma de respuesta (`answerMode`); las plantillas de contar y de sumar pasan a la versión 3 (comparar, a la 3 también, por coherencia del campo nuevo).

### Fuera de alcance

- Estímulos ocultos o breves (RF21, RF22): cambio siguiente. Nuevas habilidades o niveles.
- Efecto de sonido al pulsar teclas (la voz del número ya da respuesta; los efectos del catálogo siguen siendo acierto, error y fin).
- Cambiar la corrección, las ayudas o las reglas de adaptación.
- Puntos, tienda y personalización (cambio paralelo `add-points-and-customization`).
- Teclado numérico en el diagnóstico inicial con ejercicios de nivel 1 (no los hay); el diagnóstico sí usa el mismo flujo elegir + «¡Listo!».

Cubre: **RF20** y la parte restante de **RF07** (ratón, tacto, sonido repetible y teclado en pantalla). Toca RF08 (selección guardada) y RF19 (versión de plantillas).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `exercise-presentation`: cómo se contesta (elegir y confirmar, teclado en pantalla, conteo solo con tacto).
- `exercise-generation`: forma de respuesta por ejercicio y versión de plantillas.
- `activity-session`: la selección no es un intento; el límite de tiempo con una selección sin confirmar.
- `session-recovery`: selección guardada y un intento por envío.
- `spoken-prompts`: lo elegido se oye.

## Impact

- `packages/shared-types`: `Exercise.answerMode`, `ActivitySession.selection`.
- `packages/exercise-engine`: eventos `SELECT`, `CLEAR_SELECTION`, `TYPE_DIGIT`, `DELETE_DIGIT`, `CONFIRM` (`SUBMIT` queda como atajo de elegir y confirmar); `keypad.ts` con la lógica pura.
- `packages/exercise-generators`: `answerMode` y versiones 3.
- `packages/exercise-renderers`: selección, `NumberKeypad` y escena sin opciones en modo teclado.
- `packages/audio-engine`: números hasta 99 y «Toca ¡Listo!» en el catálogo; `narrator.selected`.
- `apps/web`: pantallas de práctica y de diagnóstico, cadenas, ayudantes y recorridos e2e.
- IndexedDB sin cambios de esquema (campo opcional nuevo en la sesión).
