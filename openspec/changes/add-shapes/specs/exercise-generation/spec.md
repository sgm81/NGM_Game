# exercise-generation Delta

## MODIFIED Requirements

### Requirement: Plantillas y niveles de la primera versión
El sistema SHALL generar cuatro tipos de ejercicio, cada uno con dos niveles: contar objetos (nivel 1 de 1 a 5, nivel 2 de 1 a 10), comparar dos grupos (nivel 1 con cantidades de 1 a 5 y diferencia de al menos 2, nivel 2 con cantidades de 1 a 10 y diferencia de al menos 1), sumar dos grupos (nivel 1 con total hasta 5, nivel 2 con total hasta 10, cada sumando al menos 1) y formas planas (nivel 1 reconocer por el nombre, nivel 2 modelo y forma distinta). (RF19)

#### Scenario: Rango de conteo por nivel
- **WHEN** se generan 100 ejercicios de contar de nivel 1 y 100 de nivel 2
- **THEN** todas las cantidades de nivel 1 están entre 1 y 5 y todas las de nivel 2 entre 1 y 10

#### Scenario: Comparación sin empates
- **WHEN** se generan 100 ejercicios de comparar de cada nivel
- **THEN** los dos grupos nunca tienen la misma cantidad y la diferencia cumple el mínimo de su nivel

#### Scenario: Suma dentro del rango
- **WHEN** se generan 100 ejercicios de sumar de cada nivel
- **THEN** cada sumando es al menos 1 y el total no supera 5 en el nivel 1 ni 10 en el nivel 2

### Requirement: Selección de la siguiente habilidad
La actividad SHALL alternar entre contar, comparar, sumar y formas, en ese orden, y el nivel de cada ejercicio SHALL decidirlo el motor de adaptación según el estado de esa habilidad, incluido el turno de recuperación de un prerrequisito. Sin historial, todas las habilidades empiezan en el nivel 1. El diagnóstico inicial SHALL alternar solo contar, comparar y sumar. (RF19, RF06)

#### Scenario: Rotación de habilidades
- **GIVEN** un alumno sin respuestas registradas
- **WHEN** se presentan los ocho primeros ejercicios de una actividad
- **THEN** sus habilidades son contar, comparar, sumar, formas, contar, comparar, sumar y formas, todas en nivel 1

#### Scenario: El nivel sigue a la adaptación
- **GIVEN** un alumno con contar 1 consolidado
- **WHEN** llega el turno de contar
- **THEN** el ejercicio es de contar en nivel 2
