# Spec Delta

## MODIFIED Requirements

### Requirement: Selección de la siguiente habilidad
La actividad SHALL alternar entre contar, comparar y sumar, en ese orden, y el nivel de cada ejercicio SHALL decidirlo el motor de adaptación según el estado de esa habilidad, incluido el turno de recuperación de un prerrequisito. Sin historial, todas las habilidades empiezan en el nivel 1. (RF19, RF06)

#### Scenario: Rotación de habilidades
- **GIVEN** un alumno sin respuestas registradas
- **WHEN** se presentan los seis primeros ejercicios de una actividad
- **THEN** sus habilidades son contar, comparar, sumar, contar, comparar y sumar, todas en nivel 1

#### Scenario: El nivel sigue a la adaptación
- **GIVEN** un alumno con contar 1 consolidado
- **WHEN** llega el turno de contar
- **THEN** el ejercicio es de contar en nivel 2
