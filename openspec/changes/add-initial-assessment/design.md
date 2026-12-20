# Design

## Context

- La práctica es una máquina XState (`createActivityMachine`) con reloj de 600 s activos, guardado en cada cambio y recuperación tras recarga. Recibe un `ExerciseSource` y un `SessionRepository` por inyección.
- La adaptación (`adaptive-engine`) es pura: `deriveState(intentos)` reproduce los intentos y produce el estado (objetivo de cada habilidad, ventanas, decisiones). El progreso guardado se recalcula con ella.
- IndexedDB (versión 2) tiene `sessions`, `attempts` y `progress`. `loadActive()` devuelve la última sesión guardada.
- Hoy toda primera visita cae en la práctica. Los e2e existentes empiezan siempre desde un perfil vacío y esperan la práctica (`start`).

## Goals / Non-Goals

**Goals:**
- Que un diagnóstico de 9 ejercicios sitúe cada habilidad en el nivel 1 o 2 con una regla determinista y explicable, y que la práctica empiece ahí.
- Reutilizar la máquina, el generador, las escenas y la voz; no tocar la regla de adaptación ni sus umbrales.
- Que abrir la bienvenida no deje rastro y que el diagnóstico sobreviva a una recarga.

**Non-Goals:**
- Repetir el diagnóstico desde un panel adulto, nuevas habilidades o niveles, varios alumnos.
- Validar pedagógicamente la regla: es un primer criterio razonable, pendiente de especialista.

## Decisions

### D1. Escalera de 3 preguntas por habilidad (9 en total)
Pregunta 1 en nivel 1. Pregunta 2 en nivel 2 si se acertó la 1, si no en nivel 1. Pregunta 3 en nivel 2 si se acertaron las dos primeras, si no en nivel 1. Colocación: nivel 2 solo si las dos preguntas de nivel 2 se acertaron; en cualquier otro caso, nivel 1.
- *Por qué*: con solo dos niveles, dos aciertos en el nivel 2 evitan colocar por un acierto casual (en 4 opciones, uno al azar es probable) y el máximo es de 9 respuestas (~3 min para un niño de 5 años). La regla es una función pura del historial de la habilidad, así que el nivel de la siguiente pregunta se recalcula tras una recarga sin guardar nada más.
- *Alternativas*: 4 preguntas por habilidad (12) con reglas más finas: más largo para un niño de 5 años sin información útil con solo dos niveles. Adaptativo con ventanas de cinco como la práctica: 15 ejercicios o más.

### D2. Las respuestas del diagnóstico viven aparte de los intentos de práctica
Dos almacenes nuevos (IndexedDB v3): `assessment-sessions` y `assessment-attempts`. Las respuestas tienen la misma forma que un intento (`Attempt`) pero **no** entran en `attempts`.
- *Por qué*: el criterio «quien tiene intentos salta el diagnóstico» y «abrir y volver no registra intentos» se leen sin ambigüedad; las ventanas de cinco no se contaminan con 3 respuestas por habilidad; `loadActive()` de la práctica no encuentra por error una sesión de diagnóstico; y la repetición futura del diagnóstico no mezcla datos.
- *Alternativa*: un campo `kind` en `sessions` y `attempts`. Obliga a filtrar en todas las lecturas (adaptación, progreso, futuras sincronizaciones) y un olvido mezclaría datos.
- *Migración*: `oldVersion < 3` solo crea los dos almacenes con sus índices (`by-updated`, `by-session`); no toca los datos. Prueba con `fake-indexeddb` desde una base v2 con datos.
- El diagnóstico usa su propio repositorio (`SessionRepository` + `LearnerStore`) con el mismo almacén de `progress`, envuelto en `ResilientRepository` como la práctica, para tener reintentos y el aviso de «no guardado». Con IndexedDB no disponible hay una variante en memoria.

### D3. Colocación como decisiones derivadas, no como estado guardado aparte
`placeSkills(respuestas)` (puro, en `adaptive-engine`) devuelve una `Decision` por habilidad con respuestas (`outcome: 'place'`, `objective` y `next` = objetivo de partida, `attemptIds` = sus respuestas, `correct`, `needsExplanation` si 0 aciertos, `reason` en castellano, `ruleVersion` = versión de la regla de adaptación). `deriveState(intentos, { assessment })` parte del estado inicial, fija `skills[s].target` con la colocación, añade esas decisiones a `decisions` y reproduce después los intentos. No toca los estados de los objetivos (siguen «sin evaluar») ni sus ventanas ni contadores.
- *Por qué*: «derivado solo de datos guardados» se mantiene (recalcular siempre da lo mismo), y el progreso guardado se vuelve a calcular desde intentos + diagnóstico igual que hoy. `Decision` y `DecisionOutcome` solo ganan el valor `place`, así que lo que lea decisiones (panel futuro) las trata igual.
- Solo cuenta el diagnóstico **completado**: uno a medias no altera la práctica (que no se ofrece hasta terminarlo).

### D4. Reutilizar la máquina de actividad con dos opciones nuevas
`createActivityMachine(deps, { feedbackMs, durationMs, maxExercises })`. `durationMs` (por defecto 600 000) sustituye a la constante del límite; `maxExercises` (por defecto sin límite) hace que, tras la corrección de la respuesta número N, la máquina vaya a `completed` en lugar de `loading`. El diagnóstico usa `maxExercises: 9` y `durationMs` de 15 minutos como red de seguridad (nunca se espera que actúe). La práctica no cambia de comportamiento (pruebas existentes).
- *Alternativa*: máquina nueva simplificada. Duplicaría reloj, guardado, recuperación e idempotencia, justo lo que ya está probado.

### D5. Fuente de ejercicios y runtime del diagnóstico
`createGeneratedExerciseSource({ selectObjective, recentComboKeys })` ya admite un nivel por turno: el runtime del diagnóstico responde con `assessmentLevel(respuestas, habilidad)` (puro, D1) y con las combinaciones recientes de su sesión. Al llegar una respuesta se añade a la lista en memoria y se guarda en el repositorio del diagnóstico. Al completarse la sesión, el runtime guarda el progreso derivado (`deriveState([], { assessment })`) para que el progreso guardado ya incluya la colocación; en la práctica, `loadAdaptiveHistory` carga también las respuestas del diagnóstico completado y todos los `deriveState` las incluyen.

### D6. Elección de entrada
Un componente de entrada abre el almacenamiento una vez y decide: hay intentos de práctica o una actividad de práctica guardada → práctica; si no, hay sesión de diagnóstico completada → práctica; en otro caso (ninguna o a medias) → diagnóstico. La pantalla de diagnóstico, al terminar, pide volver a decidir y entra en la práctica. Una actividad de práctica guardada sin intentos cuenta como «ya practicó» para no romper perfiles existentes.

### D7. Pantalla y corrección neutra
`AssessmentScreen` comparte el marco (cielo, mascota, bailarina) con `ActivityScreen`. Bienvenida con título «Vamos a conocernos», una frase, botón «Empezar» y altavoz que lee la presentación. Durante el diagnóstico: sin camino de los 10 minutos (una barra de estrellas por pregunta, «3 de 9» no se muestra como número); las opciones no cambian de estado al corregir; mascota y bailarina con estado fijo amable; el mensaje es «¡Gracias!» + «¡Vamos con otro!». El narrador gana `say(frase)` y `acknowledged()` (sin efecto sonoro de acierto o error); `useNarration` recibe un modo amable. El cierre muestra «¡Ya nos conocemos!» y el botón «Jugar».

### D8. Pruebas de la práctica y perfiles vacíos
Los e2e de la práctica parten de un perfil vacío, que ahora recibe el diagnóstico. Los helpers (`startActivity`, `installPausedClock`, `gotoPractice`) preparan un perfil con el diagnóstico completado (una sesión de diagnóstico `completed` escrita en IndexedDB y recarga) antes de probar la práctica. No hay ningún atajo en el código de producción.

## Risks / Trade-offs

- [Dos niveles hacen la escalera muy simple; un niño que acierta al azar la segunda y la tercera de nivel 2 se coloca arriba] → la práctica corrige (si falla, una ventana mala hace recuperar el prerrequisito); los umbrales están pendientes de revisión pedagógica (se anota en el PR).
- [El diagnóstico se queda a medias para siempre] → se reanuda en cada entrada; el panel adulto futuro podrá descartarlo.
- [Una actividad guardada sin intentos salta el diagnóstico] → decisión conservadora para no mostrar el diagnóstico a quien ya usa la app.
- [Subir la versión de IndexedDB bloquea si otra pestaña tiene la base abierta] → solo se añaden almacenes y es el mismo riesgo que la migración 1→2.
- [Voz en bienvenida: los navegadores bloquean voz sin un gesto] → la presentación se lee al pulsar el altavoz (un gesto), nunca sola.

## Migration Plan

IndexedDB 2→3 solo añade almacenes. Sin datos que transformar. Marcha atrás: ignorar los dos almacenes nuevos (la versión anterior de la app no los usa, aunque abrir una base v3 con código v2 falla: no se prevé volver atrás).
