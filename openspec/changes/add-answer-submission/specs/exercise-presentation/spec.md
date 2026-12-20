## MODIFIED Requirements

### Requirement: Opciones adecuadas a cada plantilla
En contar y sumar, las opciones SHALL ser cifras, o un teclado numérico en pantalla cuando el ejercicio se contesta con teclado. En comparar, las opciones SHALL ser los propios grupos de la escena, y el niño SHALL responder tocando un grupo para elegirlo y confirmando después. Cada opción SHALL medir al menos 44×44 px CSS. (RF07, RF20, RF21)

#### Scenario: Comparar se responde tocando un grupo
- **GIVEN** un ejercicio de comparar con 3 luciérnagas a la izquierda y 6 a la derecha
- **WHEN** el niño toca el grupo de la derecha y pulsa «¡Listo!»
- **THEN** se registra un intento correcto

#### Scenario: Cifras grandes en contar
- **WHEN** se muestra un ejercicio de contar contestado con opciones en una pantalla de 820×1180 px CSS
- **THEN** cada opción es una cifra dentro de un control de al menos 44×44 px CSS

## ADDED Requirements

### Requirement: Elegir y confirmar son pasos separados
Tocar una opción SHALL seleccionarla sin registrar ningún intento, y el niño SHALL poder cambiar la selección tantas veces como quiera antes de enviar. La opción seleccionada SHALL distinguirse con una marca de verificación, un borde grueso y un texto accesible, no solo con color. La corrección SHALL mostrarse solo tras el envío. (RF20, RF07)

#### Scenario: Se puede cambiar la selección antes del envío
- **GIVEN** un ejercicio de contar contestado con opciones
- **WHEN** el niño toca una opción, toca otra y pulsa «¡Listo!»
- **THEN** solo queda marcada la segunda mientras se elige, no se registra ningún intento hasta pulsar «¡Listo!», y el intento registrado lleva la segunda opción

#### Scenario: Elegir no envía
- **WHEN** el niño toca una opción
- **THEN** no existe ningún intento, no se muestra corrección y la opción está marcada con icono y texto además del color


### Requirement: Botón «¡Listo!»
La respuesta SHALL enviarse solo al pulsar un botón «¡Listo!» con icono y texto, de al menos 44×44 px CSS y con nombre accesible. El botón SHALL estar deshabilitado mientras no haya nada elegido y SHALL registrar un único intento aunque se pulse varias veces. (RF20, RF07)

#### Scenario: Sin selección no se puede enviar
- **GIVEN** un ejercicio recién presentado
- **WHEN** se mira el botón «¡Listo!»
- **THEN** está deshabilitado y pulsarlo no registra ningún intento

#### Scenario: Una doble pulsación registra un único intento
- **GIVEN** una opción seleccionada
- **WHEN** el niño pulsa «¡Listo!» dos veces seguidas muy rápido
- **THEN** se registra exactamente un intento para ese ejercicio

### Requirement: Teclado numérico en pantalla
Los ejercicios cuyo modo de respuesta sea el teclado SHALL mostrar un visor grande con el número escrito y un teclado en pantalla con las cifras 0 a 9, una tecla de borrar y el botón «¡Listo!». El número SHALL tener como máximo 2 cifras. Cada tecla SHALL medir al menos 44×44 px CSS y tener nombre accesible. Contestar SHALL ser posible solo con ratón o tacto, sin teclado físico. (RF07, RF20)

#### Scenario: Un niño completa una actividad de conteo sin teclado físico
- **GIVEN** una actividad de conteo con ejercicios de opciones y de teclado
- **WHEN** el niño la completa usando solo toques: opciones, teclas, «Borrar» y «¡Listo!»
- **THEN** cada ejercicio se contesta y se corrige sin usar el teclado físico ni leer ninguna instrucción

#### Scenario: Escribir y borrar
- **GIVEN** un ejercicio con teclado
- **WHEN** el niño toca 1 y luego 2, y después «Borrar»
- **THEN** el visor muestra «12» y después «1», y la selección guardada es el 1

#### Scenario: Un máximo de dos cifras
- **GIVEN** el visor muestra «12»
- **WHEN** el niño toca otra cifra
- **THEN** el visor sigue mostrando «12»

#### Scenario: Sin número no se puede enviar
- **GIVEN** un ejercicio con teclado y el visor vacío
- **WHEN** se mira «¡Listo!»
- **THEN** está deshabilitado

#### Scenario: Cambiar el número antes de enviar
- **WHEN** el niño escribe 7, lo borra, escribe 8 y pulsa «¡Listo!»
- **THEN** el intento registrado lleva el 8

### Requirement: El teclado y la corrección caben en pantalla
Con el teclado en pantalla, el visor, las teclas, la escena y el botón «¡Listo!» SHALL quedar dentro del área visible sin desplazamiento en pantallas de 1280×800 y 820×1180 px CSS, sin taparse con la decoración. (RF07)

#### Scenario: Teclado sin desplazamiento
- **WHEN** se muestra un ejercicio con teclado en 1280×800 y en 820×1180
- **THEN** todas las teclas, el visor, la escena y «¡Listo!» están dentro de la ventana, no se solapan con la decoración y la página no tiene desplazamiento

### Requirement: La selección se recupera tras recargar
Si la página se recarga con un ejercicio presentado y una opción elegida, el ejercicio SHALL recuperarse con la misma selección (o el mismo número escrito) y sin ningún intento registrado. (RF08, RF20)

#### Scenario: Recargar a medias conserva la elección
- **GIVEN** un ejercicio con una opción elegida y sin enviar
- **WHEN** la página se recarga y el niño reanuda
- **THEN** se muestra el mismo ejercicio con la misma opción elegida y no existe ningún intento
