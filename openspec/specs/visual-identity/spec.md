# visual-identity Specification

## Purpose

Define la identidad visual de Nubo: un universo original de magia y fantasía, cálido y legible para niños de 5 años, accesible y construido solo con recursos propios o de licencia abierta registrados.

## Requirements

### Requirement: Tokens de diseño únicos
Todos los colores, tipografías, espaciados, radios, sombras y duraciones de animación de la interfaz SHALL proceder de un único conjunto de tokens de diseño. Los componentes de la aplicación SHALL NOT usar valores de color escritos a mano fuera de ese conjunto.

#### Scenario: Un color fuera de los tokens se detecta
- **WHEN** un componente de la aplicación usa un color hexadecimal, `rgb()` o `hsl()` escrito a mano
- **THEN** la comprobación automática de estilos falla e indica el archivo

#### Scenario: Cambiar un token cambia toda la interfaz
- **WHEN** se modifica el valor del token de color principal
- **THEN** todos los botones principales de todas las pantallas muestran el nuevo color sin editar ningún componente

### Requirement: Contraste suficiente
Cada combinación de texto y fondo definida en los tokens SHALL tener un contraste de al menos 4,5:1. Los iconos, bordes de controles y marcas de estado SHALL tener al menos 3:1 frente a su fondo. (Calidad, RF07)

#### Scenario: Validación automática del contraste
- **WHEN** se ejecutan las pruebas del sistema de diseño
- **THEN** se calcula el contraste de cada par texto/fondo y de cada par marca/fondo declarado, y la prueba falla si alguno está por debajo de su mínimo

### Requirement: Tipografía legible y propia
La interfaz SHALL usar una tipografía de licencia abierta, redondeada y muy legible para números, servida desde la propia aplicación. Los números de las opciones SHALL tener al menos 40 px CSS de altura de cuerpo en tableta.

#### Scenario: La fuente funciona sin peticiones externas
- **WHEN** se carga la aplicación
- **THEN** la tipografía se sirve desde el mismo origen que la aplicación y no se hace ninguna petición a servicios de fuentes externos

#### Scenario: Números grandes en las opciones
- **WHEN** se muestra un ejercicio en una pantalla de 820×1180 px CSS
- **THEN** el texto de cada opción numérica mide al menos 40 px CSS de tamaño de fuente

### Requirement: Mascota original con estados
La pantalla infantil SHALL mostrar la mascota original de Nubo, una nubecita mágica, con un estado distinto para saludo, espera, celebración, ánimo y descanso. La mascota SHALL ser decorativa para los lectores de pantalla y SHALL NOT tapar las opciones ni los controles.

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

#### Scenario: La mascota no tapa nada
- **WHEN** se muestra un ejercicio en 1280×800 y en 820×1180 px CSS
- **THEN** la caja de la mascota no se solapa con ninguna opción, con el botón de pausa ni con la barra de tiempo

### Requirement: Camino de estrellas como barra de tiempo
El tiempo activo transcurrido SHALL mostrarse como un camino de estrellas que se ilumina de forma proporcional al tiempo transcurrido, sin números visibles para el niño. SHALL conservar el rol de barra de progreso accesible con su valor actual, mínimo y máximo. (RF05)

#### Scenario: El camino avanza con el tiempo activo
- **GIVEN** una actividad con 300 segundos activos transcurridos
- **WHEN** se observa la barra de tiempo
- **THEN** la mitad del camino está iluminada y la barra informa un valor de 300 sobre 600

### Requirement: Fondos de fantasía por pantalla
Cada pantalla infantil SHALL mostrar un fondo ilustrado original de fantasía (por ejemplo, un cielo al atardecer con islas flotantes y estrellas). Los fondos SHALL NOT reducir el contraste del texto ni de los controles por debajo de los mínimos.

#### Scenario: El contenido se lee sobre el fondo
- **WHEN** se muestra cualquier pantalla infantil
- **THEN** el texto y los controles descansan sobre una superficie cuyo contraste cumple los mínimos, aunque el fondo ilustrado esté detrás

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

### Requirement: Las animaciones no alteran el ritmo de la actividad
Las animaciones SHALL terminar dentro del tiempo de corrección configurado y SHALL NOT impedir pulsar el botón de pausa ni retrasar el siguiente ejercicio. (RF05)

#### Scenario: La pausa responde durante una celebración
- **WHEN** el niño pulsa Pausa mientras se reproduce la celebración
- **THEN** la actividad entra en pausa de inmediato

### Requirement: Movimiento reducido
Si el sistema indica preferencia de movimiento reducido, la interfaz SHALL sustituir destellos, desplazamientos y rebotes por fundidos breves, manteniendo toda la información.

#### Scenario: Sin destellos con movimiento reducido
- **GIVEN** el navegador informa `prefers-reduced-motion: reduce`
- **WHEN** el niño acierta un ejercicio
- **THEN** no se muestran partículas de destellos y sí el mensaje positivo y el icono de acierto

### Requirement: Recursos originales y registrados
Cada imagen, ilustración, fuente o animación incluida en la aplicación SHALL figurar en un registro de recursos con su origen, autor y licencia. SHALL NOT incluirse ningún personaje, nombre, logotipo, tipografía, silueta reconocible ni otro elemento de una marca ajena.

#### Scenario: Un recurso sin registrar se detecta
- **WHEN** se añade un archivo a las carpetas de recursos sin entrada en el registro
- **THEN** la comprobación automática de recursos falla e indica el archivo

### Requirement: Zonas táctiles y foco conservados
Todos los controles rediseñados SHALL medir al menos 44×44 px CSS y SHALL mostrar un indicador de foco visible con contraste de al menos 3:1. (RF07)

#### Scenario: Controles grandes y con foco visible
- **WHEN** se recorre con el teclado cualquier pantalla infantil
- **THEN** cada control enfocado muestra un anillo de foco visible y cada control mide al menos 44×44 px CSS

### Requirement: Peso de carga contenido
La carga inicial de la aplicación (JavaScript, CSS, fuentes e ilustraciones) SHALL ocupar como máximo 500 KB comprimidos.

#### Scenario: El presupuesto se comprueba al compilar
- **WHEN** se compila la aplicación
- **THEN** una comprobación suma el tamaño comprimido de los archivos de la carga inicial y falla si supera 500 KB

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
