# Tasks

## 1. Motor: selección y confirmación

- [x] 1.1 Añadir `Exercise.answerMode` (opcional al leer) y `ActivitySession.selection` en `shared-types`
- [x] 1.2 Crear `exercise-engine/src/keypad.ts` (D2) y verificar con Vitest «Escribir y borrar», «Un máximo de dos cifras», el `0` inicial, borrar con el visor vacío, e ida y vuelta `selectionOf`/`typedOf`
- [x] 1.3 Añadir `SELECT`, `CLEAR_SELECTION` y `CONFIRM` a la máquina (D1, D7), con `SUBMIT` como atajo, y guardar y restaurar `selection` (D6); verificar con Vitest «Cambiar la selección antes de confirmar», «Una doble confirmación crea un único intento», confirmar sin selección, selección inválida (opción inexistente, 3 cifras), «Una selección sin confirmar al llegar al límite no cuenta», «Elegir tras el cierre se ignora», que elegir no para el reloj ni cambia la fase, «Recargar a medias restaura la selección sin duplicar», «Recargar tras confirmar no repite el intento» y «Pausar y reanudar conserva la selección»

## 2. Generadores

- [x] 2.1 Sortear `answerMode` con la última extracción en contar y sumar de nivel 2, `options` en lo demás, validarlo (D3) y subir las plantillas a la versión 3; verificar con Vitest «El nivel 1 y comparar siempre con opciones», «El nivel 2 alterna» (30–70 %), «Misma semilla, misma forma de respuesta», «La forma de respuesta no cambia la escena» y que las 100 variantes por plantilla y nivel siguen siendo válidas

## 3. Voz

- [x] 3.1 Ampliar el catálogo (números 0–99 con una función pura, `q-toca-listo`), `selectedPhrase` y `narrator.selected` (D5); verificar con Vitest «Elegir una opción», «Cambiar de opción no acumula lecturas», «Escribir un número» (uno, doce), «Sin sonido» y que todo fragmento existe en el catálogo

## 4. Presentación

- [x] 4.1 `OptionCard` con estado `selected` (borde grueso, marca y texto oculto, `aria-pressed`), `NumberKeypad` y `ExerciseScene` con `selectedId`, `onSelect` y `onKey`, sin cifras en modo teclado; verificar con pruebas de componente «Elegir no envía», que cada tecla tiene nombre accesible y mide al menos 44×44 px, el visor, y que el modo teclado no dibuja las opciones
- [x] 4.2 Integrar en `ActivityScreen` y `AssessmentScreen`: selección desde la máquina, botón «¡Listo!» en la fila inferior (deshabilitado sin selección), teclado y voz con `useNarration`; hojas de estilo del teclado a 1280×800 y 820×1180 (D4); verificar con pruebas de componente «Sin selección no se puede enviar», doble pulsación en «¡Listo!» con un intento y la voz al elegir

## 5. Recorridos y capturas

- [x] 5.1 Actualizar los ayudantes e2e (`answerCorrectly`, `answerWrongly`: elegir y confirmar, también con teclado) y los recorridos existentes; verificar que todos siguen pasando
- [x] 5.2 Añadir e2e con reloj pausado: «Se puede cambiar la selección antes del envío» (registra la última), «Una doble pulsación registra un único intento» (también con `dblclick` en «¡Listo!»), una actividad de conteo contestada solo con toques (opciones y teclado, sin teclado físico), recargar a medias conserva la selección sin duplicar, sin desplazamiento a 1280×800 y 820×1180 con el teclado, y que la decoración y la bailarina no tapan las teclas ni «¡Listo!»
- [x] 5.3 Actualizar las capturas de revisión visual (opciones con una elegida, teclado con número, comparar con un grupo elegido) a 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir
- [x] 5.4 Actualizar `Readme.md`; verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` y que el bundle cumple `scripts/check-bundle-size.mjs`

## Workflow follow-up

- Estímulos ocultos o breves (RF21, RF22) en el cambio siguiente: usarán la misma separación de pasos.
- Archivar después de que este cambio se fusione.
