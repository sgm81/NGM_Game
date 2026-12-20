## ADDED Requirements

### Requirement: Volver a ver es una ayuda
Una respuesta dada tras al menos un «Volver a ver» SHALL registrarse como no hecha al primer intento y sin ayuda. SHALL seguir siendo una respuesta contestada y, si es correcta, un acierto, pero SHALL NOT contar como acierto sin ayuda para el progreso, las rondas de adaptación ni el calendario, ni dar la estrella de «a la primera y sin ayuda». SHALL dar la estrella de ejercicio respondido. (RF22, RF06, RF15)

#### Scenario: Acierto con ayuda
- **GIVEN** una respuesta correcta tras una repetición del estímulo
- **WHEN** se calcula el progreso
- **THEN** cuenta como respuesta pero no suma a los aciertos al primer intento ni a la ronda de cinco

#### Scenario: Estrellas con ayuda
- **GIVEN** una respuesta correcta con una repetición y otra correcta sin repetición
- **WHEN** se calculan las estrellas
- **THEN** la primera da 1 estrella y la segunda da 2
