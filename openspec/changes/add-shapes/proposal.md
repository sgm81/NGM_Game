# Proposal

## Why

Requisitos.md lista la geometría entre las 11 áreas de Matemáticas, pero la primera versión solo practica contar, comparar y sumar. Una niña de 5 años ya reconoce y compara formas básicas, y es una habilidad que no depende de contar. Se añade «formas» como cuarta habilidad, integrada en la adaptación, los diplomas y el panel de la familia, sin abrir un área nueva de la aplicación.

## What Changes

- **Nueva plantilla `shapes` (versión 1)**, dos niveles, con las cuatro formas planas básicas: círculo, cuadrado, triángulo y rectángulo.
  - **Nivel 1 (reconocer)**: «¿Dónde está el círculo?» entre 3 o 4 figuras de formas distintas, siempre derechas; varían tamaño y color.
  - **Nivel 2 (generalizar)**: o bien «¿Cuál tiene la misma forma que el modelo?» (se muestra un modelo y 4 opciones), o bien «¿Cuál tiene una forma distinta?» (3 figuras de una forma y 1 de otra). Varían tamaño, color y **giro**: un cuadrado girado sigue siendo un cuadrado.
  - Sin ambigüedades: los rectángulos tienen una proporción mínima de 1,7 a 1 (nunca un «casi cuadrado»), el color y el tamaño nunca delatan la respuesta, y en «forma distinta» no se mezclan cuadrados y rectángulos.
- **Generación determinista** con semilla y versión de plantilla; validada con 100 variantes por plantilla y nivel (rangos, solución única, sin empates, opciones distintas). Se responde como siempre: tocar una figura y después «¡Listo!».
- **Dibujo original** de las formas en SVG, solo con tokens, como banderas de un mundo de circo y ballet colgadas de una cuerda; la forma siempre ocupa el centro y es lo más grande del dibujo. Registrado en `REGISTRO.md`.
- **Voz**: frases con género correcto («¿Dónde está el círculo?», «¿Cuál tiene la misma forma que el modelo?», «¡Casi! Era el cuadrado.») con nuevos fragmentos de catálogo (prefijo `sh`), y la figura elegida se dice al tocarla.
- **Adaptación**: habilidades `shapes` con objetivos `shapes-1` y `shapes-2` (formas 1 y 2), misma regla de ventanas de cinco (consolidar / seguir / recuperar). `shapes-2` ← `shapes-1`; `shapes-1` no tiene prerrequisito porque reconocer formas no necesita contar. Entran al final de la lista de objetivos y de la rotación (contar, comparar, sumar, formas).
- **Diagnóstico inicial**: no incluye formas (sigue con las tres habilidades y 9 preguntas); las formas empiezan en el nivel 1 y la adaptación las lleva desde ahí.
- **Diplomas y recursos**: un diploma por objetivo de formas consolidado (derivado, sin datos nuevos) con un motivo propio, y una guía original en castellano por cada objetivo nuevo.
- **Panel de la familia**: el progreso muestra el grupo «Formas» con sus dos objetivos y el total pasa de 6 a 8.
- Pantallas de 1280×800 y 820×1180 sin desplazamiento ni solape con la bailarina.

### Fuera de alcance

- **Contar figuras de una clase en una escena** (idea opcional del encargo): se deja para un cambio posterior; no se mezcla con «contar».
- Exposición breve (RF21) en formas: las figuras siempre están visibles.
- Teclado numérico (las respuestas son siempre tocar una figura).
- Más formas (óvalo, rombo, pentágono…), formas 3D, simetría y patrones.
- Cambiar la regla de adaptación o sus umbrales (siguen pendientes de revisión de un especialista).

Cubre: **RF19** (generación), **RF06** (adaptación), **RF07** (respuesta táctil), **RF16** (diplomas y recursos), **RF10** (progreso en el panel). La geometría se cita en la lista de áreas de Matemáticas de Requisitos.md.

## Capabilities

### New Capabilities
- `shape-exercises`: plantilla de formas, niveles, validación, dibujo, respuesta táctil, voz y diagnóstico sin formas.
- `shape-milestones`: diplomas, recursos y progreso en el panel para los objetivos de formas.

### Modified Capabilities
- `exercise-generation`: tipos de ejercicio y rotación de habilidades (cuatro).
- `adaptive-difficulty`: objetivos y prerrequisitos (ocho).

## Impact

- `packages/shared-types`: `Skill` con `shapes`, parámetros de formas, opción de tipo `shape`.
- `packages/exercise-generators`: plantilla `shapes`, validación, rotación de cuatro habilidades (el diagnóstico conserva tres).
- `packages/exercise-renderers`: `ShapesScene` y `ShapeArt`; `packages/ui`: motivo de diploma.
- `packages/adaptive-engine`, `packages/milestones-engine`, `packages/audio-engine`, `apps/web` (panel, textos y voz).
- **Efecto sobre datos antiguos**: el turno de cada habilidad pasa de `orden mod 3` a `orden mod 4`; solo afecta a qué respuestas antiguas cuentan en una ventana de recuperación de un prerrequisito. No hay cambio de IndexedDB ni de versión de regla.
