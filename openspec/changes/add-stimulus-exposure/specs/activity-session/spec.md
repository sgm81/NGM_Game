## MODIFIED Requirements

### Requirement: La pausa conserva el ejercicio
Pausar SHALL mantener sin cambios el ejercicio actual, su fase y el estado de su estímulo (a la vista o tapado, el tiempo de exposición que queda y las repeticiones), de modo que al reanudar se muestre el mismo ejercicio en el mismo estado. (RF22)

#### Scenario: Al reanudar se muestra el mismo ejercicio
- **GIVEN** el niño está viendo el ejercicio 4 y no lo ha enviado
- **WHEN** el niño pausa y reanuda
- **THEN** se vuelve a mostrar el ejercicio 4, sin enviar, y no se pide ningún ejercicio nuevo

#### Scenario: Pausar con un estímulo a medias
- **GIVEN** un ejercicio breve de 4 segundos con el estímulo a la vista desde hace 1,5 segundos
- **WHEN** el niño pausa, espera 5 minutos y reanuda
- **THEN** el estímulo se sigue viendo 2,5 segundos más y después se tapa

## ADDED Requirements

### Requirement: La exposición usa el reloj activo
El tiempo de exposición de un estímulo SHALL medirse con el tiempo activo de la actividad y SHALL NOT tener otro reloj. La exposición SHALL pararse en la pausa, con la página oculta y durante cargas bloqueantes, y SHALL reanudarse desde lo que quedaba. (RF05, RF22)

#### Scenario: Página oculta no gasta exposición
- **GIVEN** un estímulo breve de 4 segundos visto durante 1 segundo
- **WHEN** la página queda oculta 2 minutos y vuelve a ser visible
- **THEN** el estímulo sigue a la vista 3 segundos más

#### Scenario: Volver a ver dura lo mismo
- **GIVEN** un estímulo breve de 4 segundos tapado
- **WHEN** el niño pulsa «Volver a ver»
- **THEN** el estímulo se ve 4 segundos de tiempo activo y se tapa de nuevo

#### Scenario: La exposición no cuenta tras el límite
- **GIVEN** un estímulo a la vista cuando la actividad llega a 600 segundos activos
- **WHEN** la actividad se cierra
- **THEN** el ejercicio queda sin contestar y no se crea ningún intento
