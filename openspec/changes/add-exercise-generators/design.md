# Design

## Context

El motor (`packages/exercise-engine`) pide ejercicios a un puerto `ExerciseSource.next({ sessionId, index })` y guarda el `Exercise` completo en la sesión, así que una recarga ya recupera el mismo ejercicio sin regenerarlo. La web usa hoy `stubExerciseSource` (`packages/exercise-engine/src/stub-exercise.ts`). El tipo `Exercise` (`packages/shared-types`) tiene `id`, `template`, `version`, `seed`, `prompt`, `options[{id,label}]` y `solutionOptionId`. Este cambio se implementa después de `add-visual-identity`, del que usa `packages/ui` (tokens, `OptionCard`, `Sparkles`, registro de recursos). Requisitos en `specs/exercise-generation` y `specs/exercise-presentation`.

## Goals / Non-Goals

**Goals:**
- Generadores puros, deterministas y probados con propiedades sobre cientos de variantes.
- Un formato de ejercicio que el futuro motor de adaptación (RF06) pueda consumir sin cambios: habilidad, nivel y parámetros explícitos.
- Escenas en SVG que derivan solo de los parámetros guardados.

**Non-Goals:**
- Elegir el nivel según el rendimiento (RF06).
- Más plantillas que las tres de la primera versión.

## Decisions

### D1. Paquetes
- `packages/exercise-generators`: PRNG, plantillas, validadores, selector y `createGeneratedExerciseSource()`. Depende solo de `@nubo/shared-types` y de los tipos de `@nubo/exercise-engine`. Sin React, DOM ni almacenamiento (se añade la misma prueba de independencia que tiene el motor).
- `packages/exercise-renderers`: componentes React y SVG, uno por plantilla, más el catálogo de temas y objetos. Depende de `@nubo/ui`.
- *Alternativa:* todo dentro de `exercise-engine` (mezcla reloj y contenido, y engorda el paquete que más estabilidad necesita).

### D2. Generador pseudoaleatorio
`mulberry32` sembrado con un hash FNV-1a de 32 bits de la cadena `"<sessionId>:<index>:<intento>"`. API mínima: `next()`, `int(min, max)`, `pick(array)`, `shuffle(array)`. Se guarda `seed` (el entero resultante) en el ejercicio y `version` por plantilla; cambiar el algoritmo o una plantilla obliga a subir su `version`.
- *Alternativas:* `Math.random` (no reproducible); librerías como `seedrandom` (dependencia innecesaria para 20 líneas).

### D3. Modelo de datos del ejercicio
Se amplía `Exercise` en `shared-types` (los campos actuales se mantienen):

```ts
type Skill = 'counting' | 'comparison' | 'addition';
type ThemeId = 'enchanted-forest' | 'floating-islands' | 'magic-sea';
interface ScenePoint { x: number; y: number }          // coordenadas normalizadas 0..1
type ExerciseParams =
  | { template: 'counting'; count: number; objects: ScenePoint[] }
  | { template: 'comparison'; left: number; right: number;
      leftObjects: ScenePoint[]; rightObjects: ScenePoint[]; ask: 'more' }
  | { template: 'addition'; a: number; b: number;
      aObjects: ScenePoint[]; bObjects: ScenePoint[] };
interface Exercise {
  // …campos actuales…
  skill: Skill; level: 1 | 2; theme: ThemeId; objectKind: string;
  params: ExerciseParams;
  exposure: { mode: 'visible' };                         // RF21: siempre visible en esta versión
  options: Array<{ id: string; label: string; kind: 'number' | 'group' }>;
}
```

En comparar, las opciones son `{ id: 'left', kind: 'group' }` y `{ id: 'right', kind: 'group' }`. En contar y sumar, cuatro cifras `n<valor>`. Las sesiones guardadas con el ejercicio de prueba antiguo no se migran: al restaurar, si el ejercicio no tiene `params`, la web descarta esa sesión y muestra la bienvenida (datos de prueba locales de la fase 1).

### D4. Plantillas

| Plantilla | Nivel 1 | Nivel 2 | Opciones |
|---|---|---|---|
| Contar | cantidad 1–5 | cantidad 1–10 | 4 cifras distintas en [1, máx.] con la solución y distractores cercanos (±1, ±2) |
| Comparar | cantidades 1–5, diferencia ≥ 2 | cantidades 1–10, diferencia ≥ 1 | los dos grupos; el lado correcto se reparte al 50 % |
| Sumar | a, b ≥ 1 y a + b ≤ 5 | a, b ≥ 1 y a + b ≤ 10 | 4 cifras distintas con el total, a + b ± 1 y otra cercana |

Enunciados (en `exercise-generators`, derivados de los parámetros y del objeto del tema): «¿Cuántas {objetos} hay?», «¿Dónde hay más {objetos}? Toca el grupo.», «Juntamos las {objetos}. ¿Cuántas hay en total?».

### D5. Disposición de objetos y validación
Los objetos se colocan con muestreo por rechazo en una cuadrícula normalizada: radio relativo fijo por objeto, distancia mínima entre centros de 2,4 radios y márgenes de 1,2 radios. En comparar y sumar, cada grupo ocupa su mitad de la escena con un separador visual. Validadores: única opción correcta, opciones distintas y en rango, sin empate en comparar, sin solapamiento y dentro de márgenes. Si una variante falla, se reintenta con `intento + 1` (máx. 20); agotar los intentos es un error de programación que las pruebas de propiedades deben hacer imposible.

### D6. No repetición sin estado
La «combinación» de un ejercicio es `template + level + valores` (sin tema ni posiciones). Para el ejercicio `index`, la fuente regenera de forma determinista los cinco anteriores de la misma sesión (memorizados en una caché por sesión) y descarta las semillas cuya combinación coincida, reintentando con el siguiente `intento`. Así no hace falta guardar historial y funciona igual tras una recarga.
- *Alternativa:* guardar el historial en la sesión (más datos y migración).

### D7. Selector
`createGeneratedExerciseSource({ startLevel = { counting: 1, comparison: 1, addition: 1 } })` elige la habilidad por `index % 3` en el orden contar, comparar, sumar. Este es el punto que sustituirá el motor de adaptación (RF06).

### D8. Renderizado
`<ExerciseScene exercise>` en `exercise-renderers` elige `CountingScene`, `ComparisonScene` o `AdditionScene`. Cada una dibuja un SVG con `viewBox` fijo, el fondo del tema y los objetos en `params.*Objects` escalados al `viewBox`; cada objeto lleva `data-object` para las pruebas. En comparar, cada grupo es un botón (`OptionCard` en variante grupo, `data-testid="option-left|right"`). En contar y sumar, las cifras se muestran con `OptionCard` (`data-testid="option-n<valor>"`). Los objetos de cada tema (setas mágicas, luciérnagas y hojas doradas; cristales, estrellas y faroles de luz; conchas, perlas y peces luna) son SVG propios registrados en `assets/REGISTRO.md`.

### D9. Integración en la web
`useActivity` usa `createGeneratedExerciseSource()` en lugar de `stubExerciseSource`. `ActivityScreen` sustituye la lista de opciones por `<ExerciseScene>`, manteniendo la corrección, la mascota y los `data-testid` de la identidad visual. `stubExerciseSource` sigue existiendo para las pruebas del motor.

### D10. Pruebas
- Vitest de propiedades en `exercise-generators`: 100 variantes por plantilla y nivel (rangos, solución, opciones, sin empates, sin solapamiento, dentro de márgenes), determinismo por semilla, no repetición en ventanas de cinco sobre 300 ejercicios, rotación del selector y prueba de independencia.
- Vitest de componentes en `exercise-renderers`: el número de `[data-object]` coincide con los parámetros; el tema no cambia opciones ni solución.
- Playwright: los e2e dejan de leer la respuesta del enunciado y la leen de la sesión guardada en IndexedDB (`currentExercise.solutionOptionId`) con un ayudante nuevo; nuevos e2e de una actividad completa respondiendo bien, de comparar tocando un grupo, de recarga con la misma escena (mismas posiciones de `[data-object]`) y de visibilidad y solapamiento en 1280×800 y 820×1180.

## Risks / Trade-offs

- [Muestreo por rechazo que no encuentra hueco con 10 objetos grandes] → Radio calculado para que 10 objetos quepan de sobra en media escena; la prueba de 100 variantes lo vigila.
- [Distractores demasiado obvios o demasiado parecidos] → Reglas de D4 sencillas; ajustarlas con un especialista antes de evaluar aprendizaje (regla del proyecto).
- [Regenerar los cinco anteriores en cada petición] → Caché por sesión; coste despreciable (como mucho unas pocas decenas de ejercicios por actividad).
- [Sesiones guardadas con el formato antiguo] → Se descartan al restaurar (D3); solo afecta a datos de prueba locales.
- [Leer la solución de IndexedDB en e2e acopla las pruebas al formato guardado] → Se aísla en un único ayudante de `e2e/helpers.ts`.

## Migration Plan

Sin migración de datos (D3). Al desplegar, cualquier sesión antigua se descarta y el niño ve la bienvenida.
