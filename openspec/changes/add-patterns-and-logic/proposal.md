# Proposal

## Why

Requisitos.md cita la lógica entre las 11 áreas de Matemáticas, y los patrones («¿qué va después?») son su primer paso a los 5 años: se trabajan en infantil y no dependen de contar. Se añade «series» como quinta habilidad, integrada en la adaptación, los diplomas y el panel de la familia igual que `add-shapes`, sin abrir un área nueva de la aplicación.

## What Changes

- **Nueva plantilla `series` (versión 1)**, dos niveles, con una serie de figuras del circo (círculo, cuadrado, triángulo, estrella y corazón) en seis colores.
  - **Nivel 1 (continuar)**: patrón **AB** (p. ej. estrella, corazón, estrella, corazón, ¿?). Pregunta «¿Qué va después?» y 3 opciones.
  - **Nivel 2 (continuar y completar)**: patrones **ABB**, **ABC** y **AAB**, con dos preguntas a partes iguales: «¿Qué va después?» (el hueco al final) y «¿Qué falta?» (el hueco en medio de la serie). 3 opciones.
  - **Una sola dimensión por ejercicio**: o cambia la **forma** (todas del mismo color) o cambia el **color** (todas de la misma forma); nunca las dos.
  - La serie tiene de 5 a 7 elementos contando el hueco, con al menos **dos repeticiones completas del patrón** a la vista.
- **Sin ambigüedad**: un validador comprueba, para cada ejercicio, que **todas** las lecturas razonables de la serie (periodos de 2 a 4 con dos repeticiones visibles) dan el mismo elemento en el hueco, que es la solución; así ABAB… nunca puede leerse también con otro periodo. Las opciones son valores distintos de la dimensión y solo una completa la serie.
- **Generación determinista** con semilla y versión de plantilla, validada con 100 variantes por plantilla, nivel y tarea. Se responde como siempre: tocar una opción y después «¡Listo!».
- **Dibujo original** en SVG, solo con tokens: `SeriesArt` (fichas de la serie y del hueco «?», estrella y corazón nuevos). Registrado en `REGISTRO.md`.
- **Voz**: «¿Qué va después? Toca la figura.» y «¿Qué falta? Toca la figura.», la opción elegida se dice al tocarla y la corrección lleva el género correcto («¡Casi! Era la estrella.», «¡Casi! Era el corazón.»), con nuevos fragmentos de catálogo (prefijo `sr`).
- **Adaptación**: habilidad `series` con objetivos `series-1` y `series-2`, misma regla de ventanas de cinco. `series-2` ← `series-1`; `series-1` sin prerrequisito (no necesita contar). Entra al final de la lista de objetivos y de la rotación: **contar, comparar, sumar, formas, series**.
- **Diagnóstico inicial**: no incluye series (sigue con las tres habilidades y 9 preguntas); series empieza en el nivel 1.
- **Diplomas y recursos**: un diploma por objetivo de series consolidado (derivado, sin datos nuevos) con un motivo propio, y una guía original en castellano por cada objetivo.
- **Panel de la familia**: grupo «Series» con sus dos objetivos; el total pasa de 8 a 10.
- Pantallas de 1280×800 y 820×1180 sin desplazamiento ni solape con la bailarina, con la serie (hasta 7 fichas) en una sola fila también en la tableta en vertical.

### Fuera de alcance

- **«¿Cuál no es del grupo?»** (clasificar por un atributo; idea opcional del encargo): se deja fuera. Ya existe como «¿Cuál tiene una forma distinta?» en `shapes-2` (distinta por una sola propiedad) y repetirla aquí duplicaría la habilidad sin aportar un concepto nuevo. Queda para un cambio posterior si se quiere clasificar por color o tamaño.
- Patrones que crecen (1, 2, 3…), simetrías, series numéricas y patrones con dos atributos a la vez.
- Exposición breve (RF21), teclado numérico y arrastrar fichas.
- Cambiar la regla de adaptación o sus umbrales (siguen pendientes de revisión de un especialista).

Cubre: **RF19** (generación), **RF06** (adaptación), **RF07** (respuesta táctil y voz), **RF16** (diplomas y recursos), **RF10** (progreso en el panel), **RF04** (diagnóstico sin series). La lógica se cita en la lista de áreas de Matemáticas de Requisitos.md.

## Capabilities

### New Capabilities
- `series-exercises`: plantilla de series, niveles, validación de unicidad, dibujo, respuesta táctil, voz y diagnóstico sin series.
- `series-milestones`: diplomas, recursos y progreso en el panel para los objetivos de series.

### Modified Capabilities
- `exercise-generation`: tipos de ejercicio y rotación de habilidades (cinco).
- `adaptive-difficulty`: objetivos, prerrequisitos (diez) y selección del siguiente objetivo.

## Impact

- `packages/shared-types`: `Skill` con `series`, parámetros de series, opción de tipo `item`.
- `packages/exercise-generators`: plantilla `series`, validación, rotación de cinco habilidades (el diagnóstico conserva tres).
- `packages/exercise-renderers`: `SeriesScene` y `SeriesArt`; `packages/ui`: motivo de diploma.
- `packages/adaptive-engine`, `packages/milestones-engine`, `packages/audio-engine`, `apps/web` (panel, textos y voz).
- **Efecto sobre datos antiguos**: el turno de cada habilidad pasa de `orden mod 4` a `orden mod 5` (de `mod 3` a `mod 4` lo hizo `add-shapes`); solo afecta a qué respuestas antiguas cuentan en una ventana de recuperación de un prerrequisito. Las respuestas ya guardadas conservan su habilidad y nivel. No hay cambio de IndexedDB ni de versión de regla, así que es compatible con cualquier versión de base de datos posterior.
- **Orden de fusión con `add-shapes`**: los bloques MODIFIED de este cambio parten del texto que deja `add-shapes` (formas ya incluidas), así que se archiva después que él.
