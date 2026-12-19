# session-recovery Specification

## Purpose

Mantiene a salvo en el dispositivo una actividad en curso, para que una recarga, un cierre inesperado o una acción reintentada nunca pierdan trabajo, nunca cambien el ejercicio y nunca registren un intento dos veces.

## Requirements

### Requirement: El estado de la actividad se guarda en el dispositivo
El sistema SHALL guardar en el dispositivo una actividad en curso cada vez que cambia su estado: inicio, ejercicio presentado, respuesta enviada, pausa, reanudación y cierre. El estado guardado SHALL incluir el ejercicio actual, su fase y el tiempo activo acumulado. (RF08, RF22)

#### Scenario: Se guarda la pausa
- **WHEN** el niño pausa una actividad a los 240 segundos activos
- **THEN** el estado guardado en el dispositivo muestra la actividad en pausa, con 240 segundos transcurridos y el ejercicio actual

### Requirement: Una recarga recupera el ejercicio pendiente
Tras una recarga, el sistema SHALL recuperar una actividad en curso con el mismo ejercicio pendiente, la misma fase y el tiempo activo guardado, y SHALL reanudarla en pausa. (RF08, RF22)

#### Scenario: La recarga recupera la misma pregunta
- **GIVEN** el niño está en el ejercicio 5 y no lo ha enviado
- **WHEN** la página se recarga
- **THEN** se vuelve a mostrar el ejercicio 5 con el mismo contenido y las opciones de respuesta en las mismas posiciones

#### Scenario: Interrupción a los cuatro minutos, recarga, quedan seis minutos
- **GIVEN** una actividad interrumpida a los 240 segundos activos
- **WHEN** la página se recarga y el niño reanuda
- **THEN** el tiempo activo restante es de 360 segundos

#### Scenario: El tiempo perdido entre el último guardado y un cierre inesperado está acotado
- **GIVEN** una actividad cuya página se cierra de forma inesperada
- **WHEN** la página se vuelve a abrir
- **THEN** el tiempo activo recuperado es, como mucho, 5 segundos menor que el tiempo activo real antes del cierre

#### Scenario: Una actividad completada no se reabre
- **GIVEN** una actividad que se cerró a los 600 segundos
- **WHEN** la página se recarga
- **THEN** la actividad se muestra como completada y no se presenta ningún ejercicio nuevo

### Requirement: Cada intento se registra una vez
Cada envío SHALL llevar un identificador único asignado cuando el niño envía. Registrar de nuevo el mismo identificador SHALL NOT crear un segundo intento ni modificar el primero. (RF08, RF20)

#### Scenario: Una doble pulsación crea un intento
- **WHEN** el niño pulsa el control de envío dos veces seguidas muy rápido
- **THEN** se registra exactamente un intento para ese ejercicio

#### Scenario: Un guardado reintentado crea un intento
- **GIVEN** un envío cuyo guardado se reintenta tras un error de almacenamiento
- **WHEN** el reintento tiene éxito
- **THEN** existe exactamente un intento con ese identificador

#### Scenario: Recargar tras enviar no duplica
- **GIVEN** el niño envió el ejercicio 5 y la página se recargó antes de que apareciera el siguiente ejercicio
- **WHEN** se recupera la actividad
- **THEN** el ejercicio 5 tiene exactamente un intento y la actividad continúa con el siguiente ejercicio

### Requirement: Los intentos guardan el detalle necesario para sincronizar más adelante
Cada intento registrado SHALL guardar la actividad, el ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden de envío y el tiempo activo en el momento del envío, para que más adelante los intentos puedan enviarse a un servidor y eliminarse duplicados por identificador, y para que la adaptación pueda calcularse solo a partir de ellos. (RF08, RF06)

#### Scenario: Contenido de un intento
- **WHEN** se registra un intento
- **THEN** incluye su identificador único, el identificador de la actividad, el identificador del ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden dentro de la actividad y el tiempo activo en el momento del envío

### Requirement: Un fallo de almacenamiento no pierde la respuesta
Si un guardado falla, el sistema SHALL conservar en memoria la respuesta pendiente, reintentar el guardado e indicar que la respuesta aún no está guardada, sin bloquear la actividad. (RF08)

#### Scenario: El guardado falla y luego funciona
- **GIVEN** el almacenamiento del dispositivo rechaza un guardado
- **WHEN** el sistema reintenta y el reintento tiene éxito
- **THEN** el intento se registra una vez y desaparece el indicador de no guardado
