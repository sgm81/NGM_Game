# Design

## Context

Tras `add-exercise-generators`, cada `Exercise` tiene `skill`, `level`, `template` y `params`, y `createGeneratedExerciseSource` elige la habilidad por `index % 3` con un nivel de partida fijo (su diseño D7). Para no repetir combinaciones, esa fuente regenera de forma determinista los cinco ejercicios anteriores a partir de `(sessionId, index)` (su diseño D6). Los intentos (`Attempt`) se guardan en IndexedDB (`nubo` v1, almacén `attempts`) y hoy solo llevan `exerciseId`, sin habilidad ni nivel. La regla de adaptación viene de Requisitos-Smartick.md, sección 3, «Regla inicial propuesta para prototipo». Requisitos en `specs/`; motivación en proposal.md.

## Goals / Non-Goals

**Goals:**
- Un motor de adaptación puro: `estado = plegar(intentos)`, sin efectos, idéntico en el navegador, en las pruebas y, más adelante, en el servidor.
- Decisiones explicables y versionadas, listas para el informe del tutor.
- Datos preparados para varios alumnos (perfiles, RF01) sin implementarlos.

**Non-Goals:**
- Interfaz del tutor, diagnóstico, explicación visual, repasos espaciados.
- Ajustar exposición o memoria visual (no existen aún).

## Decisions

### D1. Paquete `packages/adaptive-engine`
Funciones puras sobre tipos de `shared-types`: `objectives`, `prerequisiteOf(objective)`, `initialState()`, `applyAttempt(state, attempt)`, `deriveState(attempts)` (equivale a aplicar los intentos en orden sobre `initialState()`), `nextObjective(state, skill)` y `progressOf(state)`. Sin React, DOM ni almacenamiento (misma prueba de independencia que el motor). Constantes de la regla en un objeto `RULE_V1` con `version: 1`, `windowSize: 5`, `consolidateMin: 4`, `stayMin: 2`.
- *Alternativa:* adaptación dentro de `exercise-generators` (mezcla «qué practicar» con «cómo generarlo»; Stack-Nubo.md ya separa `adaptive-engine`).

### D2. Campos nuevos del intento
`Attempt` gana `learnerId` (en esta versión siempre `'local'`), `skill`, `level`, `template`, `firstTryUnaided` (siempre `true` en esta versión: no hay ayudas ni segundo intento) y `comboKey` (`template:level:valores`, la combinación que usa la no repetición). El motor (`createAttempt` en `activity-machine.ts`) los copia del ejercicio actual. El ejercicio de prueba (`buildStubExercise`) pasa a declarar `skill: 'counting'`, `level: 1`.

### D3. Estado de adaptación
```ts
type ObjectiveId = `${Skill}-${1 | 2}`;          // p. ej. 'counting-1'
interface ObjectiveState {
  status: 'unassessed' | 'practicing' | 'low' | 'consolidated';
  window: string[];                              // ids de intentos de la ventana abierta (< 5)
  windowCorrect: number;
  answered: number; correctFirstTry: number;
  lastPracticedAt: string | null;
  lastDecision: Decision | null;
}
interface SkillState {
  target: ObjectiveId;                           // objetivo de la habilidad
  remediation: {
    prerequisite: ObjectiveId; from: ObjectiveId;
    window: string[]; windowCorrect: number;     // ventana propia de la recuperación
  } | null;
}
interface Decision {
  ruleVersion: number; objective: ObjectiveId; attemptIds: string[];
  correct: number; outcome: 'consolidate' | 'stay' | 'remediate' | 'resume';
  next: ObjectiveId; needsExplanation: boolean; reason: string; decidedAt: string;
}
```
Un intento se asigna al objetivo `skill-level` de su ejercicio. Al llegar a cinco, se decide (spec `adaptive-difficulty`) y la ventana se vacía. Consolidar actualiza `target` al siguiente nivel si existe. Recuperar fija `remediation` en la habilidad que estaba practicando el objetivo fallido, con una **ventana de recuperación propia y vacía**, independiente de las respuestas que el prerrequisito ya tuviera abiertas en su propia ventana. Una respuesta pertenece a la ventana de recuperación de una habilidad si es del objetivo prerrequisito y se dio en el turno de esa habilidad (el turno sale de la posición del intento: `(order - 1) % 3`, con el orden contar, comparar, sumar). Esa misma respuesta sigue contando para las estadísticas y la ventana propias del prerrequisito. La decisión de vuelta se toma al cerrarse la ventana de recuperación (cinco respuestas), nunca antes: con 2 o más aciertos se borra `remediation` y se vuelve a `from` (decisión `resume`); con 0 o 1 se aplica la regla al prerrequisito, es decir, `remediation` pasa a su propio prerrequisito con otra ventana vacía, o, si no lo tiene, se sigue en el mismo prerrequisito con otra ventana vacía (decisión `remediate`). Las decisiones de vuelta se guardan con el prerrequisito como objetivo, las cinco respuestas de la ventana de recuperación y su motivo. `nextObjective(state, skill)` devuelve `remediation.prerequisite` si existe y, si no, `target`.

### D4. Orden y determinismo
`deriveState` ordena los intentos por `submittedAt`, después por `sessionId` y después por `order`. Los motivos (`reason`) se generan con plantillas fijas en castellano, por ejemplo: «5 respuestas de contar (nivel 1) con 4 aciertos al primer intento: consolidado. Pasa a contar (nivel 2).». `decidedAt` es el `submittedAt` del quinto intento, no la hora actual, para que recalcular dé lo mismo.

### D5. Integración con los generadores
`createGeneratedExerciseSource` acepta dos opciones nuevas: `selectLevel(skill) → level` y `recentComboKeys(sessionId) → string[]`. Si se pasan, sustituyen al nivel de partida fijo (su D7) y a la regeneración sin estado de los cinco anteriores (su D6), que no sirve cuando el nivel depende del historial. Sin opciones, la fuente se comporta como hasta ahora (útil en pruebas). La rotación de habilidades por `index % 3` se mantiene.

### D6. Conexión en la web
Al arrancar, `useActivity` lee todos los intentos del alumno `'local'`, calcula `deriveState` y crea la fuente con `selectLevel = (skill) => nivel de nextObjective(state, skill)` y `recentComboKeys` = `comboKey` de los cinco últimos intentos de la sesión. Un envoltorio del repositorio aplica `applyAttempt` a cada intento registrado, de modo que una decisión tomada en mitad de la actividad afecta al siguiente ejercicio de esa habilidad. El progreso se guarda al cerrar cada ventana y al terminar la actividad.

### D7. Almacenamiento: IndexedDB versión 2
La actualización de v1 a v2 añade el almacén `progress` (clave `learnerId`) con `{ learnerId, ruleVersion, objectives, skills, decisions, updatedAt }` y un índice `by-learner` en `attempts`. Los intentos v1 (sin `skill`) se ignoran en la adaptación: son del ejercicio de prueba. Al arrancar, si `progress.ruleVersion` no es la versión actual o no existe, se recalcula con `deriveState` y se guarda.
- *Alternativa:* guardar solo el progreso y no recalcular (más rápido, pero no permite cambiar la regla ni auditar decisiones).

### D8. Pruebas
- Vitest en `adaptive-engine`: un caso por escenario de las specs, propiedades (recalcular es idempotente; aplicar uno a uno = derivar de golpe; el progreso nunca baja de consolidados) y la prueba de independencia.
- Vitest de integración con el arnés del motor y la fuente generada: un niño simulado que acierta todo pasa contar 1 → contar 2 en su sexto ejercicio de contar; uno que falla todo en sumar 1 recibe contar 1 en el turno de sumar.
- Vitest con `fake-indexeddb`: migración v1 → v2 conservando sesiones e intentos, y recálculo al cambiar `ruleVersion`.
- Playwright con reloj pausado: acertar cinco ejercicios de contar y comprobar (leyendo la sesión en IndexedDB) que el siguiente de contar es de nivel 2, también tras recargar.

## Risks / Trade-offs

- [Umbrales sin validar pedagógicamente] → Constantes en `RULE_V1` con su versión; el proyecto exige revisión de un especialista antes de usarlos para evaluar.
- [`submittedAt` depende del reloj del dispositivo] → Desempate por `sessionId` y `order`; un cambio de hora solo puede reordenar intentos de actividades distintas, con efecto mínimo. Se revisará con la sincronización de la fase 2.
- [Recalcular todo al arrancar con muchos intentos] → Coste lineal y pequeño (cientos de intentos); el progreso guardado evita recalcular si la versión coincide.
- [Choque con la implementación en curso de los generadores (D6/D7 de su diseño)] → Este cambio se implementa cuando su PR esté fusionado y amplía su fuente con opciones, sin quitar el comportamiento anterior.

## Migration Plan

La base de datos sube a la versión 2 en la primera carga (D7). Volver atrás exigiría borrar los datos del sitio; aceptable en la fase 1 (solo datos locales).
