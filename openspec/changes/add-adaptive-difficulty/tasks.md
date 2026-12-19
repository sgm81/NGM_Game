# Tasks

## 1. Datos del intento

- [x] 1.1 Añadir a `Attempt` en `shared-types` los campos `learnerId`, `skill`, `level`, `template`, `firstTryUnaided` y `comboKey`, y los tipos `ObjectiveId`, `ObjectiveState`, `SkillState`, `Decision` y `LearnerProgress` (diseño D2 y D3); verificar que `pnpm typecheck` pasa
- [x] 1.2 Hacer que `createAttempt` del motor rellene los campos nuevos desde el ejercicio actual y que `buildStubExercise` declare `skill: 'counting'` y `level: 1`; verificar con Vitest el escenario «Contenido de un intento» con los campos nuevos

## 2. Motor de adaptación (RF06)

- [x] 2.1 Crear `packages/adaptive-engine` con Vitest y la prueba de independencia; definir objetivos, prerrequisitos y `RULE_V1`; verificar «Prerrequisito de sumar en nivel 1» y que la prueba de independencia falla al importar `react`
- [x] 2.2 Implementar `applyAttempt` con las ventanas de cinco respuestas; verificar «La ventana se cierra con la quinta respuesta» y «Un ejercicio sin contestar no cuenta»
- [x] 2.3 Implementar la decisión por umbrales y la recuperación del prerrequisito con su vuelta (D3); verificar «Cuatro aciertos suben de nivel», «Tres aciertos mantienen el nivel», «Un acierto recupera el prerrequisito», «Sin prerrequisito se mantiene el objetivo» y «Recuperación superada»
- [x] 2.4 Implementar `nextObjective` y las decisiones explicables con motivo en castellano (D4); verificar «Inicio sin historial» y «Dos secuencias distintas, dos decisiones explicadas»
- [x] 2.5 Implementar `deriveState` con el orden de D4; verificar «Recalcular da lo mismo» y la propiedad de que aplicar los intentos uno a uno da el mismo estado que derivarlos de golpe

## 3. Progreso de aprendizaje (RF10, datos)

- [x] 3.1 Implementar los estados de objetivo y `progressOf` con el porcentaje y su denominador; verificar «Sin evaluar no es rendimiento bajo», «Consolidado se mantiene» y «Dos de seis»
- [x] 3.2 Añadir el detalle por objetivo (respuestas, aciertos, última práctica y última decisión); verificar «Detalle tras practicar»

## 4. Integración con los generadores

- [x] 4.1 Añadir a `createGeneratedExerciseSource` las opciones `selectLevel` y `recentComboKeys` (D5), manteniendo el comportamiento sin opciones; verificar que las pruebas existentes de los generadores siguen pasando y que con opciones se usa el nivel indicado
- [x] 4.2 Verificar con Vitest de integración (arnés del motor más fuente generada más adaptación) «El nivel sigue a la adaptación», «Rotación de habilidades» con un alumno sin historial, y los dos niños simulados de D8

## 5. Conexión en la web y almacenamiento

- [x] 5.1 Subir IndexedDB a la versión 2 con el almacén `progress` y el índice `by-learner` (D7); verificar con `fake-indexeddb` que una base v1 con sesiones e intentos migra sin perderlos
- [x] 5.2 Conectar en `useActivity` la lectura de intentos, `deriveState`, la fuente con selector adaptativo y el envoltorio que aplica cada intento y guarda el progreso (D6); verificar «Terminar una actividad actualiza las competencias trabajadas» con una prueba de componente
- [x] 5.3 Recalcular el progreso al arrancar si cambia `ruleVersion`; verificar «Nueva versión de la regla» con `fake-indexeddb`
- [x] 5.4 Añadir el e2e con reloj pausado: cinco aciertos en contar hacen que el siguiente ejercicio de contar sea de nivel 2, y se mantiene tras recargar («La recarga no cambia el siguiente objetivo»)
- [x] 5.5 Documentar en `Readme.md` la regla de adaptación, sus umbrales y que están pendientes de validar por un especialista; verificar que `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm e2e` pasan

## Workflow follow-up

- Implementar cuando el PR de `add-exercise-generators` esté fusionado en `main`.
- Archivar después de `add-exercise-generators` (este cambio modifica su spec `exercise-generation`).
