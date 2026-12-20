# Proposal

## Why

Hoy todo estímulo se ve durante todo el ejercicio. RF21 pide admitir estímulos visibles, breves u ocultos, guardar qué se mostró, cuánto tiempo y qué quedó oculto, y distinguir en el informe los ejercicios con y sin apoyo visual. RF22 pide pausar y recuperar el ejercicio **y el tiempo restante**, conservar la variante, reanudar el reloj y marcar como ayuda toda repetición de un estímulo oculto. Para una niña de 5 años el caso pedagógico concreto es la **memoria visual de cantidades pequeñas** («mira las perlas… ¿cuántas había?», subitización hasta 5) con una red de seguridad: un botón «Volver a ver».

## What Changes

- **Exposición del estímulo**: cada ejercicio guarda `exposure` con modo `visible` (todo el ejercicio), `brief` (visible `durationMs` y luego tapado) u `hidden` (tapado desde el principio; solo se ve al pedirlo). El motor y la escena admiten los tres; el generador **solo produce `visible` y `brief`** por ahora.
- **Ejercicio nuevo «mira y cuenta»**: contar de **nivel 2** con 1–5 objetos, en la práctica (no en el diagnóstico), pasa a ser breve en ~40 % de las semillas: los objetos se ven 4 s (constante pendiente de revisión pedagógica) y luego una nube los tapa. Enunciado: «Mira las perlas. ¿Cuántas había?». Las respuestas siguen siendo las de siempre (opciones o teclado).
- **«Volver a ver»**: con el estímulo tapado aparece un botón grande con icono y texto; muestra de nuevo los objetos otros 4 s. **Es una ayuda**: se cuenta cada repetición, y la respuesta deja de ser «al primer intento y sin ayuda» (`firstTryUnaided = false`).
- **Reloj de exposición = reloj activo**: el tiempo que queda de exposición se calcula con el tiempo activo de la actividad. Se detiene con la pausa y con la pestaña oculta, y se guarda en la sesión: tras recargar y reanudar, **sigue por donde iba** con la misma variante. Con el estímulo tapado se reanuda tapado.
- **Registro**: el intento guarda `exposure` (modo, tiempo previsto y mostrado, qué se mostró y qué quedó oculto al contestar, repeticiones y si había apoyo visual al contestar).
- **Informe de la familia**: en «Progreso», una tabla «Con y sin apoyo visual» con respuestas, aciertos sin ayuda y ayudas «volver a ver» de cada grupo. Los intentos guardados antes cuentan como con apoyo visual.
- **Estrellas**: una respuesta con ayuda **sigue dando la estrella por responder, pero no la de «a la primera y sin ayuda»**; y no cuenta como acierto para las rondas de adaptación. Es lo que ya hacen las reglas con `firstTryUnaided`; solo se documenta y se prueba.
- **Plantilla**: contar pasa a la versión 4; las demás no cambian.

### Fuera de alcance

- Comparar y sumar con estímulo breve u oculto, y estímulos que no sean objetos (cifras, secuencias): el modelo guarda `StimulusPart` para añadirlos, pero hoy solo existe `objects`.
- Generar ejercicios `hidden`.
- Respuestas con secuencias o con imágenes distintas a las opciones actuales (cifra, grupo, teclado).
- Cuenta atrás visual y sonido al tapar o volver a ver.
- Cambiar los umbrales de adaptación o los valores de las estrellas.

Cubre: **RF21** y **RF22**. Toca RF06 (ayuda), RF08 (guardado), RF15 (estrellas), RF19 (versión de plantilla) y RF10 (informe).

## Capabilities

### New Capabilities

- `visual-support-report`: la tabla del informe de la familia con y sin apoyo visual.

### Modified Capabilities

- `exercise-generation`: modos de exposición y ejercicio «mira y cuenta».
- `exercise-presentation`: registro de lo mostrado, estímulo breve y «Volver a ver».
- `activity-session`: la pausa conserva la exposición; el reloj de exposición.
- `session-recovery`: detalle de exposición en el intento y recuperación del estímulo.
- `spoken-prompts`: enunciado del ejercicio de memoria.
- `learning-progress`: la repetición es ayuda.

## Impact

- `packages/shared-types`: `ExerciseExposure`, `StimulusState`, `AttemptExposure`, `Attempt.exposure`, `ActivitySession.stimulus`.
- `packages/exercise-engine`: eventos `SHOW_AGAIN`; subestados de `presenting`; `exposure.ts` con lógica pura; intento con exposición.
- `packages/exercise-generators`: opción `brief`, plantilla de contar v4, validación.
- `packages/exercise-renderers`: escena tapada (`CoverArt`), propiedad `stimulusVisible`.
- `packages/audio-engine`: fragmentos del enunciado de memoria.
- `packages/ui`: `EyeIcon`.
- `apps/web`: botón «Volver a ver», informe con y sin apoyo visual, cadenas y recorridos e2e.
- IndexedDB sin cambios de esquema (campos opcionales nuevos).
