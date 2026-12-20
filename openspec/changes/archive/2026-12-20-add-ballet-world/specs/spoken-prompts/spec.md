# Spec Delta

## MODIFIED Requirements

### Requirement: La corrección se oye entera
Tras cada respuesta, el sistema SHALL reproducir un efecto sonoro de acierto o de error y leer el mensaje de corrección mostrado. La lectura de la corrección SHALL NOT cortarse por la llegada del siguiente ejercicio: el siguiente enunciado SHALL empezar cuando termine. El efecto de error SHALL ser suave y nunca sonar a castigo. (RF05, RF07)

#### Scenario: Error con la solución en voz alta
- **GIVEN** un ejercicio de sumar cuya solución es 10
- **WHEN** el niño elige 8
- **THEN** suena el efecto de error y se oye «¡Casi! Era el diez. ¡Vamos con otro!», y el siguiente enunciado se oye después, completo

#### Scenario: Acierto
- **WHEN** el niño acierta
- **THEN** suena el efecto de acierto y se oye «¡Magia!»
