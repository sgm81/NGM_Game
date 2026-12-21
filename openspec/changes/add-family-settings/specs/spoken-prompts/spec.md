## MODIFIED Requirements

### Requirement: Interruptor de sonido
El sistema SHALL ofrecer un interruptor de sonido en la pantalla de bienvenida, en la de pausa y en el mundo virtual, con su estado visible (no solo por color). Con el sonido desactivado SHALL NOT sonar nada y el botón del altavoz SHALL NOT mostrarse. La elección del niño SHALL recordarse entre visitas en el mismo dispositivo; mientras no haya elección, el valor inicial SHALL ser el «Sonido al empezar» de los ajustes de la familia (activado por defecto). (RF07, RF11, RF17)

#### Scenario: Desactivar el sonido
- **GIVEN** el sonido activado
- **WHEN** el adulto lo desactiva en la pantalla de pausa y se reanuda la actividad
- **THEN** no suena nada y no se muestra el altavoz

#### Scenario: La elección se recuerda
- **GIVEN** el sonido desactivado
- **WHEN** se recarga la página
- **THEN** el sonido sigue desactivado

#### Scenario: Valor inicial desde los ajustes
- **GIVEN** un dispositivo sin elección de sonido guardada y «Sonido al empezar» desactivado en los ajustes
- **WHEN** se abre la pantalla de bienvenida
- **THEN** el sonido aparece desactivado y el niño puede activarlo

### Requirement: El enunciado se lee al presentarse el ejercicio
Con el sonido activado, la lectura automática activada (valor por defecto) y una voz en castellano disponible, el sistema SHALL leer en voz alta el enunciado de cada ejercicio en cuanto se presenta, también al reanudar. Lo leído SHALL decir lo mismo que el enunciado escrito. Con la lectura automática desactivada en los ajustes, SHALL NOT leerlo solo, y el altavoz SHALL seguir leyéndolo al pulsarlo. (RF07, RF11)

#### Scenario: Una actividad de conteo sin leer
- **GIVEN** el sonido activado y una voz en castellano disponible
- **WHEN** el niño pulsa «Empezar» y se presenta un ejercicio de contar con 7 setas mágicas
- **THEN** se oye «¿Cuántas setas mágicas hay?» sin que el niño tenga que pulsar nada más

#### Scenario: Lo que se oye coincide con lo escrito
- **GIVEN** cualquier ejercicio de cualquier plantilla, nivel y tema
- **WHEN** se construye la frase que se va a leer
- **THEN** su texto, uniendo los fragmentos, es igual al enunciado escrito del ejercicio

#### Scenario: Reanudar vuelve a leer el enunciado
- **GIVEN** una actividad recuperada tras recargar, en pausa
- **WHEN** el niño pulsa «Continuar»
- **THEN** se lee el enunciado del ejercicio pendiente

#### Scenario: Lectura automática desactivada
- **GIVEN** la lectura automática desactivada y una voz disponible
- **WHEN** se presenta un ejercicio
- **THEN** no se oye nada hasta que el niño pulsa el altavoz, que lee el enunciado completo
