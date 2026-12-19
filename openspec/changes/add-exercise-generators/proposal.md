# Proposal

## Why

La actividad ya mide bien el tiempo y no pierde respuestas, pero solo muestra un ejercicio de prueba fijo («toca el número N»). Para que un niño de 5 años practique de verdad hacen falta ejercicios generados automáticamente, con muchas variantes equivalentes, correctos por construcción y dibujados con escenas del universo mágico de Nubo. Es la «primera versión para 5 años» de Requisitos-Smartick.md: conteo, comparación de cantidades y sumas visuales.

## What Changes

- Añadir un generador pseudoaleatorio con semilla y tres plantillas de ejercicio, cada una con dos niveles:
  - **Contar:** contar objetos y tocar el número (nivel 1 hasta 5, nivel 2 hasta 10).
  - **Comparar:** tocar el grupo con más objetos (nivel 1 con diferencia grande, nivel 2 con diferencia pequeña; nunca iguales).
  - **Sumar con apoyo visual:** juntar dos grupos y tocar el total (nivel 1 hasta 5, nivel 2 hasta 10).
- Calcular la solución antes de dibujar y validar cada variante: una sola respuesta válida, opciones distintas y dentro del rango, objetos sin solaparse y dentro de la escena. Regenerar las variantes inválidas antes de mostrarlas (RF19).
- Evitar repetir la misma combinación de plantilla, valores y enunciado en los últimos cinco ejercicios (RF19).
- Guardar semilla, versión, parámetros, disposición de opciones y solución para reproducir cada ejercicio (RF19).
- Seleccionar los ejercicios por rotación entre las tres habilidades en un nivel de partida fijo, hasta que llegue la adaptación.
- Dibujar las escenas en SVG con el sistema de diseño de `add-visual-identity`, con tres temas originales: bosque encantado, islas flotantes y mar mágico.
- Registrar qué se mostró en cada ejercicio (estímulo visible) para el informe futuro (RF21, parcial).
- Sustituir en la web la fuente de ejercicios de prueba por la generada.

**Cobertura RF:** RF19 y, en parte, RF21 (estímulos visibles; respuestas con imágenes de grupos y con cifras). Mantiene RF05, RF08 y RF22 tal como están especificados.

**Fuera de alcance:**
- Adaptación de dificultad y elección de nivel según el historial (RF06): el nivel de partida es fijo.
- Diagnóstico inicial (RF04).
- Estímulos breves u ocultos, memoria visual y secuencias (resto de RF21); banda numérica, unir puntos y equivalencias.
- Selección antes de enviar y arrastre (RF20): se responde con un toque.
- Audio y locución de las consignas (RF07): el enunciado se muestra como texto.

## Capabilities

### New Capabilities
- `exercise-generation`: cómo se crea cada ejercicio: plantillas y niveles, solución previa, validación de variantes, reproducibilidad, no repetición y selección de la siguiente habilidad.
- `exercise-presentation`: cómo se muestra y se responde un ejercicio generado: escena dibujada con los mismos parámetros, temas originales, opciones táctiles y registro de lo mostrado.

### Modified Capabilities
Ninguna. `activity-session` y `session-recovery` ya exigen que la recarga recupere el mismo ejercicio con sus opciones en el mismo orden; este cambio lo cumple guardando el ejercicio completo como hasta ahora.

## Impact

- Paquetes nuevos: `packages/exercise-generators` (TypeScript puro, sin React ni base de datos) y `packages/exercise-renderers` (React y SVG).
- `packages/shared-types`: `Exercise` gana habilidad, nivel, tema, parámetros por plantilla y exposición. Las sesiones guardadas con el ejercicio de prueba dejan de ser compatibles (fase 1, solo datos locales de prueba).
- `apps/web`: usa la fuente generada y los renderizadores; los e2e dejan de leer la respuesta del enunciado.
- Depende de: `add-visual-identity` (tokens, componentes, registro de recursos). Debe implementarse después.
