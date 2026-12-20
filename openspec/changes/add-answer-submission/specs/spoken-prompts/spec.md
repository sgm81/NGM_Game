## ADDED Requirements

### Requirement: Lo elegido se oye
Con el sonido activado y una voz en castellano disponible, al elegir una opción o una tecla el sistema SHALL leer en voz alta el número resultante (o el grupo elegido), y la primera vez que se elige algo en un ejercicio SHALL añadir «Toca ¡Listo!». Una lectura nueva SHALL sustituir a las anteriores, sin acumularse. Con el sonido desactivado SHALL NOT sonar nada. Los números SHALL poder leerse de 0 a 99. (RF07, RF20)

#### Scenario: Elegir una opción
- **GIVEN** un ejercicio con opciones y la voz activada
- **WHEN** el niño toca la opción 7 por primera vez
- **THEN** se oye «siete. Toca ¡Listo!»

#### Scenario: Cambiar de opción no acumula lecturas
- **WHEN** el niño toca tres opciones seguidas muy rápido
- **THEN** solo se oye la última, sin repetir «Toca ¡Listo!»

#### Scenario: Escribir un número
- **GIVEN** un ejercicio con teclado
- **WHEN** el niño toca 1 y luego 2
- **THEN** se oye «uno. Toca ¡Listo!» y después «doce»

#### Scenario: Sin sonido
- **GIVEN** el sonido desactivado
- **WHEN** el niño elige una opción
- **THEN** no suena nada
