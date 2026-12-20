## MODIFIED Requirements

### Requirement: Los intentos guardan el detalle necesario para sincronizar más adelante
Cada intento registrado SHALL guardar la actividad, el ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden de envío, el tiempo activo en el momento del envío y el detalle de exposición del estímulo, para que más adelante los intentos puedan enviarse a un servidor y eliminarse duplicados por identificador, y para que la adaptación pueda calcularse solo a partir de ellos. (RF08, RF06, RF21)

#### Scenario: Contenido de un intento
- **WHEN** se registra un intento
- **THEN** incluye su identificador único, el identificador de la actividad, el identificador del ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden dentro de la actividad, el tiempo activo en el momento del envío y su exposición

#### Scenario: Intentos anteriores sin exposición
- **GIVEN** un intento guardado antes de este cambio
- **WHEN** se lee
- **THEN** se trata como de estímulo visible y con apoyo visual, sin repeticiones

## ADDED Requirements

### Requirement: El estímulo se recupera con el tiempo que quedaba
El estado guardado de una actividad SHALL incluir el estado del estímulo del ejercicio presentado, actualizado cada vez que cambia. Tras una recarga y al reanudar, el ejercicio SHALL conservar su variante y el estímulo SHALL seguir como estaba: a la vista con el tiempo que le quedaba, o tapado. Las sesiones guardadas sin estado de estímulo SHALL tratarse como un estímulo recién mostrado. (RF08, RF22)

#### Scenario: Recargar a medias conserva el tiempo que quedaba
- **GIVEN** un ejercicio breve de 4 segundos con el estímulo a la vista desde hace 1,5 segundos y la página se recarga
- **WHEN** el niño reanuda
- **THEN** es el mismo ejercicio con el mismo contenido y el estímulo se sigue viendo 2,5 segundos

#### Scenario: Recargar con el estímulo tapado
- **GIVEN** un ejercicio breve con el estímulo tapado y una repetición ya pedida
- **WHEN** la página se recarga y el niño reanuda
- **THEN** el estímulo sigue tapado, la repetición sigue contada y no se crea ningún intento

#### Scenario: Una sesión antigua se recupera
- **GIVEN** una sesión guardada sin estado de estímulo
- **WHEN** el niño la reanuda
- **THEN** el ejercicio se muestra con su estímulo a la vista
