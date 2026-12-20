## ADDED Requirements

### Requirement: Forma de respuesta del ejercicio
Cada ejercicio SHALL guardar su forma de respuesta: con opciones o con teclado numérico. Los ejercicios de comparar y todos los de nivel 1 SHALL contestarse con opciones. Los de contar y sumar de nivel 2 SHALL alternar entre opciones y teclado según la semilla y la versión de la plantilla, sin cambiar los parámetros, la escena ni la solución. (RF07, RF19, RF20)

#### Scenario: El nivel 1 y comparar siempre con opciones
- **WHEN** se generan 200 ejercicios de nivel 1 y 200 de comparar de nivel 2
- **THEN** todos se contestan con opciones

#### Scenario: El nivel 2 alterna
- **WHEN** se generan 200 ejercicios de contar de nivel 2 y 200 de sumar de nivel 2
- **THEN** en cada plantilla entre el 30 % y el 70 % se contestan con teclado y el resto con opciones

#### Scenario: Misma semilla, misma forma de respuesta
- **WHEN** se genera dos veces un ejercicio con la misma plantilla, nivel, versión y semilla
- **THEN** su forma de respuesta y todo lo demás son idénticos

#### Scenario: La forma de respuesta no cambia la escena
- **GIVEN** dos ejercicios con la misma semilla, uno con opciones y otro con teclado forzado
- **WHEN** se comparan sus parámetros, su escena y su solución
- **THEN** son iguales
