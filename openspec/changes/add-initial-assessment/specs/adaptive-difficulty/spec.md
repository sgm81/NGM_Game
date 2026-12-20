# Spec Delta

## MODIFIED Requirements

### Requirement: Selección del siguiente objetivo
Cada ejercicio SHALL elegirse alternando las habilidades contar, comparar y sumar, en ese orden, y usando para cada una el objetivo que indique su estado de adaptación. El objetivo inicial de cada habilidad SHALL ser el nivel 1, salvo que el alumno haya completado el diagnóstico inicial, en cuyo caso SHALL ser el objetivo en el que quedó colocada. Una habilidad con su nivel máximo consolidado SHALL seguir practicándose en ese nivel. (RF06, RF19, RF04)

#### Scenario: Inicio sin historial
- **GIVEN** un alumno sin respuestas registradas ni diagnóstico
- **WHEN** se eligen los tres primeros ejercicios
- **THEN** son contar 1, comparar 1 y sumar 1

#### Scenario: Inicio tras el diagnóstico
- **GIVEN** un alumno colocado por el diagnóstico en contar 2, comparar 1 y sumar 2
- **WHEN** se eligen los tres primeros ejercicios de práctica
- **THEN** son contar 2, comparar 1 y sumar 2

### Requirement: Decisiones deterministas y recalculables
Las decisiones SHALL derivarse solo de los intentos guardados, en el orden en que se registraron, de las respuestas del diagnóstico inicial completado, si existe, y de la versión de la regla. Recalcularlas desde los mismos datos SHALL producir exactamente las mismas decisiones, y una recarga SHALL NOT cambiar el siguiente objetivo. (RF06, RF08, RF04)

#### Scenario: Recalcular da lo mismo
- **WHEN** se recalculan dos veces las decisiones a partir de los mismos intentos
- **THEN** ambas listas de decisiones son idénticas

#### Scenario: Recalcular con diagnóstico da lo mismo
- **WHEN** se recalculan dos veces las decisiones a partir de los mismos intentos y de las mismas respuestas del diagnóstico
- **THEN** ambas listas, incluidas las decisiones de colocación, son idénticas

#### Scenario: La recarga no cambia el siguiente objetivo
- **GIVEN** un alumno cuyo siguiente ejercicio de contar debería ser de nivel 2
- **WHEN** la página se recarga antes de presentarlo
- **THEN** el siguiente ejercicio de contar sigue siendo de nivel 2
