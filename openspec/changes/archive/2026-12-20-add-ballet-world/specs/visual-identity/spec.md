# Spec Delta

## ADDED Requirements

### Requirement: Bailarina acompañante
La pantalla infantil SHALL mostrar una bailarina original en la franja decorativa inferior que reacciona a la actividad (saludo, reposo, pirueta, ánimo, descanso y celebración). SHALL ser decorativa para los lectores de pantalla, SHALL NOT salir de la franja ni tapar contenido, y SHALL NOT parecerse a personajes de ninguna marca. Con movimiento reducido SHALL mostrar posturas quietas.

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

#### Scenario: Movimiento reducido
- **GIVEN** el sistema pide reducir el movimiento
- **WHEN** el niño acierta
- **THEN** la bailarina muestra la postura de pirueta sin animarse

## MODIFIED Requirements

### Requirement: Corrección que celebra y anima
Un acierto SHALL celebrarse con un efecto de destellos alrededor de la opción elegida, la mascota en celebración y un mensaje positivo. Un error SHALL mostrar un mensaje de ánimo que dice la respuesta correcta y termina invitando a seguir («¡Vamos con otro!»), resaltar con suavidad la respuesta correcta y SHALL NOT usar colores ni sonidos de alarma. En ambos casos el resultado SHALL distinguirse sin depender del color, con forma, icono o texto. (Calidad, RF07)

#### Scenario: Un acierto se celebra
- **WHEN** el niño elige la opción correcta
- **THEN** aparecen destellos alrededor de esa opción, la mascota celebra y se muestra un mensaje positivo

#### Scenario: Un error anima
- **WHEN** el niño elige una opción incorrecta en un ejercicio cuya solución es 10
- **THEN** se muestra «¡Casi! Era el 10. ¡Vamos con otro!», la opción correcta se resalta con un icono, y no aparece ningún elemento de color rojo de alarma

#### Scenario: El mensaje de error cabe
- **WHEN** se muestra el mensaje de error más largo («¡Casi! Era el grupo de la derecha. ¡Vamos con otro!») en 1280×800 y en 820×1180
- **THEN** no aparece desplazamiento y nada invade la franja decorativa

#### Scenario: El resultado no depende del color
- **WHEN** se muestra la corrección con los colores en escala de grises
- **THEN** se puede saber cuál fue la respuesta correcta y si el niño acertó por los iconos y el texto
