# points-ledger Specification

## Purpose

Define cómo se ganan las estrellas, cómo se calcula el saldo y cómo se muestran los movimientos a la familia, de forma determinista, sin contar nada dos veces y de solo lectura. (RF15)

## ADDED Requirements

### Requirement: Estrellas por esfuerzo, nunca restadas por fallar
El sistema SHALL dar **1 estrella por cada ejercicio de práctica respondido**, **1 estrella más** si la respuesta fue correcta a la primera y sin ayuda, y **5 estrellas** al completar una actividad de 10 minutos. Un fallo SHALL NOT restar estrellas. Las respuestas del diagnóstico inicial SHALL NOT dar estrellas. Los valores SHALL estar definidos en un solo sitio, marcados como pendientes de revisión pedagógica. (RF15)

#### Scenario: Ganancia de una actividad
- **GIVEN** una actividad completada con 12 respuestas, 8 de ellas correctas a la primera
- **THEN** las estrellas ganadas son 12 + 8 + 5 = 25

#### Scenario: Fallar no resta
- **GIVEN** una actividad con 10 respuestas y ninguna correcta, sin completar
- **THEN** las estrellas ganadas son 10 y el saldo no baja

#### Scenario: El diagnóstico no da estrellas
- **WHEN** se completa el diagnóstico inicial
- **THEN** el saldo sigue siendo 0 y el libro no tiene movimientos

#### Scenario: Una actividad sin completar no da la bonificación
- **GIVEN** una actividad en pausa con 4 respuestas
- **THEN** solo suma las estrellas de esas respuestas y no las 5 de actividad completada

### Requirement: Las estrellas se derivan de lo guardado y se cuentan una sola vez
El sistema SHALL calcular las estrellas ganadas con una función pura y determinista a partir de los intentos y las sesiones de práctica guardados. Cada movimiento SHALL tener un identificador estable y SHALL contarse una sola vez, aunque se recargue la página, se reintente un guardado o haya intentos o sesiones repetidos. Los intentos guardados antes de este cambio SHALL contar. (RF15)

#### Scenario: Recargar no suma dos veces
- **GIVEN** una actividad completada que dio 25 estrellas
- **WHEN** se recarga la página y se abre el Camerino
- **THEN** el saldo sigue siendo 25

#### Scenario: Intentos repetidos
- **GIVEN** la misma lista de intentos con un intento duplicado por su identificador
- **THEN** el duplicado no suma y el resultado es el mismo que sin él

#### Scenario: Mismo resultado siempre
- **WHEN** se calcula el libro dos veces con los mismos intentos y sesiones, en cualquier orden de entrada
- **THEN** el resultado es idéntico

#### Scenario: Datos anteriores al cambio
- **GIVEN** una base de datos de la versión 3 con intentos y sesiones de práctica
- **WHEN** la aplicación la abre con la versión nueva
- **THEN** no se pierde ningún dato y las estrellas de esa práctica ya cuentan en el saldo

### Requirement: Libro de movimientos con día, concepto, variación y saldo
El sistema SHALL construir un libro con un movimiento por cada línea de ganancia (ejercicios de una actividad; actividad completada) y por cada compra. Cada movimiento SHALL tener día local, concepto, variación (positiva o negativa) y el saldo resultante tras aplicarlo, ordenados cronológicamente para calcular el saldo. El saldo SHALL ser la suma de las variaciones y SHALL NOT ser negativo. (RF15)

#### Scenario: Cada movimiento muestra sus datos
- **GIVEN** una actividad que dio 25 estrellas y una compra de 10
- **THEN** el libro tiene un movimiento de +25 con saldo 25 y un movimiento de −10 con saldo 15, cada uno con su día y su concepto

#### Scenario: El saldo es la suma
- **WHEN** se calcula el libro de cualquier historial
- **THEN** el saldo del último movimiento es igual al saldo actual y ningún saldo intermedio es negativo

### Requirement: Sección «Estrellas» del panel de la familia
El panel de la familia SHALL tener una sección «Estrellas», de solo lectura, que muestre el saldo actual y la lista de movimientos del más reciente al más antiguo, cada uno con día, concepto, variación con signo (+/−, también como texto, no solo por color) y saldo resultante. Sin movimientos SHALL mostrar un estado vacío explícito. (RF15)

#### Scenario: El libro en el panel
- **GIVEN** una actividad completada y una compra
- **WHEN** un adulto abre «Estrellas» en el panel
- **THEN** ve el saldo y, en orden de más reciente a más antiguo, cada movimiento con día, concepto, variación y saldo

#### Scenario: Sin movimientos
- **WHEN** todavía no hay práctica
- **THEN** «Estrellas» muestra saldo 0 y un mensaje de que aún no hay movimientos

#### Scenario: Solo lectura y sin conexión
- **WHEN** se abre «Estrellas» sin conexión
- **THEN** funciona igual y no ofrece ninguna acción que cambie estrellas ni compras

#### Scenario: Cabe en pantalla
- **WHEN** se muestra con muchos movimientos en 1280×800 y 820×1180 px CSS
- **THEN** no hay desbordamiento horizontal
