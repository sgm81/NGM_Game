# Tasks

## 1. Tipos y lógica del motor

- [x] 1.1 Ampliar `shared-types`: `ExposureMode`, `ExerciseExposure.durationMs`, `StimulusPart`, `StimulusState`, `AttemptExposure`, `Attempt.exposure`, `ActivitySession.stimulus` (D1)
- [x] 1.2 Crear `exercise-engine/src/exposure.ts` (D2); verificar con Vitest «tiempo que queda» (con pausa de por medio no cambia), «ocultar suma lo mostrado», «volver a ver cuenta una repetición» (y que revelar un `hidden` por primera vez no), «exposición del intento» y «sin `exposure` equivale a visible con apoyo»
- [x] 1.3 Máquina: subestados de `presenting`, `SHOW_AGAIN`, exposición en el intento, `firstTryUnaided` por repeticiones, `stimulus` guardado y restaurado (D3); verificar con Vitest «El estímulo breve se tapa a los 4 s», «Volver a ver lo muestra de nuevo y es ayuda», «Pausar a los 1,5 s y reanudar deja 2,5 s», «Recargar a medias conserva el tiempo restante y la variante», «Recargar con el estímulo tapado lo reanuda tapado», «Página oculta no gasta exposición», «Contestar durante la exhibición es con apoyo», «Contestar tapado es sin apoyo y deja `hidden`», «Volver a ver no hace nada con el estímulo a la vista ni tras el cierre», «Un doble `SHOW_AGAIN` cuenta una vez», «Un ejercicio visible no cambia nada»

## 2. Generadores

- [x] 2.1 Opción `brief`, contar v4 con el modo `brief` y su enunciado, validación (D5); verificar con Vitest «Sin `brief` nada cambia (misma salida que la v3)», «El nivel 1 y los demás niveles nunca son breves», «El nivel 2 con ≤ 5 objetos alterna (30–50 %)», «Misma semilla, misma exposición», «100 variantes válidas», «Un ejercicio breve con 6 objetos no es válido» y que la fuente adaptativa de práctica pasa `brief` y la del diagnóstico no
- [x] 2.2 Conectar la práctica (`createAdaptiveRuntime`) con `brief` y dejar el diagnóstico sin él; verificar con Vitest que una actividad simulada de práctica contiene ejercicios breves y un diagnóstico simulado no

## 3. Voz

- [x] 3.1 Fragmentos `q-mira-*` y `q-cuantas-habia-*`, `promptPhrase` para el modo breve (D7); verificar con Vitest «Lo que se oye coincide con lo escrito» con ejercicios breves de todos los temas y que todo fragmento existe

## 4. Presentación

- [x] 4.1 `EyeIcon` en `ui`, `CoverArt` y `stimulusVisible` en las escenas (D6); verificar con pruebas de componente «El estímulo tapado no dibuja objetos y dice que están tapados», «Visible dibuja los N objetos»
- [x] 4.2 `ActivityScreen`: botón «Volver a ver» en la fila inferior, estímulo visible en la corrección, cadenas; verificar con pruebas de componente «El botón solo existe con el estímulo tapado», «Pulsarlo muestra los objetos y cuenta una ayuda», «No aparece en ejercicios visibles»

## 5. Informe

- [x] 5.1 `support-report.ts` y tabla «Con y sin apoyo visual» en `ProgressView` (D8); verificar con Vitest «Reparto por apoyo visual», «Aciertos sin ayuda», «Intentos antiguos cuentan como con apoyo», «Sin respuestas sin apoyo muestra un mensaje» y con prueba de componente de la tabla
- [x] 5.2 Pruebas de que la ayuda no cuenta como acierto sin ayuda: `points-engine` («responder da 1 estrella, la ayuda no da la extra») y `adaptive-engine` («un acierto con ayuda no suma a la ronda»)

## 6. Recorridos y capturas

- [x] 6.1 Ayudantes e2e (ejercicio breve sembrado, lectura de intentos con `exposure`)
- [x] 6.2 e2e con reloj pausado: «La exposición breve se tapa a los 4 s», «Volver a ver se registra como ayuda y quita la estrella extra», «Pausar y recargar reanudan el tiempo restante con la misma variante», «Tapado, recargado y reanudado sigue tapado», «Contestar tapado queda como sin apoyo visual», el informe de la familia distingue con y sin apoyo visual, sin desplazamiento y sin solape con la bailarina a 1280×800 y 820×1180 con el estímulo visible y tapado (opciones y teclado)
- [x] 6.3 Capturas de revisión visual en `apps/web/test-results/visual/` (a la vista, tapado con «Volver a ver», informe) a 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir
- [x] 6.4 Registrar los recursos nuevos en `assets/REGISTRO.md`, actualizar `Readme.md`; verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` y el tamaño del bundle

## Workflow follow-up

- Estímulos con cifras o secuencias, comparar y sumar con memoria y ejercicios `hidden` generados, en cambios siguientes.
- Archivar después de que este cambio se fusione.
