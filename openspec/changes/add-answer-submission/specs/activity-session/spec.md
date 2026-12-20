## ADDED Requirements

### Requirement: Elegir no es enviar
Una actividad SHALL distinguir la selección de la respuesta enviada. Elegir y cambiar la selección SHALL NOT crear un intento ni cambiar la fase del ejercicio ni parar el reloj. Solo confirmar una selección SHALL crear exactamente un intento, enviarlo a corrección y registrarlo con la respuesta elegida en ese momento. Confirmar sin selección SHALL ignorarse. (RF20, RF05)

#### Scenario: Cambiar la selección antes de confirmar
- **GIVEN** un ejercicio presentado
- **WHEN** se elige A, se elige B y se confirma
- **THEN** existe un único intento con la respuesta B

#### Scenario: Una doble confirmación crea un único intento
- **GIVEN** un ejercicio con una selección
- **WHEN** se confirma dos veces seguidas
- **THEN** existe exactamente un intento para ese ejercicio y la actividad continúa con una sola corrección

#### Scenario: Una selección sin confirmar al llegar al límite no cuenta
- **GIVEN** un ejercicio con una opción elegida pero no confirmada
- **WHEN** la actividad llega a 600 segundos activos
- **THEN** el ejercicio queda sin contestar, no se crea ningún intento para él y fuera del porcentaje de aciertos

#### Scenario: Elegir tras el cierre se ignora
- **GIVEN** una actividad cerrada
- **WHEN** llega una selección o una confirmación
- **THEN** se ignora y no se registra ningún intento
