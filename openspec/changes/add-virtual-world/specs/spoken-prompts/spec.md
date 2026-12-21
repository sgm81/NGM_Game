## MODIFIED Requirements

### Requirement: Interruptor de sonido
El sistema SHALL ofrecer un interruptor de sonido en la pantalla de bienvenida, en la de pausa y en el mundo virtual, con su estado visible (no solo por color). Con el sonido desactivado SHALL NOT sonar nada y el botón del altavoz SHALL NOT mostrarse. La elección SHALL recordarse entre visitas en el mismo dispositivo y SHALL ser la misma en todas las pantallas. (RF07, RF17)

#### Scenario: Desactivar el sonido
- **GIVEN** el sonido activado
- **WHEN** el adulto lo desactiva en la pantalla de pausa y se reanuda la actividad
- **THEN** no suena nada y no se muestra el altavoz

#### Scenario: La elección se recuerda
- **GIVEN** el sonido desactivado
- **WHEN** se recarga la página
- **THEN** el sonido sigue desactivado

#### Scenario: Desactivar el sonido en el mundo virtual
- **GIVEN** el mundo virtual abierto con el sonido activado
- **WHEN** se desactiva el sonido y se toca un objeto
- **THEN** no suena nada, el objeto se anima igual y, al volver a la bienvenida, el sonido sigue desactivado
