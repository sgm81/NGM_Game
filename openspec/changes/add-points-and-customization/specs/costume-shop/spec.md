# costume-shop Specification

## Purpose

Permite a la niña gastar sus estrellas en objetos de vestuario originales para la bailarina y para Nubo desde un Camerino seguro y amable, y que lo equipado se vea en las pantallas infantiles. (RF15)

## ADDED Requirements

### Requirement: Camerino accesible solo fuera de los ejercicios
La bienvenida de práctica y la pantalla de actividad completada SHALL mostrar un acceso al Camerino. Ningún otro estado, en particular un ejercicio en curso, la pausa y el diagnóstico, SHALL mostrarlo. Llegar al Camerino por la dirección directa durante una actividad SHALL pausarla sin perder tiempo, igual que el panel de la familia. El Camerino SHALL permitir volver a la pantalla desde la que se entró. (RF15)

#### Scenario: Acceso en la bienvenida y al terminar
- **WHEN** se abre la bienvenida de práctica o se completa una actividad
- **THEN** aparece el acceso al Camerino

#### Scenario: Sin acceso durante un ejercicio
- **GIVEN** una actividad en marcha con un ejercicio en pantalla
- **THEN** no hay ningún control que lleve al Camerino

#### Scenario: Dirección directa durante un ejercicio
- **GIVEN** una actividad en marcha
- **WHEN** se escribe la dirección del Camerino
- **THEN** la actividad queda en pausa con el tiempo activo intacto y el Camerino se muestra aparte

### Requirement: Catálogo de objetos originales con precio
El Camerino SHALL ofrecer un catálogo de objetos virtuales y originales para la bailarina (colores de tutú, accesorios de pelo y colores de zapatillas) y para Nubo (colores de lazo y una tiara o una estrellita). Cada objeto SHALL tener nombre, precio en estrellas, un dibujo propio en SVG y un estado visible (comprado, equipado o con precio) que no dependa solo del color. Los precios SHALL permitir que una actividad normal compre algo. Los objetos SHALL ser solo virtuales. (RF15)

#### Scenario: Catálogo completo
- **WHEN** se abre el Camerino
- **THEN** se ven los objetos de la bailarina y de Nubo agrupados, cada uno con su nombre, su precio o su estado, y el saldo actual

#### Scenario: Una actividad compra algo
- **GIVEN** una actividad completada
- **THEN** el saldo alcanza para comprar al menos un objeto del catálogo

#### Scenario: Sin salidas de la aplicación
- **WHEN** se recorre el Camerino
- **THEN** no hay enlaces externos, formularios de pago ni datos personales

### Requirement: Comprar con saldo suficiente
Al comprar un objeto con saldo suficiente el sistema SHALL registrar la compra una sola vez, restar su precio y equiparlo. Una pulsación doble o repetida SHALL NOT cobrar dos veces. Comprar un objeto ya poseído SHALL NOT cobrar. La compra SHALL conservarse tras recargar. (RF15)

#### Scenario: Compra con saldo
- **GIVEN** un saldo de 25 y un objeto de 10 estrellas
- **WHEN** la niña lo compra
- **THEN** el saldo pasa a 15, el objeto queda poseído y equipado y el libro tiene un movimiento de −10

#### Scenario: Doble pulsación
- **WHEN** se pulsa dos veces seguidas comprar sobre el mismo objeto
- **THEN** solo se registra una compra y se cobra una vez

#### Scenario: Ya poseído
- **GIVEN** un objeto ya comprado
- **WHEN** se intenta comprar de nuevo
- **THEN** no se cobra y no se registra ningún movimiento

### Requirement: Una compra sin saldo no se registra
Una compra con saldo insuficiente SHALL NOT registrarse: no cambia el saldo, ni lo poseído, ni lo equipado, y no añade ningún movimiento al libro. La niña SHALL ver un mensaje amable, corto, que indique cuántas estrellas faltan y que se puede leer en voz alta, sin sonido de error ni lenguaje de castigo, y SHALL poder seguir en el Camerino. (RF15)

#### Scenario: Saldo insuficiente
- **GIVEN** un saldo de 6 y un objeto de 10 estrellas
- **WHEN** la niña intenta comprarlo
- **THEN** el saldo sigue en 6, el objeto no se posee, el libro no cambia y se ve el mensaje «Aún te faltan 4 estrellas…»

#### Scenario: Mensaje amable
- **WHEN** se muestra el mensaje de saldo insuficiente
- **THEN** está en una región de estado legible por lectores de pantalla, no usa palabras de error ni el sonido de fallo y el Camerino sigue usable

#### Scenario: Cuando el saldo cambia entre medias
- **GIVEN** que el saldo se calcula de nuevo justo al comprar
- **WHEN** ya no alcanza
- **THEN** no se registra la compra

### Requirement: Equipar y quitar
La niña SHALL poder equipar un objeto poseído con un toque y quitarlo con otro. Solo un objeto por ranura (tutú, pelo, zapatillas, lazo de Nubo, adorno de Nubo) SHALL estar equipado a la vez. Lo equipado SHALL guardarse en el dispositivo y conservarse tras recargar. (RF15)

#### Scenario: Cambiar de objeto en la misma ranura
- **GIVEN** dos tutús poseídos y el primero equipado
- **WHEN** se equipa el segundo
- **THEN** solo el segundo queda equipado

#### Scenario: Quitar
- **WHEN** se quita un objeto equipado
- **THEN** la ranura vuelve a su aspecto base

#### Scenario: Se conserva al recargar
- **WHEN** se recarga la página
- **THEN** la bailarina y Nubo llevan lo mismo

### Requirement: Lo equipado se ve en las pantallas infantiles
La bailarina de la franja inferior y Nubo SHALL mostrar los objetos equipados en la bienvenida, los ejercicios, la pausa, el diagnóstico y la pantalla final, en todos sus estados y poses. Los dibujos SHALL ser decorativos para los lectores de pantalla, SHALL NOT tapar contenido ni salir de la franja, y con movimiento reducido SHALL NOT añadir animación. Todos los colores SHALL salir de los tokens de diseño y los recursos SHALL estar registrados como originales. (RF15)

#### Scenario: Se ve al jugar
- **GIVEN** un tutú violeta y un pasador de estrella equipados
- **WHEN** empieza una actividad
- **THEN** la bailarina lo lleva en su estado de reposo, de pirueta y de descanso

#### Scenario: Sin solapamientos
- **GIVEN** todos los objetos equipados a la vez
- **WHEN** se muestra cualquier pantalla en 1280×800 y en 820×1180 px CSS
- **THEN** las cajas de la bailarina y de Nubo no se solapan con el contenido y siguen dentro de sus zonas

#### Scenario: Movimiento reducido
- **GIVEN** el sistema pide reducir el movimiento
- **WHEN** se abre el Camerino y se equipa un objeto
- **THEN** no hay animaciones nuevas

#### Scenario: Recursos registrados
- **WHEN** se ejecuta la prueba de registro
- **THEN** cada archivo de arte nuevo aparece en `assets/REGISTRO.md`
