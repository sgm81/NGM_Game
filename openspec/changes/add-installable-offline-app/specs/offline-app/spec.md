# Spec Delta

## Purpose
Hace que Nubo se pueda instalar en la pantalla de inicio de una tableta o un PC y que funcione completa sin conexión tras la primera visita, actualizándose sin interrumpir nunca la actividad del niño.

## ADDED Requirements

### Requirement: La aplicación publica un manifiesto instalable
El sistema SHALL servir un manifiesto web con el nombre «Nubo», idioma castellano, modo `standalone`, colores de tema y de fondo de la paleta e iconos de 192 px, 512 px y 512 px maskable. (RF08)

#### Scenario: El manifiesto y los iconos se sirven
- **WHEN** un navegador pide el manifiesto de la aplicación y cada uno de sus iconos
- **THEN** todas las respuestas son correctas, el nombre es «Nubo», el modo es `standalone`, el idioma es `es` y los iconos tienen las dimensiones declaradas

#### Scenario: Los colores coinciden con la paleta
- **WHEN** se comparan los colores del manifiesto con los tokens de la paleta
- **THEN** el color de tema y el de fondo son valores de la paleta

### Requirement: Los iconos son originales y están registrados
Los iconos de la aplicación SHALL derivarse de la mascota original de Nubo y cada archivo de iconos SHALL tener una fila con origen, autor y licencia en `assets/REGISTRO.md`.

#### Scenario: Cada icono tiene su fila de registro
- **WHEN** se ejecuta la prueba del registro de recursos
- **THEN** todos los archivos de `apps/web/public/` figuran en el registro como originales

### Requirement: La aplicación se puede añadir a la pantalla de inicio del iPad
El sistema SHALL declarar las meta etiquetas y el icono necesarios para que «Añadir a pantalla de inicio» en iPadOS abra Nubo a pantalla completa, con su icono y el título «Nubo».

#### Scenario: Meta etiquetas de iPadOS
- **WHEN** se carga la página inicial
- **THEN** declara `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` «Nubo», un `apple-touch-icon` de 180 px que se sirve correctamente y el manifiesto

### Requirement: Tras la primera visita la aplicación funciona sin conexión
El sistema SHALL registrar un service worker que precachee la carcasa de la aplicación y todos los recursos empaquetados (código, estilos, fuente e iconos), de modo que, tras una primera visita con conexión, la aplicación abra y permita completar una actividad sin red. Las respuestas SHALL seguir guardándose en el dispositivo. (RF08, RF22)

#### Scenario: Recarga sin conexión
- **GIVEN** una primera visita con conexión en la que el service worker ya controla la página
- **WHEN** se corta la red y se recarga la página
- **THEN** la aplicación abre con normalidad, con su tipografía y sus dibujos

#### Scenario: Una actividad completa sin conexión
- **GIVEN** la aplicación cargada sin red tras la primera visita
- **WHEN** el niño empieza una actividad y responde varios ejercicios
- **THEN** cada respuesta se evalúa y se guarda en el dispositivo, sin errores de red

#### Scenario: Sin conexión no se pide nada a la red
- **WHEN** se navega a cualquier ruta de la aplicación sin red
- **THEN** se sirve la carcasa de la aplicación desde el precaché

### Requirement: Una versión nueva nunca interrumpe una actividad
El sistema SHALL instalar una versión nueva en segundo plano y aplicarla solo en el siguiente arranque de la aplicación, o cuando no haya actividad en curso, sin recargar nunca la página durante una actividad y sin mostrar avisos ni botones de actualización al niño. (RF08, RF22)

#### Scenario: Una versión detectada durante la actividad espera
- **GIVEN** una actividad en curso
- **WHEN** el navegador detecta una versión nueva
- **THEN** la página no se recarga, la actividad no se interrumpe y no aparece ningún aviso

#### Scenario: Una versión en espera se aplica al arrancar
- **GIVEN** una versión nueva instalada y en espera
- **WHEN** el niño abre de nuevo la aplicación, antes de empezar ninguna actividad
- **THEN** se aplica la versión nueva

#### Scenario: La decisión de aplicar depende del momento
- **WHEN** se detecta una versión en espera pasados unos segundos desde el arranque
- **THEN** no se aplica hasta el siguiente arranque
