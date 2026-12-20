## MODIFIED Requirements

### Requirement: Registro de lo mostrado
Cada ejercicio SHALL guardar cómo se mostró su estímulo: el modo (`visible`, `brief` u `hidden`) y la duración de cada exhibición. Cada intento SHALL guardar qué se mostró, durante cuánto tiempo, qué seguía tapado al contestar, las repeticiones y si el estímulo estaba a la vista al contestar, para distinguir ejercicios con y sin apoyo visual. (RF21)

#### Scenario: La exposición queda guardada
- **WHEN** se presenta un ejercicio
- **THEN** el ejercicio guardado indica su modo de exposición y, si es breve, su duración

#### Scenario: Un intento guarda lo mostrado y lo oculto
- **GIVEN** un ejercicio breve de 4 segundos cuyos objetos se taparon
- **WHEN** el niño contesta con el estímulo tapado
- **THEN** el intento guarda el modo breve, 4 segundos mostrados, los objetos como mostrados y como ocultos, cero repeticiones y sin apoyo visual

## ADDED Requirements

### Requirement: El estímulo breve se tapa
Un ejercicio de exposición breve SHALL mostrar su estímulo en cuanto se presenta y taparlo cuando se cumple su duración, sin cambiar el tamaño ni la posición de la escena, las opciones o el botón «¡Listo!». El estímulo tapado SHALL indicarse con un dibujo y con un texto accesible, no solo con color, y SHALL mostrarse otra vez en la corrección. (RF21)

#### Scenario: Se ve y luego se tapa
- **GIVEN** un ejercicio de contar con 4 objetos y exposición breve de 4 segundos
- **WHEN** pasan 4 segundos activos
- **THEN** los objetos dejan de verse, aparece una nube con interrogación y las opciones siguen disponibles

#### Scenario: La corrección enseña el estímulo
- **GIVEN** un ejercicio breve con el estímulo tapado
- **WHEN** el niño confirma su respuesta
- **THEN** durante la corrección se ven los objetos del ejercicio

#### Scenario: Cabe en pantalla
- **WHEN** se muestra con el estímulo a la vista y tapado, con opciones y con teclado, en 1280×800 y 820×1180 px CSS
- **THEN** no hay desplazamiento y la bailarina no tapa ningún control

### Requirement: Botón «Volver a ver»
Con el estímulo tapado y la pregunta pendiente, la pantalla SHALL ofrecer un botón «Volver a ver» con icono y texto (zona táctil de al menos 44×44 px), que muestra el estímulo otra vez durante la duración del ejercicio. El botón SHALL NOT aparecer con el estímulo a la vista, en ejercicios visibles ni durante la corrección. Cada pulsación efectiva SHALL registrarse como una ayuda. (RF21, RF22)

#### Scenario: Volver a ver como ayuda
- **GIVEN** un ejercicio breve con el estímulo tapado
- **WHEN** el niño pulsa «Volver a ver» y contesta
- **THEN** los objetos se ven otros 4 segundos, el intento guarda una repetición y no cuenta como al primer intento y sin ayuda

#### Scenario: El botón solo existe cuando hace falta
- **WHEN** el estímulo está a la vista, el ejercicio es visible o se muestra la corrección
- **THEN** no hay botón «Volver a ver»
