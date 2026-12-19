# Spec Delta

## MODIFIED Requirements

### Requirement: Los intentos guardan el detalle necesario para sincronizar más adelante
Cada intento registrado SHALL guardar la actividad, el ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden de envío y el tiempo activo en el momento del envío, para que más adelante los intentos puedan enviarse a un servidor y eliminarse duplicados por identificador, y para que la adaptación pueda calcularse solo a partir de ellos. (RF08, RF06)

#### Scenario: Contenido de un intento
- **WHEN** se registra un intento
- **THEN** incluye su identificador único, el identificador de la actividad, el identificador del ejercicio, la habilidad, el nivel, la plantilla, la respuesta, el resultado, si fue al primer intento y sin ayuda, el orden dentro de la actividad y el tiempo activo en el momento del envío
