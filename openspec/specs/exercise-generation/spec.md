# exercise-generation Specification

## Purpose

Define cómo se crean los ejercicios de Nubo: generados automáticamente a partir de plantillas y niveles, correctos por construcción, validados antes de mostrarse, reproducibles desde su semilla y sin repeticiones cercanas.

## Requirements

### Requirement: Plantillas y niveles de la primera versión
El sistema SHALL generar tres tipos de ejercicio, cada uno con dos niveles: contar objetos (nivel 1 de 1 a 5, nivel 2 de 1 a 10), comparar dos grupos (nivel 1 con cantidades de 1 a 5 y diferencia de al menos 2, nivel 2 con cantidades de 1 a 10 y diferencia de al menos 1) y sumar dos grupos (nivel 1 con total hasta 5, nivel 2 con total hasta 10, cada sumando al menos 1). (RF19)

#### Scenario: Rango de conteo por nivel
- **WHEN** se generan 100 ejercicios de contar de nivel 1 y 100 de nivel 2
- **THEN** todas las cantidades de nivel 1 están entre 1 y 5 y todas las de nivel 2 entre 1 y 10

#### Scenario: Comparación sin empates
- **WHEN** se generan 100 ejercicios de comparar de cada nivel
- **THEN** los dos grupos nunca tienen la misma cantidad y la diferencia cumple el mínimo de su nivel

#### Scenario: Suma dentro del rango
- **WHEN** se generan 100 ejercicios de sumar de cada nivel
- **THEN** cada sumando es al menos 1 y el total no supera 5 en el nivel 1 ni 10 en el nivel 2

### Requirement: Solución calculada antes de mostrar
Cada ejercicio SHALL calcular su solución a partir de sus parámetros antes de mostrarse, y la escena, el enunciado, las opciones y la corrección SHALL usar esos mismos parámetros. (RF19)

#### Scenario: Ocho objetos, el enunciado y la solución coinciden
- **GIVEN** un ejercicio de contar generado con 8 objetos
- **WHEN** se inspeccionan su enunciado, su escena y su solución
- **THEN** la escena contiene 8 objetos y la opción correcta es la del número 8

### Requirement: Variantes válidas
Antes de mostrar un ejercicio, el sistema SHALL comprobar que tiene exactamente una opción correcta, que todas las opciones son distintas y están dentro del rango del nivel, y que ningún objeto se solapa con otro ni queda fuera de la escena. Una variante inválida SHALL regenerarse y SHALL NOT mostrarse. (RF19)

#### Scenario: Cien variantes válidas por plantilla y nivel
- **WHEN** se generan 100 variantes de cada plantilla y nivel
- **THEN** todas tienen una única opción correcta, opciones distintas dentro de rango y objetos sin solapamiento dentro de la escena

#### Scenario: Una variante inválida no llega al niño
- **GIVEN** una semilla que produce una disposición con objetos solapados
- **WHEN** se pide el ejercicio
- **THEN** se devuelve una variante regenerada que supera la validación

### Requirement: Ejercicios reproducibles
Cada ejercicio SHALL guardar su semilla, la versión de su plantilla, sus parámetros, la disposición de las opciones y su solución. Generar de nuevo con la misma semilla y la misma versión SHALL producir exactamente el mismo ejercicio. (RF19)

#### Scenario: Misma semilla, mismo ejercicio
- **WHEN** se genera dos veces un ejercicio con la misma plantilla, nivel, versión y semilla
- **THEN** ambos ejercicios son idénticos, incluidas las posiciones de los objetos y el orden de las opciones

### Requirement: Sin repeticiones cercanas
El sistema SHALL evitar repetir la misma combinación de plantilla, valores y enunciado en los últimos cinco ejercicios de la actividad cuando existan alternativas. Cambiar solo el tema o el color SHALL NOT contar como una variante nueva. (RF19)

#### Scenario: Cinco ejercicios seguidos distintos
- **WHEN** se generan los ejercicios de una actividad
- **THEN** ninguna combinación de plantilla, nivel y valores se repite dentro de una ventana de cinco ejercicios consecutivos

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

### Requirement: Generación independiente de la interfaz
La generación SHALL funcionar sin navegador, sin React y sin base de datos, para poder probarla de forma aislada y reutilizarla en el servidor.

#### Scenario: Generar en Node
- **WHEN** se ejecutan las pruebas de generación en Node sin entorno de navegador
- **THEN** se generan y validan ejercicios de todas las plantillas sin errores
