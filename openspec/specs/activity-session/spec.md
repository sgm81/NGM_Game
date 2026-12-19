# activity-session Specification

## Purpose

Define cómo se mide y se termina una actividad de práctica: dura 600 segundos de práctica activa, conteste el niño los ejercicios que conteste, y se cierra exactamente una vez.

## Requirements

### Requirement: Reloj de tiempo activo
Una actividad SHALL medir solo el tiempo activo. El reloj SHALL arrancar cuando el primer ejercicio está listo en pantalla y SHALL incluir observación, interacción y corrección. SHALL usar una fuente de tiempo monotónica para que los cambios en el reloj del dispositivo no le afecten. (RF05)

#### Scenario: El reloj arranca con el primer ejercicio listo
- **WHEN** el niño empieza una actividad y el primer ejercicio todavía se está cargando
- **THEN** el tiempo activo transcurrido se mantiene en 0 hasta que el ejercicio está listo en pantalla

#### Scenario: El tiempo de corrección cuenta
- **GIVEN** una actividad con 100 segundos activos transcurridos
- **WHEN** el niño envía una respuesta y la corrección se muestra durante 3 segundos
- **THEN** el tiempo activo transcurrido es de 103 segundos

#### Scenario: Se ignora un cambio en el reloj del dispositivo
- **GIVEN** una actividad con 120 segundos activos transcurridos
- **WHEN** la hora del reloj del dispositivo salta una hora hacia delante
- **THEN** el tiempo activo transcurrido sigue siendo 120 segundos más el tiempo activo real que haya pasado

### Requirement: El reloj se para cuando no hay práctica activa
El reloj SHALL pararse mientras la actividad está en pausa, mientras la página está oculta y durante las cargas bloqueantes, y SHALL reanudarse desde el valor acumulado. (RF05, RF22)

#### Scenario: Una pausa en 04:00 deja 06:00
- **GIVEN** una actividad con 240 segundos activos transcurridos
- **WHEN** el niño pausa y reanuda 5 minutos después
- **THEN** el tiempo activo restante es de 360 segundos

#### Scenario: Una página oculta para el reloj
- **GIVEN** una actividad en curso
- **WHEN** la página queda oculta durante 2 minutos y luego vuelve a ser visible
- **THEN** esos 2 minutos no se suman al tiempo activo transcurrido

#### Scenario: Una carga bloqueante para el reloj
- **WHEN** el siguiente ejercicio tarda 4 segundos en estar listo
- **THEN** esos 4 segundos no se suman al tiempo activo transcurrido

### Requirement: La pausa conserva el ejercicio
Pausar SHALL mantener sin cambios el ejercicio actual y su fase, de modo que al reanudar se muestre el mismo ejercicio en el mismo estado. (RF22)

#### Scenario: Al reanudar se muestra el mismo ejercicio
- **GIVEN** el niño está viendo el ejercicio 4 y no lo ha enviado
- **WHEN** el niño pausa y reanuda
- **THEN** se vuelve a mostrar el ejercicio 4, sin enviar, y no se pide ningún ejercicio nuevo

### Requirement: La duración no depende del número de ejercicios
La actividad SHALL seguir presentando ejercicios hasta que hayan transcurrido 600 segundos activos, sean cuantos sean los ejercicios necesarios. (RF05, RF19)

#### Scenario: Un niño rápido recibe más ejercicios
- **GIVEN** un niño que ha contestado 3 ejercicios en los primeros 60 segundos activos
- **WHEN** termina la tercera corrección
- **THEN** se presenta un cuarto ejercicio

#### Scenario: Ritmos distintos terminan al mismo tiempo
- **WHEN** dos niños simulados contestan cada 10 segundos y cada 40 segundos respectivamente
- **THEN** ambas actividades terminan a los 600 segundos activos con un número distinto de ejercicios contestados

### Requirement: La actividad se cierra exactamente una vez al llegar al límite
Cuando el tiempo activo transcurrido llega a 600 segundos, la actividad SHALL dejar de pedir ejercicios y cerrarse. El cierre SHALL ocurrir exactamente una vez, aunque haya una animación o una corrección en curso o el límite se detecte más de una vez. (RF05)

#### Scenario: Cierre a los 600 segundos
- **WHEN** el tiempo activo transcurrido llega a 600 segundos
- **THEN** la actividad queda marcada como completada, no se pide ningún ejercicio más y se muestra la pantalla de fin de actividad

#### Scenario: El cierre no se repite
- **GIVEN** una actividad que acaba de cerrarse a los 600 segundos
- **WHEN** el límite se detecta de nuevo (por ejemplo, por otro tic del temporizador o un cambio de visibilidad)
- **THEN** no se produce un segundo evento de cierre y el estado completado no cambia

### Requirement: Envíos al llegar al límite
Una respuesta enviada antes del límite SHALL evaluarse y contarse exactamente una vez, aunque su procesamiento termine después del límite. Un ejercicio no enviado al llegar al límite SHALL quedar sin evaluar y SHALL NOT reducir el porcentaje de aciertos. (RF05)

#### Scenario: Un envío justo antes del límite cuenta
- **GIVEN** una actividad en 599,5 segundos activos
- **WHEN** el niño envía una respuesta y su procesamiento termina en 600,4 segundos
- **THEN** el intento se registra y se evalúa una vez, y después la actividad se cierra

#### Scenario: El ejercicio pendiente queda sin evaluar
- **GIVEN** un ejercicio mostrado pero no enviado
- **WHEN** la actividad llega a 600 segundos activos
- **THEN** el ejercicio se registra como sin contestar, no se crea ningún intento para él y queda fuera del porcentaje de aciertos

#### Scenario: No se admiten envíos tras el cierre
- **GIVEN** una actividad que se ha cerrado
- **WHEN** llega una respuesta
- **THEN** se ignora y no se registra ningún intento
