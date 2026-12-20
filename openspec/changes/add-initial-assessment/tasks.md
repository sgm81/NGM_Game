# Tasks

## 1. Regla de colocación (adaptive-engine, pura)

- [x] 1.1 Añadir `place` a `DecisionOutcome` y crear el módulo `assessment` con la regla del diagnóstico (9 preguntas, 3 por habilidad), `assessmentLevel(respuestas, habilidad)` y `placeSkills(respuestas)` según D1 y D3; verificar con Vitest los escenarios «Aciertos seguidos suben al nivel 2», «Un fallo mantiene el nivel 1», «Acierto y fallo en el nivel 2 no se confirma», «Tres aciertos colocan en el nivel 2», «Dos secuencias distintas, dos colocaciones explicadas» y «Recalcular da lo mismo» (incluye motivo, ids, aciertos y versión)
- [x] 1.2 Ampliar `deriveState` con `{ assessment }` (D3); verificar «Inicio tras el diagnóstico», «El diagnóstico no es práctica» (ventanas, contadores y estados intactos), «Recalcular con diagnóstico da lo mismo» y que `independence.test.ts` sigue pasando en Node

## 2. Máquina de actividad configurable

- [x] 2.1 Añadir `durationMs` y `maxExercises` a `createActivityMachine` y a `contextToSession` (D4); verificar con Vitest que con los valores por defecto pasan sin cambios todas las pruebas existentes, que con `maxExercises: 3` se cierra exactamente una vez tras la corrección de la tercera respuesta («Nueve ejercicios alternados», cierre único), que sigue abierta pasados 650 s con una duración de 15 minutos y que recargar tras una respuesta no la duplica

## 3. Almacenamiento

- [x] 3.1 Subir IndexedDB a la versión 3 con `assessment-sessions` y `assessment-attempts` (D2) y crear los repositorios del diagnóstico para IndexedDB y memoria, compartiendo `progress`; envolverlos en `ResilientRepository` y exponerlos como `storage.assessment`; verificar con `fake-indexeddb` «Actualización con datos» (desde una base v2 con sesiones, intentos y progreso), la idempotencia de `recordAttempt` («Un doble envío no duplica la respuesta») y que `loadActive` de la práctica no devuelve sesiones del diagnóstico
- [x] 3.2 Cargar las respuestas del diagnóstico completado en `loadAdaptiveHistory` y en `createAdaptiveRuntime` (todos los `deriveState` las incluyen); verificar con Vitest que con diagnóstico completado el primer ejercicio de cada habilidad es el objetivo colocado, que uno a medias no cuenta y que sin diagnóstico nada cambia

## 4. Voz

- [x] 4.1 Añadir al catálogo, a `phrases` y al narrador las frases de presentación, agradecimiento y cierre, y `say`/`acknowledged` (D7); verificar con Vitest «Bienvenida hablada», «Agradecimiento hablado tras un fallo» (sin solución ni efecto) y que el catálogo completo, «lo que se oye coincide con lo escrito» y los silencios por pausa o por interruptor siguen pasando

## 5. Pantalla y entrada

- [x] 5.1 Hacer que `useActivity` admita la variante `assessment` (repositorio, runtime y opciones de la máquina del diagnóstico) y crear `AssessmentScreen` con bienvenida, ejercicio, pausa, corrección neutra y cierre (D5, D7); verificar con pruebas de componente «Un fallo no se señala», «Acierto y fallo se ven igual» (mismo texto, opciones sin marcas, mismos estados de mascota y bailarina) y la ausencia del camino de 10 minutos
- [x] 5.2 Crear la elección de entrada (D6) y usarla en `App`; verificar con pruebas de componente «Primera visita», «Quien ya practicó salta el diagnóstico», «Una actividad guardada sin respuestas también lo salta» y «Finalizar y volver a entrar»

## 6. Recorridos, capturas y documentación

- [x] 6.1 Adaptar los helpers y los e2e existentes para partir de un perfil con el diagnóstico completado (D8) y comprobar que todos siguen pasando
- [x] 6.2 Añadir e2e con reloj pausado: primera visita muestra el diagnóstico; abrir la bienvenida y volver no registra intentos; terminar el diagnóstico coloca las habilidades y la siguiente entrada ofrece la práctica en el nivel colocado (con un perfil que acierta todo y otro que falla todo); recargar a mitad lo reanuda; un perfil con intentos lo salta; el fallo no se señala y no pasa a los 600 s activos
- [x] 6.3 Añadir a las capturas de revisión visual la bienvenida del diagnóstico, un ejercicio, la corrección neutra, la pausa y el cierre en 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir hasta que estén bien
- [x] 6.4 Actualizar `Readme.md` (primer arranque y diagnóstico); verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` y que el bundle cumple `scripts/check-bundle-size.mjs`

## Workflow follow-up

- Revisión pedagógica de la escalera y de la colocación (umbrales pendientes de especialista) y prueba con la niña en la tablet real.
- Archivar después de que este cambio se fusione; el panel adulto para repetir el diagnóstico será otro cambio.
