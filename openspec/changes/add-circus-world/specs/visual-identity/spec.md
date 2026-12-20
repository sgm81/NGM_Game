## MODIFIED Requirements

### Requirement: Fondos de fantasía por pantalla
Cada pantalla infantil SHALL mostrar un fondo ilustrado original con aspecto de carpa de circo: lona a rayas, guirnaldas de banderines y luces cálidas de feria, y en la franja inferior reservada una pista de circo redonda. Los fondos SHALL NOT reducir el contraste del texto ni de los controles por debajo de los mínimos, SHALL NOT incluir personajes, siluetas ni elementos reconocibles de películas o marcas ajenas, y el contenido SHALL NOT entrar en la franja reservada.

#### Scenario: El contenido se lee sobre el fondo
- **WHEN** se muestra cualquier pantalla infantil
- **THEN** el texto y los controles descansan sobre una superficie cuyo contraste cumple los mínimos, aunque el fondo ilustrado esté detrás

#### Scenario: El fondo es una carpa de circo
- **WHEN** se muestra cualquier pantalla infantil en 1280×800 y en 820×1180 px CSS
- **THEN** el fondo muestra la lona a rayas, los banderines, las luces y la pista de la franja inferior, y no muestra islas flotantes

#### Scenario: Los colores del circo cumplen el contraste
- **WHEN** se ejecutan las pruebas del sistema de diseño
- **THEN** los pares declarados de los colores de la lona frente al anillo de foco cumplen 3:1

### Requirement: Mascota original con estados
La pantalla infantil SHALL mostrar la mascota original de Nubo, una nubecita mágica convertida en nube bailarina (con un tutú pequeño y un lazo), con un estado distinto para saludo, espera, celebración, ánimo y descanso. La mascota SHALL ser decorativa para los lectores de pantalla y SHALL NOT tapar las opciones ni los controles.

#### Scenario: La mascota saluda al empezar
- **WHEN** el niño está en la pantalla de inicio
- **THEN** la mascota se muestra en su estado de saludo

#### Scenario: La mascota reacciona a la respuesta
- **WHEN** el niño acierta un ejercicio
- **THEN** la mascota pasa a su estado de celebración durante la corrección
- **AND** si el niño falla, la mascota pasa a su estado de ánimo

#### Scenario: La mascota descansa en pausa
- **WHEN** la actividad está en pausa o la página oculta
- **THEN** la mascota se muestra en su estado de descanso

#### Scenario: Nubo es una nube bailarina
- **WHEN** se muestra la mascota en cualquiera de sus cinco estados
- **THEN** conserva su cuerpo de nube y muestra un tutú y un lazo, con un gesto de ballet propio de cada estado

#### Scenario: La mascota no tapa nada
- **WHEN** se muestra un ejercicio en 1280×800 y en 820×1180 px CSS
- **THEN** la caja de la mascota no se solapa con ninguna opción, con el botón de pausa ni con la barra de tiempo

### Requirement: Bailarina acompañante
La pantalla infantil SHALL mostrar una bailarina original bailando en la pista de circo de la franja decorativa inferior, que reacciona a la actividad (saludo, reposo, pirueta, ánimo, descanso y celebración). SHALL ser decorativa para los lectores de pantalla, SHALL NOT salir de la franja ni tapar contenido, y SHALL NOT parecerse a personajes de ninguna marca. Con movimiento reducido SHALL mostrar posturas quietas.

#### Scenario: Pirueta al acertar
- **WHEN** el niño acierta un ejercicio
- **THEN** la bailarina pasa a su estado de pirueta durante la corrección y vuelve al reposo con el ejercicio siguiente

#### Scenario: Reverencia de ánimo al fallar
- **WHEN** el niño falla un ejercicio
- **THEN** la bailarina pasa a su estado de ánimo durante la corrección

#### Scenario: Descansa en pausa
- **WHEN** la actividad está en pausa o la página oculta
- **THEN** la bailarina se muestra sentada, sin animación

#### Scenario: La bailarina no tapa nada
- **WHEN** se muestra cualquier pantalla, en cualquier estado, en 1280×800 y en 820×1180 px CSS
- **THEN** la caja de la bailarina está dentro de la franja decorativa y no se solapa con la cabecera, la mascota, el enunciado, la escena, las opciones, la corrección ni los botones

#### Scenario: Baila sobre la pista
- **WHEN** se muestra cualquier pantalla infantil
- **THEN** los pies de la bailarina quedan sobre la arena de la pista de circo y no sobre una isla

#### Scenario: Movimiento reducido
- **GIVEN** el sistema pide reducir el movimiento
- **WHEN** el niño acierta
- **THEN** la bailarina muestra la postura de pirueta sin animarse
