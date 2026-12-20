# spoken-prompts Specification

## Purpose

Define cómo Nubo habla al niño: el enunciado de cada ejercicio y su corrección se leen en voz alta y se pueden repetir, con efectos sonoros breves, de modo que un niño que no lee pueda practicar solo; y cómo se comporta la actividad cuando no hay sonido.

## Requirements

### Requirement: El enunciado se lee al presentarse el ejercicio
Con el sonido activado y una voz en castellano disponible, el sistema SHALL leer en voz alta el enunciado de cada ejercicio en cuanto se presenta, también al reanudar una actividad recuperada. Lo leído SHALL decir lo mismo que el enunciado escrito. (RF07)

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

### Requirement: El enunciado se puede repetir
Mientras se presenta un ejercicio, el sistema SHALL mostrar un botón con un altavoz, de al menos 64×64 px CSS y con nombre accesible, que vuelve a leer el enunciado completo cada vez que se pulsa. Repetir el enunciado SHALL NOT contar como ayuda ni cambiar el intento. (RF07, RF22)

#### Scenario: Repetir tres veces
- **GIVEN** un ejercicio presentado
- **WHEN** el niño pulsa el altavoz tres veces seguidas
- **THEN** el enunciado se lee desde el principio cada vez, sin solaparse consigo mismo

#### Scenario: Repetir no es ayuda
- **GIVEN** un ejercicio cuyo enunciado se ha repetido dos veces
- **WHEN** el niño acierta
- **THEN** el intento queda registrado como acierto al primer intento y sin ayuda

### Requirement: La corrección se oye entera
Tras cada respuesta, el sistema SHALL reproducir un efecto sonoro de acierto o de error y leer el mensaje de corrección mostrado. La lectura de la corrección SHALL NOT cortarse por la llegada del siguiente ejercicio: el siguiente enunciado SHALL empezar cuando termine. El efecto de error SHALL ser suave y nunca sonar a castigo. (RF05, RF07)

#### Scenario: Error con la solución en voz alta
- **GIVEN** un ejercicio de sumar cuya solución es 10
- **WHEN** el niño elige 8
- **THEN** suena el efecto de error y se oye «¡Casi! Era el diez. ¡Vamos con otro!», y el siguiente enunciado se oye después, completo

#### Scenario: Acierto
- **WHEN** el niño acierta
- **THEN** suena el efecto de acierto y se oye «¡Magia!»

### Requirement: El sonido se detiene cuando la actividad se detiene
Al pausar, al ocultarse la página y al terminar la actividad, el sistema SHALL detener la voz y los efectos en curso y descartar lo que estuviera pendiente de leer. Al terminar la actividad SHALL sonar el efecto de actividad completada. (RF05, RF22)

#### Scenario: Pausa en mitad de la lectura
- **GIVEN** un enunciado leyéndose
- **WHEN** el niño pulsa «Pausa»
- **THEN** la voz se calla de inmediato y no se oye nada mientras dura la pausa

#### Scenario: Fin de la actividad
- **WHEN** se cumplen los 600 s de tiempo activo
- **THEN** se detiene cualquier lectura y suena una sola vez el efecto de actividad completada

### Requirement: Interruptor de sonido
El sistema SHALL ofrecer un interruptor de sonido en la pantalla de bienvenida y en la de pausa, con su estado visible (no solo por color). Con el sonido desactivado SHALL NOT sonar nada y el botón del altavoz SHALL NOT mostrarse. La elección SHALL recordarse entre visitas en el mismo dispositivo. (RF07)

#### Scenario: Desactivar el sonido
- **GIVEN** el sonido activado
- **WHEN** el adulto lo desactiva en la pantalla de pausa y se reanuda la actividad
- **THEN** no suena nada y no se muestra el altavoz

#### Scenario: La elección se recuerda
- **GIVEN** el sonido desactivado
- **WHEN** se recarga la página
- **THEN** el sonido sigue desactivado

### Requirement: Sin voz disponible la actividad sigue igual
Si el dispositivo no ofrece síntesis de voz en castellano, o el navegador bloquea el audio, el sistema SHALL seguir funcionando con normalidad en silencio, SHALL NOT mostrar errores al niño y SHALL NOT mostrar el botón del altavoz. Los efectos sonoros SHALL seguir sonando si la Web Audio API está disponible. (RF07)

#### Scenario: Navegador sin voz en castellano
- **GIVEN** un navegador sin voces en castellano
- **WHEN** el niño completa una actividad
- **THEN** la actividad se desarrolla igual que con voz, sin avisos de error y sin altavoz

### Requirement: Frases descritas por fragmentos de catálogo
Todo lo que el sistema dice SHALL construirse como una secuencia de fragmentos, cada uno con una clave estable de un catálogo único y su texto, a partir de los parámetros del ejercicio y de la corrección. Cambiar la forma de reproducirlos (voz del dispositivo o audios grabados) SHALL NOT requerir cambios en las plantillas de ejercicios ni en la pantalla.

#### Scenario: Catálogo completo
- **GIVEN** todas las plantillas, niveles, temas y objetos, todas las soluciones posibles de esas plantillas y todos los mensajes de corrección
- **WHEN** se construyen sus frases
- **THEN** cada fragmento usado existe en el catálogo con un texto no vacío

#### Scenario: La misma frase para el mismo ejercicio
- **GIVEN** un ejercicio
- **WHEN** se construye su frase dos veces, también tras recargar
- **THEN** se obtiene la misma secuencia de claves
