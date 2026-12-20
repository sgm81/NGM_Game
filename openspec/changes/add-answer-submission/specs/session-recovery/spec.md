## MODIFIED Requirements

### Requirement: Cada intento se registra una vez
Cada envío SHALL llevar un identificador único asignado cuando el niño confirma («¡Listo!»). Registrar de nuevo el mismo identificador SHALL NOT crear un segundo intento ni modificar el primero. (RF08, RF20)

#### Scenario: Una doble pulsación crea un intento
- **WHEN** el niño pulsa «¡Listo!» dos veces seguidas muy rápido
- **THEN** se registra exactamente un intento para ese ejercicio

#### Scenario: Un guardado reintentado crea un intento
- **GIVEN** un envío cuyo guardado se reintenta tras un error de almacenamiento
- **WHEN** el reintento tiene éxito
- **THEN** existe exactamente un intento con ese identificador

#### Scenario: Recargar tras enviar no duplica
- **GIVEN** el niño envió el ejercicio 5 y la página se recargó antes de que apareciera el siguiente ejercicio
- **WHEN** se recupera la actividad
- **THEN** el ejercicio 5 tiene exactamente un intento y la actividad continúa con el siguiente ejercicio

## ADDED Requirements

### Requirement: La selección se guarda con la actividad
El estado guardado de una actividad SHALL incluir la selección actual del ejercicio presentado (la opción elegida o el número escrito), actualizada cada vez que cambia. Tras una recarga, una actividad recuperada con el ejercicio en fase de presentación SHALL restaurar esa selección. Una selección sin confirmar SHALL NOT crear nunca un intento, ni al recargar ni al reanudar. Las sesiones guardadas sin selección SHALL tratarse como sin selección. (RF08, RF20)

#### Scenario: Recargar a medias restaura la selección sin duplicar
- **GIVEN** un ejercicio con una opción elegida y sin confirmar
- **WHEN** la página se recarga y el niño reanuda
- **THEN** la misma opción sigue elegida y no existe ningún intento de ese ejercicio

#### Scenario: Recargar tras confirmar no repite el intento
- **GIVEN** una selección confirmada y la página recargada antes de la corrección
- **WHEN** el niño reanuda
- **THEN** el ejercicio tiene exactamente un intento

#### Scenario: Pausar y reanudar conserva la selección
- **GIVEN** un número escrito en el teclado y sin enviar
- **WHEN** el niño pausa y reanuda
- **THEN** el visor sigue mostrando el mismo número
