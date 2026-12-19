# adaptive-difficulty Specification

## Purpose

Decide qué objetivo practica el niño a continuación a partir de sus respuestas, con una regla determinista, versionada y explicable, para que cada respuesta influya en la práctica siguiente.

## Requirements

### Requirement: Objetivos y prerrequisitos
Cada combinación de habilidad y nivel SHALL ser un objetivo: contar 1, contar 2, comparar 1, comparar 2, sumar 1 y sumar 2. Los prerrequisitos SHALL ser: contar 2 ← contar 1; comparar 1 ← contar 1; comparar 2 ← comparar 1; sumar 1 ← contar 1; sumar 2 ← sumar 1. Contar 1 no tiene prerrequisito. (RF06)

#### Scenario: Prerrequisito de sumar en nivel 1
- **WHEN** se consulta el prerrequisito del objetivo sumar 1
- **THEN** el resultado es contar 1

### Requirement: Ventanas de cinco respuestas
La adaptación SHALL evaluar cada objetivo en ventanas de cinco respuestas a ejercicios distintos de ese objetivo. Un acierto SHALL contar para la ventana solo si fue al primer intento y sin ayuda. Los ejercicios sin contestar SHALL NOT formar parte de ninguna ventana. (RF06)

#### Scenario: La ventana se cierra con la quinta respuesta
- **GIVEN** cuatro respuestas registradas en el objetivo contar 1
- **WHEN** se registra la quinta respuesta de contar 1
- **THEN** la ventana se cierra y se toma una decisión para contar 1

#### Scenario: Un ejercicio sin contestar no cuenta
- **GIVEN** una actividad que termina con un ejercicio de contar 1 sin contestar
- **WHEN** se calculan las ventanas
- **THEN** ese ejercicio no forma parte de ninguna ventana

### Requirement: Decisión según los aciertos de la ventana
Al cerrarse una ventana, el sistema SHALL decidir: con 4 o 5 aciertos, consolidar el objetivo y pasar al siguiente nivel de la habilidad si existe; con 2 o 3, seguir en el mismo objetivo con ejemplos nuevos; con 0 o 1, practicar el prerrequisito durante una ventana y marcar que hace falta una explicación visual. (RF06)

#### Scenario: Cuatro aciertos suben de nivel
- **GIVEN** una ventana de contar 1 con 4 aciertos
- **WHEN** se toma la decisión
- **THEN** contar 1 queda consolidado y el siguiente ejercicio de contar es de nivel 2

#### Scenario: Tres aciertos mantienen el nivel
- **GIVEN** una ventana de sumar 1 con 3 aciertos
- **WHEN** se toma la decisión
- **THEN** el siguiente ejercicio de sumar sigue siendo de nivel 1

#### Scenario: Un acierto recupera el prerrequisito
- **GIVEN** una ventana de sumar 1 con 1 acierto
- **WHEN** se toma la decisión
- **THEN** los cinco siguientes ejercicios del turno de sumar son de contar 1 y la decisión indica que hace falta una explicación visual

#### Scenario: Sin prerrequisito se mantiene el objetivo
- **GIVEN** una ventana de contar 1 con 0 aciertos
- **WHEN** se toma la decisión
- **THEN** se sigue practicando contar 1 y la decisión indica que hace falta una explicación visual

### Requirement: Vuelta tras recuperar el prerrequisito
La recuperación del prerrequisito SHALL tener su propia ventana de cinco respuestas a ejercicios del prerrequisito dados en el turno de la habilidad que la provocó, independiente de las respuestas que el prerrequisito ya tuviera abiertas. Al cerrarse esa ventana, el sistema SHALL volver al objetivo que la provocó si el prerrequisito obtuvo 2 o más aciertos; si obtuvo 0 o 1, SHALL aplicar la misma regla al prerrequisito. (RF06)

#### Scenario: La recuperación dura cinco ejercicios aunque el prerrequisito tuviera respuestas abiertas
- **GIVEN** contar 1 con tres respuestas abiertas y una ventana de sumar 1 con 1 acierto
- **WHEN** se presentan los ejercicios del turno de sumar
- **THEN** los cinco primeros son de contar 1 y la decisión de vuelta se toma con la quinta de ellos

#### Scenario: Recuperación superada
- **GIVEN** una recuperación de contar 1 provocada por sumar 1
- **WHEN** la ventana de contar 1 termina con 3 aciertos
- **THEN** el siguiente ejercicio del turno de sumar vuelve a ser de sumar 1

### Requirement: Selección del siguiente objetivo
Cada ejercicio SHALL elegirse alternando las habilidades contar, comparar y sumar, en ese orden, y usando para cada una el objetivo que indique su estado de adaptación. Una habilidad con su nivel máximo consolidado SHALL seguir practicándose en ese nivel. (RF06, RF19)

#### Scenario: Inicio sin historial
- **GIVEN** un alumno sin respuestas registradas
- **WHEN** se eligen los tres primeros ejercicios
- **THEN** son contar 1, comparar 1 y sumar 1

### Requirement: Decisiones explicables
Cada decisión SHALL guardarse con el objetivo, los identificadores de las respuestas de la ventana, el número de aciertos, la decisión tomada, el objetivo siguiente, si hace falta explicación visual, un motivo legible y la versión de la regla. (RF06)

#### Scenario: Dos secuencias distintas, dos decisiones explicadas
- **GIVEN** dos alumnos con cinco respuestas de contar 1, uno con 5 aciertos y otro con 1
- **WHEN** se toman sus decisiones
- **THEN** el primero consolida contar 1 y pasa a contar 2, el segundo sigue en contar 1 con explicación visual, y cada decisión incluye su motivo, sus cinco respuestas y la versión de la regla

### Requirement: Decisiones deterministas y recalculables
Las decisiones SHALL derivarse solo de los intentos guardados, en el orden en que se registraron, y de la versión de la regla. Recalcularlas desde los mismos intentos SHALL producir exactamente las mismas decisiones, y una recarga SHALL NOT cambiar el siguiente objetivo. (RF06, RF08)

#### Scenario: Recalcular da lo mismo
- **WHEN** se recalculan dos veces las decisiones a partir de los mismos intentos
- **THEN** ambas listas de decisiones son idénticas

#### Scenario: La recarga no cambia el siguiente objetivo
- **GIVEN** un alumno cuyo siguiente ejercicio de contar debería ser de nivel 2
- **WHEN** la página se recarga antes de presentarlo
- **THEN** el siguiente ejercicio de contar sigue siendo de nivel 2

### Requirement: Adaptación independiente de la interfaz
La adaptación SHALL funcionar sin navegador, sin React y sin base de datos, para poder probarla de forma aislada y ejecutarla más adelante en el servidor.

#### Scenario: Adaptar en Node
- **WHEN** se ejecutan las pruebas de adaptación en Node sin entorno de navegador
- **THEN** se calculan decisiones y progreso a partir de listas de intentos sin errores
