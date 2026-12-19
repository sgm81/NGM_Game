# learning-progress Specification

## Purpose

Mantiene el estado de aprendizaje del alumno por objetivo y su progreso global como objetivos consolidados sobre objetivos definidos, para que la familia vea qué domina, qué practica y qué le cuesta.

## Requirements

### Requirement: Estado de cada objetivo
Cada objetivo SHALL tener uno de estos estados: sin evaluar (ninguna ventana cerrada), en práctica (última ventana con 2 o 3 aciertos), rendimiento bajo (última ventana con 0 o 1) o consolidado (alguna ventana con 4 o 5). Un objetivo consolidado SHALL seguir consolidado en esta versión de la regla. (RF10)

#### Scenario: Sin evaluar no es rendimiento bajo
- **GIVEN** un alumno sin respuestas de comparar 2 y con una ventana de comparar 1 con 1 acierto
- **WHEN** se consulta su progreso
- **THEN** comparar 2 aparece como sin evaluar y comparar 1 como rendimiento bajo

#### Scenario: Consolidado se mantiene
- **GIVEN** contar 1 consolidado
- **WHEN** una ventana posterior de contar 1 termina con 2 aciertos
- **THEN** contar 1 sigue apareciendo como consolidado

### Requirement: Progreso con denominador visible
El progreso global SHALL calcularse como el número de objetivos consolidados sobre el número de objetivos definidos y SHALL expresarse con ambos números y su porcentaje, independientemente del porcentaje de aciertos de la última actividad. (RF10)

#### Scenario: Dos de seis
- **GIVEN** contar 1 y sumar 1 consolidados
- **WHEN** se consulta el progreso global
- **THEN** se informa «2 de 6 objetivos» y 33 %

### Requirement: Detalle por objetivo
Para cada objetivo el progreso SHALL incluir el número de respuestas, los aciertos al primer intento sin ayuda, la fecha de la última práctica y la última decisión tomada con su motivo. (RF10)

#### Scenario: Detalle tras practicar
- **WHEN** un alumno termina una ventana de contar 1
- **THEN** el detalle de contar 1 incluye sus respuestas, sus aciertos, la fecha de la última práctica y la decisión con su motivo

### Requirement: El progreso se actualiza con cada actividad
El progreso guardado SHALL reflejar todas las respuestas registradas, incluidas las de la actividad en curso, y al terminar una actividad SHALL coincidir con el resultado de recalcularlo desde todos los intentos. (RF10, RF08)

#### Scenario: Terminar una actividad actualiza las competencias trabajadas
- **GIVEN** una actividad con respuestas de contar 1 y sumar 1
- **WHEN** la actividad termina
- **THEN** el progreso guardado de contar 1 y sumar 1 incluye esas respuestas y coincide con el recalculado desde los intentos

### Requirement: Cambio de versión de la regla
El progreso guardado SHALL indicar la versión de la regla con la que se calculó. Si la versión actual es distinta, el sistema SHALL recalcular el progreso desde los intentos antes de usarlo.

#### Scenario: Nueva versión de la regla
- **GIVEN** un progreso guardado con la versión 1 de la regla
- **WHEN** la aplicación arranca con la versión 2
- **THEN** el progreso se recalcula desde los intentos y se guarda con la versión 2
