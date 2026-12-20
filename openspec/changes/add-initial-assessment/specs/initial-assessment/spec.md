# Spec Delta

## Purpose
Presentar un diagnóstico inicial corto y amable que sitúe al niño en un nivel de partida por habilidad, de forma explicable, sin registrar intentos de práctica y sin interferir con la actividad normal de 10 minutos.

## ADDED Requirements

### Requirement: La primera entrada ofrece el diagnóstico
Cuando no haya ningún intento de práctica ni actividad de práctica guardada, y el diagnóstico no esté completado, la bienvenida SHALL ofrecer el diagnóstico inicial en lugar de la práctica, con una única acción principal para empezar. Si el niño ya tiene intentos o una actividad de práctica guardada, la aplicación SHALL saltarse el diagnóstico y ofrecer la práctica. (RF04)

#### Scenario: Primera visita
- **GIVEN** un dispositivo sin datos guardados
- **WHEN** se abre la aplicación
- **THEN** se muestra la bienvenida del diagnóstico («Vamos a conocernos») con un botón para empezar, y no la bienvenida de la práctica

#### Scenario: Quien ya practicó salta el diagnóstico
- **GIVEN** un dispositivo con intentos de práctica guardados
- **WHEN** se abre la aplicación
- **THEN** se muestra la bienvenida de la práctica y no se ofrece el diagnóstico

#### Scenario: Una actividad guardada sin respuestas también lo salta
- **GIVEN** un dispositivo con una actividad de práctica guardada sin ningún intento
- **WHEN** se abre la aplicación
- **THEN** se muestra la práctica y no se ofrece el diagnóstico

### Requirement: Abrir la bienvenida y volver no registra intentos
Mientras el niño no envíe una respuesta del diagnóstico, el sistema SHALL NOT registrar ningún intento, ni de diagnóstico ni de práctica, y SHALL NOT guardar ninguna sesión. (RF04, RF08)

#### Scenario: Abrir la bienvenida y salir
- **WHEN** se abre la bienvenida del diagnóstico, se recarga la página sin pulsar «Empezar» y se vuelve a abrir
- **THEN** no hay ningún intento guardado, ni de diagnóstico ni de práctica, y se muestra otra vez la bienvenida del diagnóstico

### Requirement: Diagnóstico corto que cubre las tres habilidades
El diagnóstico SHALL constar de 9 ejercicios: 3 de contar, 3 de comparar y 3 de sumar, presentados alternando las habilidades en ese orden, con las mismas escenas, enunciado hablado y opciones que la práctica. Se SHALL cerrar exactamente una vez, tras la corrección de la novena respuesta, o por el límite de seguridad de 15 minutos activos si el niño no lo termina. (RF04)

#### Scenario: Nueve ejercicios alternados
- **WHEN** el niño responde a todo el diagnóstico
- **THEN** se han presentado 9 ejercicios cuyas habilidades son contar, comparar, sumar, contar, comparar, sumar, contar, comparar y sumar, y el diagnóstico se cierra una sola vez

#### Scenario: Un doble envío no duplica la respuesta
- **WHEN** el niño pulsa dos veces seguidas una opción del diagnóstico
- **THEN** se registra exactamente una respuesta para ese ejercicio

### Requirement: Escalera determinista de niveles por habilidad
La primera pregunta de cada habilidad SHALL ser de nivel 1. La segunda SHALL ser de nivel 2 si la primera se acertó, y de nivel 1 si no. La tercera SHALL ser de nivel 2 si las dos primeras se acertaron, y de nivel 1 en cualquier otro caso. El nivel de cada pregunta SHALL depender solo de las respuestas anteriores de esa habilidad en el diagnóstico. (RF04)

#### Scenario: Aciertos seguidos suben al nivel 2
- **GIVEN** un diagnóstico con la primera pregunta de contar acertada
- **WHEN** se presenta la segunda pregunta de contar
- **THEN** es de nivel 2

#### Scenario: Un fallo mantiene el nivel 1
- **GIVEN** un diagnóstico con la primera pregunta de comparar fallada
- **WHEN** se presentan la segunda y la tercera pregunta de comparar
- **THEN** ambas son de nivel 1

#### Scenario: Acierto y fallo en el nivel 2 no se confirma
- **GIVEN** un diagnóstico de sumar con la primera pregunta acertada y la segunda, de nivel 2, fallada
- **WHEN** se presenta la tercera pregunta de sumar
- **THEN** es de nivel 1

### Requirement: Colocación por habilidad
Al terminar el diagnóstico, el sistema SHALL colocar cada habilidad con respuestas en el nivel 2 si las dos preguntas de nivel 2 se acertaron, y en el nivel 1 en cualquier otro caso. La colocación SHALL calcularse solo a partir de las respuestas guardadas del diagnóstico. (RF04, RF06)

#### Scenario: Tres aciertos colocan en el nivel 2
- **GIVEN** un diagnóstico con las tres preguntas de contar acertadas
- **WHEN** termina el diagnóstico
- **THEN** contar queda colocada en contar 2

### Requirement: Decisiones de colocación explicables
Para cada habilidad con respuestas, el sistema SHALL guardar una decisión de colocación con el objetivo de partida, los identificadores de sus respuestas, el número de aciertos, si hace falta explicación visual (cuando no acertó ninguna), un motivo legible en castellano y la versión de la regla. (RF04, RF06)

#### Scenario: Contenido de la decisión
- **GIVEN** un diagnóstico con las tres preguntas de contar acertadas
- **WHEN** termina el diagnóstico
- **THEN** la decisión de contar indica 3 aciertos, sus tres respuestas, el motivo y la versión de la regla

#### Scenario: Dos secuencias distintas, dos colocaciones explicadas
- **GIVEN** dos diagnósticos que difieren en las respuestas de sumar: en uno, tres aciertos; en el otro, ninguno
- **WHEN** termina cada uno
- **THEN** el primero coloca sumar en sumar 2; el segundo, en sumar 1 con explicación visual, y cada decisión incluye su motivo

#### Scenario: Recalcular da lo mismo
- **WHEN** se calcula dos veces la colocación a partir de las mismas respuestas
- **THEN** las decisiones son idénticas

### Requirement: La colocación alimenta la práctica
Tras completar el diagnóstico, el estado de adaptación SHALL tomar como objetivo de cada habilidad el objetivo colocado, y la siguiente actividad de práctica SHALL empezar en esos objetivos. Las respuestas del diagnóstico SHALL NOT contar en las ventanas de cinco respuestas, en el número de respuestas ni en los aciertos de ningún objetivo, ni cambiar el estado «sin evaluar» de ningún objetivo. Las decisiones de colocación SHALL aparecer en el progreso guardado. (RF04, RF06, RF10)

#### Scenario: La práctica empieza donde se colocó
- **GIVEN** un diagnóstico terminado que colocó contar en nivel 2, comparar en nivel 1 y sumar en nivel 1
- **WHEN** el niño empieza la primera actividad de práctica
- **THEN** los tres primeros ejercicios son contar 2, comparar 1 y sumar 1

#### Scenario: El diagnóstico no es práctica
- **GIVEN** un diagnóstico terminado
- **WHEN** se consulta el progreso
- **THEN** ningún objetivo tiene respuestas ni ventanas abiertas, todos siguen «sin evaluar» y las decisiones de colocación aparecen en la lista de decisiones

### Requirement: Corrección amable sin énfasis de error
Durante el diagnóstico, tras cada respuesta el sistema SHALL mostrar y decir un mensaje de agradecimiento idéntico para un acierto y para un fallo («¡Gracias! ¡Vamos con otro!»), sin marcar la opción elegida como errónea, sin mostrar ni decir la solución y sin efecto sonoro de acierto o de error. La animación de la mascota y de la bailarina SHALL ser la misma para ambos casos. (RF04, RF07)

#### Scenario: Un fallo no se señala
- **GIVEN** un ejercicio del diagnóstico
- **WHEN** el niño elige una opción incorrecta
- **THEN** se muestra «¡Gracias! ¡Vamos con otro!», ninguna opción aparece como incorrecta ni como solución, y el texto no contiene «Casi»

#### Scenario: Acierto y fallo se ven igual
- **WHEN** el niño acierta un ejercicio y falla otro del diagnóstico
- **THEN** el mensaje, las marcas de las opciones y el estado de la mascota y de la bailarina son los mismos en ambos

### Requirement: Sesión propia y pausable
El diagnóstico SHALL ser una sesión propia, independiente de la actividad de 10 minutos: SHALL NOT mostrar el camino de estrellas de los 10 minutos ni cerrarse a los 600 segundos, y SHALL poder pausarse y reanudarse. (RF04)

#### Scenario: Más de 600 segundos activos no lo cierran
- **GIVEN** un diagnóstico en curso
- **WHEN** pasan 650 segundos activos sin que se llegue a la novena respuesta
- **THEN** el diagnóstico sigue abierto y el ejercicio pendiente sigue disponible

#### Scenario: Pausa
- **WHEN** el niño pausa el diagnóstico y reanuda
- **THEN** vuelve al mismo ejercicio y no se registra ningún intento por la pausa

### Requirement: El diagnóstico se recupera tras una recarga
El estado y las respuestas del diagnóstico SHALL guardarse en el dispositivo aparte de los intentos de práctica, de modo que tras una recarga a mitad se recupere el mismo ejercicio pendiente, en pausa, y la entrada siguiente reanude el diagnóstico en lugar de empezarlo de nuevo. Cada respuesta SHALL registrarse una sola vez. (RF04, RF08)

#### Scenario: Recarga a mitad del diagnóstico
- **GIVEN** un diagnóstico con 4 respuestas dadas y el quinto ejercicio pendiente
- **WHEN** la página se recarga
- **THEN** se muestra el diagnóstico en pausa con el mismo quinto ejercicio y las 4 respuestas conservadas, y al reanudar continúa con el quinto

### Requirement: Tras el diagnóstico, la próxima entrada ofrece práctica
Al terminar, el sistema SHALL mostrar un cierre amable con una acción para pasar a jugar. A partir de entonces, toda entrada SHALL ofrecer la bienvenida de la práctica y no el diagnóstico. (RF04)

#### Scenario: Finalizar y volver a entrar
- **GIVEN** un diagnóstico terminado
- **WHEN** se recarga la página
- **THEN** se muestra la bienvenida de la práctica y al empezar, el primer ejercicio es de contar en el nivel de partida colocado

### Requirement: Los datos existentes se conservan al añadir el diagnóstico
La actualización del almacenamiento local que añade el diagnóstico SHALL conservar sin cambios las sesiones, los intentos y el progreso ya guardados. (RF08)

#### Scenario: Actualización con datos
- **GIVEN** una base de datos con sesiones, intentos y progreso de la versión anterior
- **WHEN** se abre con la versión nueva
- **THEN** todos los datos anteriores siguen presentes y los almacenes del diagnóstico están vacíos

### Requirement: El diagnóstico se lee en voz alta
La bienvenida del diagnóstico SHALL poder oírse al pulsar el altavoz («¡Vamos a conocernos! Te voy a enseñar unos dibujos. Tú me dices cuántos hay.»), cada enunciado SHALL leerse como en la práctica, el agradecimiento SHALL leerse tras cada respuesta y el cierre SHALL decirse al terminar, respetando el interruptor de sonido y la ausencia de voz en castellano. (RF07, RF04)

#### Scenario: Bienvenida hablada
- **GIVEN** un navegador con voz en castellano y el sonido activado
- **WHEN** el niño pulsa el altavoz de la bienvenida del diagnóstico
- **THEN** se lee «¡Vamos a conocernos! Te voy a enseñar unos dibujos. Tú me dices cuántos hay.»

#### Scenario: Agradecimiento hablado tras un fallo
- **WHEN** el niño falla un ejercicio del diagnóstico con el sonido activado
- **THEN** se lee «¡Gracias! ¡Vamos con otro!» y no se lee la solución
