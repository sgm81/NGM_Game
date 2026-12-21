# adaptive-difficulty Delta

## MODIFIED Requirements

### Requirement: Objetivos y prerrequisitos
Cada combinación de habilidad y nivel SHALL ser un objetivo: contar, comparar, sumar, formas, series, letras y sonidos, cada una en los niveles 1 y 2 (catorce objetivos). Los prerrequisitos SHALL ser: contar 2 ← contar 1; comparar 1 ← contar 1; comparar 2 ← comparar 1; sumar 1 ← contar 1; sumar 2 ← sumar 1; formas 2 ← formas 1; series 2 ← series 1; letras 2 ← letras 1; sonidos 2 ← sonidos 1. Contar 1, formas 1, series 1, letras 1 y sonidos 1 no tienen prerrequisito. (RF06)

#### Scenario: Prerrequisito de sumar en nivel 1
- **WHEN** se consulta el prerrequisito del objetivo sumar 1
- **THEN** el resultado es contar 1

#### Scenario: La lectura es independiente de contar
- **WHEN** se consulta el prerrequisito de letras 1, letras 2, sonidos 1 y sonidos 2
- **THEN** letras 1 y sonidos 1 no tienen prerrequisito, el de letras 2 es letras 1 y el de sonidos 2 es sonidos 1

### Requirement: Selección del siguiente objetivo
Cada ejercicio SHALL elegirse alternando las habilidades contar, comparar, sumar, formas, series, letras y sonidos, en ese orden, y usando para cada una el objetivo que indique su estado de adaptación. Una habilidad con su nivel máximo consolidado SHALL seguir practicándose en ese nivel. (RF06, RF19)

#### Scenario: Inicio sin historial
- **GIVEN** un alumno sin respuestas registradas
- **WHEN** se eligen los siete primeros ejercicios
- **THEN** son contar 1, comparar 1, sumar 1, formas 1, series 1, letras 1 y sonidos 1
