# adaptive-difficulty Delta

## MODIFIED Requirements

### Requirement: Objetivos y prerrequisitos
Cada combinación de habilidad y nivel SHALL ser un objetivo: contar, comparar, sumar, formas, series y restar, cada una en los niveles 1 y 2 (doce objetivos). Prerrequisitos: contar 2 ← contar 1; comparar 1 ← contar 1; comparar 2 ← comparar 1; sumar 1 ← contar 1; sumar 2 ← sumar 1; formas 2 ← formas 1; series 2 ← series 1; restar 1 ← contar 1; restar 2 ← restar 1. Contar 1, formas 1 y series 1 no tienen prerrequisito. (RF06)

#### Scenario: Prerrequisito de sumar en nivel 1
- **WHEN** se consulta el prerrequisito del objetivo sumar 1
- **THEN** el resultado es contar 1

#### Scenario: Restar se apoya en contar, no en sumar
- **WHEN** se consulta el prerrequisito de restar 1 y de restar 2
- **THEN** el de restar 1 es contar 1 y el de restar 2 es restar 1

### Requirement: Selección del siguiente objetivo
Cada ejercicio SHALL elegirse alternando las habilidades contar, comparar, sumar, formas, series y restar, en ese orden, y usando para cada una el objetivo que indique su estado de adaptación. Una habilidad con su nivel máximo consolidado SHALL seguir practicándose en ese nivel. (RF06, RF19)

#### Scenario: Inicio sin historial
- **GIVEN** un alumno sin respuestas registradas
- **WHEN** se eligen los seis primeros ejercicios
- **THEN** son contar 1, comparar 1, sumar 1, formas 1, series 1 y restar 1
