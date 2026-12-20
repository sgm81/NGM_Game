# adult-access Specification

## Purpose

Protege el panel de la familia con una pregunta para adultos, para que la niña no entre sin querer, y garantiza que llegar al panel no altera la actividad en curso.

## ADDED Requirements

### Requirement: Entrada discreta al panel
Las pantallas de bienvenida y de pausa (práctica y diagnóstico) SHALL mostrar un control pequeño «Familia» que lleva al panel. Ningún otro estado de la vista infantil, en particular un ejercicio en curso, SHALL mostrarlo. (RF01)

#### Scenario: Control en la bienvenida y en la pausa
- **WHEN** se abre la bienvenida de práctica o se pausa una actividad
- **THEN** aparece el control «Familia»

#### Scenario: Sin control durante un ejercicio
- **GIVEN** una actividad en marcha con un ejercicio en pantalla
- **THEN** no hay ningún control que lleve al panel

### Requirement: Pregunta para adultos
Para entrar al panel el sistema SHALL plantear una multiplicación de dos factores (el primero de 3 a 9 y el segundo de 6 a 9), distinta de la pregunta anterior, y SHALL pedir la respuesta en un campo numérico con etiqueta visible. No SHALL haber PIN ni contraseña. (RF01)

#### Scenario: Una respuesta correcta abre el panel
- **GIVEN** la pregunta «¿Cuánto es 7 × 8?»
- **WHEN** se escribe 56 y se envía
- **THEN** se muestra el panel de la familia

#### Scenario: Una respuesta incorrecta no abre el panel
- **GIVEN** la pregunta «¿Cuánto es 7 × 8?»
- **WHEN** se escribe 54 y se envía
- **THEN** no se muestra el panel, se indica que no era correcta y se plantea otra pregunta

#### Scenario: Sin bloqueo
- **WHEN** se fallan varias respuestas seguidas
- **THEN** cada fallo plantea una pregunta nueva y se puede seguir intentando sin espera

#### Scenario: Respuestas que no son un número entero
- **WHEN** se envía vacío, con letras o con decimales
- **THEN** no se abre el panel y se plantea otra pregunta

### Requirement: Las rutas directas también preguntan
Cualquier ruta del panel (`#/familia` y sus secciones) SHALL mostrar la pregunta antes de cualquier dato, tanto al escribirla como al recargar con el panel abierto. El acceso concedido SHALL durar solo mientras se está en el panel: salir y volver SHALL preguntar de nuevo, y no SHALL guardarse en ningún almacenamiento. (RF01)

#### Scenario: Ruta directa
- **WHEN** se abre la aplicación en `#/familia/calendario`
- **THEN** aparece la pregunta y ningún dato del panel hasta contestarla bien

#### Scenario: Volver a entrar
- **GIVEN** un panel abierto tras contestar bien
- **WHEN** se vuelve a la vista infantil y se entra otra vez, o se recarga
- **THEN** se vuelve a plantear una pregunta

### Requirement: Llegar al panel no altera la actividad
Al abrirse una ruta del panel, la vista infantil SHALL quedar tapada y no interactiva, y una actividad en marcha SHALL pausarse sin perder respuestas ni tiempo activo. Al volver SHALL mostrarse su pausa. Abrir el panel y volver SHALL no registrar intentos ni crear sesiones. (RF05, RF08)

#### Scenario: Ruta directa durante un ejercicio
- **GIVEN** un ejercicio en marcha con 4:00 de tiempo activo
- **WHEN** se escribe la ruta `#/familia`
- **THEN** la actividad queda en pausa con 4:00 de tiempo activo, el ejercicio sigue sin responder y el panel pide la pregunta

#### Scenario: Entrar y volver no deja rastro
- **WHEN** se abre el panel desde la bienvenida, se contesta bien y se vuelve
- **THEN** no hay intentos nuevos ni sesiones nuevas y la bienvenida sigue ofreciendo «Empezar»

### Requirement: Salida del panel
El panel y la pregunta SHALL ofrecer un control «Volver a Nubo» que devuelve a la vista infantil.

#### Scenario: Volver desde la pregunta
- **WHEN** se pulsa «Volver a Nubo» sin contestar
- **THEN** se muestra de nuevo la pantalla infantil desde la que se entró
