# Design

## Context

Ver `proposal.md`. Hoy `Exercise.exposure` es `{ mode: 'visible' }`. La máquina de actividad (`presenting → CONFIRM → evaluating → feedback`) guarda la sesión en cada cambio; el reloj activo solo corre dentro de `running`; una recarga restaura el ejercicio y la selección y arranca en pausa. Los intentos tienen `firstTryUnaided`, que ya usan la adaptación, el calendario y las estrellas.

## Goals / Non-Goals

**Goals:** estímulos visible/breve/oculto; un ejercicio concreto de memoria de cantidades pequeñas; «Volver a ver» como ayuda; exposición que respeta pausa, recarga y página oculta; informe con y sin apoyo visual.
**Non-Goals:** cifras o secuencias como estímulo, comparar o sumar con memoria, generar ejercicios ocultos (ver proposal).

## Decisions

### D1. Modelo de datos

```ts
type ExposureMode = 'visible' | 'brief' | 'hidden';
type StimulusPart = 'objects';
interface ExerciseExposure { mode: ExposureMode; durationMs?: number }   // durationMs: cada vez que se muestra, en brief/hidden
interface StimulusState {            // estado vivo del ejercicio en pantalla, se guarda con la sesión
  showing: boolean;
  sinceMs: number | null;            // tiempo activo en que empezó la exhibición actual
  shownMs: number;                   // tiempo mostrado en exhibiciones ya cerradas
  showings: number;                  // veces que se ha mostrado
  replays: number;                   // «volver a ver» pulsado tras haberse mostrado: la ayuda
}
interface AttemptExposure {
  mode: ExposureMode; plannedMs: number | null;
  shownMs: number; shown: StimulusPart[]; hidden: StimulusPart[];
  replays: number; visualSupport: boolean;
}
```

`shown` = partes que se mostraron alguna vez; `hidden` = partes que **seguían tapadas al contestar**; `visualSupport` = el estímulo estaba a la vista **en el momento de contestar** (siempre en `visible`; en `brief`, solo si contestó durante la exhibición). Así «con y sin apoyo visual» mide si contestó mirando o de memoria. `Attempt.exposure` y `ActivitySession.stimulus` son opcionales al leer: un intento sin `exposure` es visible con apoyo; una sesión sin `stimulus` en presentación se trata como estímulo recién mostrado. Sin cambio de esquema de IndexedDB.

### D2. Lógica pura en el motor

`exercise-engine/src/exposure.ts` (sin React): `initialStimulus(exercise, activeMs)`, `exposureLeftMs(state, exercise, activeMs)` (= `durationMs − (activeMs − sinceMs)`, nunca negativo), `hideStimulus`, `showAgain` (suma una repetición **solo si ya se había mostrado**: revelar un estímulo `hidden` por primera vez no es repetir) y `attemptExposureOf(state, exercise, activeMs)`. Todo se calcula en **tiempo activo**, por lo que pausa y página oculta paran la exposición sin código aparte.

### D3. Máquina

`running.presenting` pasa a tener subestados: `route` (transitoria, decide según el estímulo guardado), `shown` (a la vista sin temporizador: solo el modo `visible`), `brief` (a la vista con temporizador `stimulusLeft`; al vencer va a `covered` y guarda) y `covered` (tapado). Evento nuevo `SHOW_AGAIN`, solo en `covered`: `showAgain` y a `brief`. Las demás transiciones (`SELECT`, `CONFIRM`, `PAUSE`, límite de la actividad) siguen en `presenting` y no cambian. Entrar en `presenting` (también al reanudar o al volver la página visible) pasa por `route` y **recalcula el tiempo que queda** con `exposureLeftMs`, de modo que reanudar sigue el reloj. Si al reanudar ya no queda tiempo, entra tapado. `hidden` empieza en `covered` y, al revelarse, usa `durationMs` como los demás.

Al crear el intento (`CONFIRM`/`SUBMIT`) se cierra la exhibición en curso (suma lo mostrado) y se guarda `exposure` en el intento. `firstTryUnaided = replays === 0`. Fuera de `presenting` (evaluando y corrección) la pantalla enseña siempre el estímulo, para que el niño vea cuántos había. La sesión guarda `stimulus` en cada cambio (como la selección).

### D4. Un reintento visual es una ayuda y no cuenta como «sin ayuda»

Decisión sobre estrellas: una respuesta **con ayuda** (≥ 1 «volver a ver») **sigue siendo un ejercicio respondido** (+1 estrella), **pero no «a la primera y sin ayuda»** (sin la estrella extra) y no es acierto para la ventana de adaptación (no cuenta en `correctFirstTry` ni en las rondas). No hace falta código nuevo en `points-engine` ni en `adaptive-engine`: ya usan `firstTryUnaided`; se añaden pruebas. Razón: mirar de nuevo convierte el ejercicio de memoria en uno visible; premiar el esfuerzo (la estrella base) sin inflar la medida de dominio. Pendiente de revisión pedagógica, igual que el resto de valores.

### D5. Generador

Opción `brief?: boolean` en `generateExercise`/`buildFromSeed`/fuentes, falsa por defecto; la práctica la activa y el diagnóstico no (una evaluación de nivel no debe mezclar memoria). En contar de nivel 2 con `count ≤ 5` y `brief`, **la última extracción** (`rng.next() < 0.4`, tras la del modo de respuesta) decide `exposure = { mode: 'brief', durationMs: 4000 }` y el enunciado «Mira {los/las} {objetos}. ¿{Cuántos/Cuántas} había?». Si no cumple la condición no hay extracción nueva: el resto de ejercicios y semillas no cambian. Versión 4 de contar. `validateExercise` exige: `brief`/`hidden` solo en contar; `durationMs` entre 1000 y 10000 en esos modos y ausente en `visible`; `count ≤ 5` con exposición breve. `BRIEF_EXPOSURE_MS = 4000` vive en un solo sitio, marcado como pendiente de revisión pedagógica: 4 s deja leer el enunciado y mirar con calma; la subitización pura sería menos de 1 s, pero a los 5 años el niño aún escucha la consigna a la vez.

### D6. Escena y botón

`SceneProps.stimulusVisible` (por defecto `true`). Con `false`, `CountingScene` dibuja el fondo del tema y una **nube con interrogación** (`CoverArt`, original) en lugar de los objetos, sin cambiar el tamaño de la escena; `data-stimulus="shown|covered"` y un texto accesible «Los objetos están tapados». Las opciones/teclado se ven siempre (se puede ir eligiendo). **«Volver a ver»** (`data-testid="replay-stimulus"`, `EyeIcon` + texto, ≥ 44 px, nombre accesible) se coloca en la fila inferior, junto a «¡Listo!» y «Pausa», solo con el estímulo tapado y en presentación; la fila ya reserva altura, así que no desplaza nada. En horizontal (1280×800) y tableta (820×1180) no hay desplazamiento ni solape con la bailarina (e2e).

### D7. Voz

El enunciado breve se construye con fragmentos nuevos: `q-mira-las`/`q-mira-los` («Mira las»/«Mira los»), el objeto con punto y `q-cuantas-habia-f`/`q-cuantos-habia-m` («¿Cuántas había?»/«¿Cuántos había?»). El texto leído coincide con el escrito (prueba existente ampliada). «Volver a ver» no lee nada (el niño ya conoce la pregunta); el altavoz repite el enunciado como siempre.

### D8. Informe de la familia

`support-report.ts` (puro) agrupa los intentos de práctica por `visualSupport` (sin `exposure` = con apoyo) y cuenta respuestas, aciertos sin ayuda (`correct && firstTryUnaided`) y repeticiones totales. `ProgressView` añade la tabla «Con y sin apoyo visual» tras las habilidades, con texto explicativo y estado vacío cuando aún no hay respuestas sin apoyo. Solo lectura, sin color como único indicador.

## Risks / Trade-offs

- Una exposición de 4 s es una decisión de producto, no una regla validada (revisión pendiente, igual que 40 % y nivel 2).
- Contestar durante la exhibición cuenta como «con apoyo»: el informe mide lo que pasó, no lo que el ejercicio pretendía.
- `hidden` queda soportado pero sin generador: se prueba con ejercicios construidos a mano.
- Dos caminos para el tiempo (activo de la sesión y exposición) se mantienen coherentes porque la exposición **no tiene reloj propio**.
