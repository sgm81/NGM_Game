## ADDED Requirements

### Requirement: El enunciado de «mira y cuenta» se oye
Un ejercicio de exposición breve SHALL leerse al presentarse con las mismas reglas que los demás, con un enunciado de memoria («Mira las perlas. ¿Cuántas había?») construido con fragmentos del catálogo, concordando el género del objeto. «Volver a ver» SHALL NOT leer nada. (RF07, RF21)

#### Scenario: Lo que se oye coincide con lo escrito
- **GIVEN** ejercicios breves de todos los temas y objetos
- **WHEN** se construye la frase que se va a leer
- **THEN** su texto es igual al enunciado escrito y todos sus fragmentos existen en el catálogo

#### Scenario: Una pregunta de memoria con perlas
- **GIVEN** el sonido activado y un ejercicio breve con perlas
- **WHEN** se presenta
- **THEN** se oye «Mira las perlas. ¿Cuántas había?»
