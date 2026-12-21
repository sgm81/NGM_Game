# Proposal

## Why

Tras sumar (juntar) el paso natural a los 5 años es **restar como «quitar»**: partir de una cantidad que se ve, ver cómo se llevan algunos objetos y contar lo que queda. Se añade «restar» como sexta habilidad de Matemáticas, integrada en la adaptación, los diplomas y el panel de la familia igual que `add-shapes` y `add-patterns-and-logic`, sin abrir un área nueva.

## What Changes

- **Nueva plantilla `subtraction` (versión 1)**, dos niveles, con los mismos temas y objetos que contar y sumar (setas, perlas, zapatillas…).
  - **Nivel 1**: minuendo de 2 a 5. La escena muestra **todos** los objetos y los que «se van» quedan **tachados y atenuados** (con una cruz), tras una breve animación suave en que se alejan; el niño cuenta los que quedan. Respuesta con **4 opciones**.
  - **Nivel 2**: minuendo de 2 a 10. Los objetos que se van quedan **atenuados** (sin cruz, más débiles). Respuesta con **opciones o teclado numérico**, con la misma regla de alternancia que sumar nivel 2 (50 %, última tirada de la plantilla).
  - **Nunca negativo y nunca cero**: el resultado es de 1 al minuendo menos 1 (se quita al menos 1 y queda al menos 1). **Decisión señalada para revisión**: «no queda ninguno» es pedagógicamente valioso (el cero), pero a los 5 años es una idea distinta de «contar lo que queda» y exigiría el 0 en las opciones y en el teclado; se deja para un cambio posterior.
- **Enunciado sin cifras**: «Se van algunas setas mágicas. ¿Cuántas quedan?» (género y plural correctos; «Se van algunos tutús. ¿Cuántos quedan?»). Las cantidades las da la escena, como en sumar; así la voz no necesita «uno/una».
- **Reducción visible y accesible**: el movimiento de «irse» respeta `prefers-reduced-motion` (sin animación, solo el estado final). El estado final es siempre legible: no depende del movimiento ni solo del color.
- **Validación**: con 100 variantes por plantilla y nivel (rangos, solución = minuendo − sustraendo, opciones distintas, sin resultados negativos ni cero, objetos sin solape y dentro de márgenes, los que se van son un subconjunto sin repetidos de los dibujados).
- **Voz**: «Se van algunas/algunos …» y «¿Cuántas/Cuántos quedan?» con fragmentos de catálogo nuevos; la opción tocada dice su número y la corrección dice «¡Casi! Era el tres.».
- **Adaptación**: habilidad `subtraction` con objetivos `subtraction-1` y `subtraction-2`, misma regla de ventanas de cinco. `subtraction-1 ← counting-1` (restar quitando exige contar lo que queda; no exige haber consolidado sumar, que es otra operación) y `subtraction-2 ← subtraction-1`. Entra **al final** de `SKILLS` y de la rotación: **contar, comparar, sumar, formas, series, restar**. Así no cambia el turno de las cinco habilidades anteriores en las respuestas ya guardadas; solo el módulo pasa de 5 a 6.
- **Diagnóstico inicial**: no incluye restar (sigue con contar, comparar y sumar, 9 preguntas): restar es una habilidad de práctica que parte del nivel 1, como formas y series; añadirla alargaría la prueba sin que haya una decisión de colocación necesaria.
- **Diplomas y recursos**: un diploma por objetivo consolidado (derivado) con un motivo propio, y una guía original en castellano por objetivo.
- **Panel de la familia**: grupo «Restar» con sus dos objetivos; el total pasa a 12 objetivos (suma los de series y formas ya fusionados).
- Pantallas de 1280×800 y 820×1180 sin desplazamiento ni solape con la bailarina.

### Fuera de alcance

- Resultado cero, restas con un sustraendo mayor que lo que hay, restas «de memoria» (objetos tapados), exposición breve y completar a un total («¿cuántos faltan?»).
- Cambiar la regla de adaptación o sus umbrales (siguen pendientes de revisión de un especialista).

Cubre: **RF19** (generación), **RF06** (adaptación), **RF07** (respuesta táctil, teclado y voz), **RF16** (diplomas y recursos), **RF10** (progreso en el panel), **RF04** (diagnóstico sin restar).

## Capabilities

### New Capabilities
- `subtraction-exercises`: plantilla de restas con objetos que se quitan, niveles, validación, escena, respuesta, voz y diagnóstico sin restar.
- `subtraction-milestones`: diplomas, recursos y progreso en el panel de los objetivos de restar.

### Modified Capabilities
- `exercise-generation`: tipos de ejercicio y rotación de habilidades (seis).
- `adaptive-difficulty`: objetivos, prerrequisitos (doce) y selección del siguiente objetivo.

## Impact

- `packages/shared-types`: `Skill` con `subtraction` y parámetros de resta.
- `packages/exercise-generators`: plantilla, validación, rotación de seis (el diagnóstico conserva tres), `layout` (grupo de objetos).
- `packages/exercise-renderers`: `SubtractionScene`, objetos «quitados» y estilos; `packages/ui`: motivo de diploma.
- `packages/adaptive-engine`, `packages/milestones-engine`, `packages/audio-engine`, `apps/web` (panel, textos).
- **Efecto sobre datos antiguos**: el turno de cada habilidad pasa de `orden mod 5` a `orden mod 6` (de 3→4 con formas y 4→5 con series). Solo afecta a qué respuestas antiguas cuentan en una ventana de recuperación de un prerrequisito; las respuestas ya guardadas conservan su habilidad y nivel. No hay cambio de IndexedDB ni de versión de regla.
- **Orden de fusión**: los bloques MODIFIED parten del texto que dejan `add-shapes` y `add-patterns-and-logic`, así que se archiva después de ambos. Otro cambio en curso (lectura) también toca rotación y totales: al fusionar hay que sumar los suyos a los de este.
