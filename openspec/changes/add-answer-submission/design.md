# Design

## Context

Ver `proposal.md`. La máquina de actividad (`presenting → SUBMIT → evaluating → feedback`) crea el intento al recibir `SUBMIT {optionId}`; el intento es idempotente por id y, tras `SUBMIT`, la máquina sale de `presenting`, así que un segundo evento se ignora. La pantalla envía `SUBMIT` en cuanto se toca una opción. El diagnóstico reutiliza máquina y escena.

## Goals / Non-Goals

**Goals:** separar elegir y enviar; teclado numérico completo tocando; selección recuperable; sin duplicados; todo cabe sin desplazamiento.
**Non-Goals:** estímulos ocultos, nuevas habilidades, efectos de tecla (ver proposal).

## Decisions

### D1. Eventos nuevos en la máquina; `SUBMIT` se conserva

`SELECT {optionId}` guarda la elección en `context.selection` (solo en `presenting`, antes del límite y si la respuesta es válida para el ejercicio), `CLEAR_SELECTION` la borra, `TYPE_DIGIT {digit}` y `DELETE_DIGIT` construyen el número del teclado cifra a cifra (solo en ejercicios con teclado) y `CONFIRM` crea el intento a partir de la selección y pasa a `evaluating`. `CONFIRM` sin selección se ignora. `SUBMIT {optionId}` sigue existiendo como atajo de «elegir y confirmar» (lo usan las pruebas del motor y los simuladores); la interfaz infantil ya no lo usa. La doble pulsación es idempotente por construcción: tras el primer `CONFIRM` la fase deja de ser `presenting`, y el intento guarda un id único (idempotente en el repositorio). La selección se limpia al presentar un ejercicio y al crear el intento; el resultado mostrado sigue saliendo de `lastAnswer`.

Validez de una selección: en modo `options`, que sea el id de una opción; en modo `keypad`, un id `n<entero>` de 0 a 99 sin ceros a la izquierda (`n0`, `n7`, `n12`). Así el intento guarda `answerOptionId = n12` para el teclado igual que para una opción, y la corrección compara con `solutionOptionId`.

### D2. Lógica del teclado pura en el motor

`exercise-engine/src/keypad.ts`: `KEYPAD_MAX_DIGITS = 2`, `pressDigit(typed, digit)` (añade la cifra; con 2 cifras ya escritas se ignora; un `0` inicial se sustituye por la cifra), `deleteDigit(typed)`, `typedOf(selection)` y `selectionOf(typed)` (`''` ↔ sin selección). Sin React. La máquina aplica `TYPE_DIGIT` y `DELETE_DIGIT` con esas funciones sobre `context.selection` (así dos pulsaciones muy rápidas nunca pierden una cifra por leer un estado de pantalla viejo) y la selección se guarda con la sesión.

### D3. `answerMode` en el ejercicio y elección por semilla

`Exercise.answerMode: 'options' | 'keypad'` (opcional al leer: sin el campo se trata como `options`, así que las sesiones guardadas antes siguen valiendo). Contar y sumar de nivel 2 sortean `answerMode` con **la última extracción** del generador (`rng.next() < 0.5`), de modo que escena y opciones de una semilla no cambian respecto a su disposición; el resto de plantillas y niveles son `options`. Una semilla y una versión dan el mismo modo. Las versiones de las tres plantillas pasan a 3. En modo teclado el ejercicio conserva sus `options` (la solución y la validación no cambian y sirven al diagnóstico y a la voz), pero la pantalla no las dibuja. La validación comprueba que `keypad` solo aparece en contar/sumar de nivel 2 y que la solución cabe en `KEYPAD_MAX_DIGITS`.

### D4. Presentación

- `ExerciseScene` recibe `optionView` (que marca `selected`), `onSelect(id)` y, en modo teclado, `typed` y `onKey` (`{ kind: 'digit', digit } | { kind: 'delete' }`) y dibuja la escena sin las cuatro cifras. `NumberKeypad` es un componente de `exercise-renderers` (visor `role="status"` con el número y botones 0–9 y «Borrar», todos con `aria-label`). La selección de una opción cambia `OptionCard` a `state="selected"`: borde de oro grueso, marca de verificación y texto oculto «Elegida»; `aria-pressed`. No se confunde con acierto (verde, marca de verificación redonda) porque la corrección solo aparece tras enviar y el estado `selected` usa un borde doble y un sello distinto.
- **«¡Listo!»** vive en la fila inferior (la del mensaje de corrección y «Pausa»): `MagicButton` con icono de estrella y texto, `data-testid="confirm"`, `min-h` 4.5 rem, visible durante `presenting`, `disabled` hasta que hay selección. Esa fila ya reserva altura, así que el teclado no desplaza nada. Tras pulsarlo, el botón pasa a `disabled` en el mismo ciclo y la máquina ignora cualquier segundo envío.
- Diseño: en horizontal (≥64 rem) la escena ocupa la columna izquierda y el teclado la derecha (3 columnas × 4 filas con el visor encima, teclas de 3 rem); en tableta vertical (40–64 rem) el teclado va plano bajo la escena (visor y «Borrar» a la izquierda y las cifras en dos filas de cinco, teclas de 4 rem) para que quepa sobre la franja decorada sin achicar la escena (los objetos siguen midiendo al menos 56 px). Durante la corrección el visor conserva el número enviado. Se comprueba a 1280×800 y 820×1180 sin desplazamiento y sin solapar la decoración.
- El diagnóstico usa los mismos componentes (elegir + «¡Listo!»), con la corrección neutra de siempre.

### D5. Voz

`narrator.selected(selection, first)` lee el número elegido (`num-N`, el catálogo pasa de 1–10 a 0–99 generado por una función pura) o «grupo de la izquierda/derecha», y si es la primera selección del ejercicio añade «Toca ¡Listo!» (`q-toca-listo`). No hay efecto sonoro en las teclas. Una selección nueva interrumpe la lectura del enunciado y las lecturas de selección anteriores (nunca se acumulan). Con el sonido apagado no suena nada. `useNarration` observa `context.selection` mientras la fase es `presenting`.

### D6. Selección guardada

`ActivitySession.selection?: string | null`. Se guarda con cada `SELECT`/`CLEAR_SELECTION` (guardado sin esperar, como el resto) y, al recuperar una sesión en fase `presenting`, se restaura la selección: el niño reanuda con su elección y su número escrito. Si la fase es `evaluating` o `feedback`, no hay selección. Recargar con una selección sin confirmar nunca crea un intento; recargar tras confirmar recupera el `pendingAttempt` ya existente (idempotente). Una sesión guardada sin `selection` se trata como sin selección.

### D7. Límite de tiempo

Una selección sin confirmar al llegar a 600 s no cuenta: el ejercicio queda en `unansweredExerciseIds` como hasta ahora. `SELECT` y `CONFIRM` tras el límite se ignoran (o cierran, como `SUBMIT`).

## Risks / Trade-offs

- Dos pulsaciones por ejercicio hacen la actividad algo más lenta: es el comportamiento pedido (RF20).
- El teclado permite respuestas fuera de las opciones (p. ej. 0 o 99): se registran como incorrectas; la voz de corrección solo dice la solución.
- En modo teclado se guardan opciones que no se dibujan: ocupa poco y evita un tercer formato de ejercicio.
- Revisión pedagógica pendiente (alternar teclado y opciones en el nivel 2 es una decisión de producto, no una regla validada).
