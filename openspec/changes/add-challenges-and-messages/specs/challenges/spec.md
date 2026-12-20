# challenges Specification

## Purpose

Define cómo el adulto crea, consulta, edita y cancela retos por días de práctica o por estrellas, cómo se calculan su estado y su progreso, y qué ve la niña al conseguirlos. (RF13)

## ADDED Requirements

### Requirement: Crear un reto con mensaje, límite opcional y vista previa
El panel de la familia SHALL permitir crear un reto por días de práctica (1 a 30) o por estrellas (1 a 500) con un mensaje obligatorio de hasta 140 caracteres y una fecha límite opcional no anterior a hoy. Antes de guardar SHALL mostrar una vista previa de lo que verá la niña. Un reto no válido SHALL NOT guardarse y SHALL indicar el error junto al campo. (RF13)

#### Scenario: Crear un reto de tres días
- **GIVEN** el adulto ha pasado la pregunta y abre «Retos» y «Nuevo reto»
- **WHEN** elige «días de práctica», objetivo 3, escribe «¡Tres días con Nubo!», ve la vista previa y pulsa «Guardar»
- **THEN** el reto aparece en la lista como activo con progreso «0 de 3 días»

#### Scenario: Reto no válido
- **WHEN** intenta guardar un reto sin mensaje, con objetivo 0 o con una fecha límite de ayer
- **THEN** no se guarda nada y cada campo erróneo muestra su error en texto

#### Scenario: Solo con la pregunta de adultos
- **WHEN** se abre `#/familia/retos` sin haber contestado la pregunta
- **THEN** se pide la multiplicación y no se muestra ningún reto

### Requirement: Un día de práctica avanza el reto una sola vez
En un reto por días, un día SHALL contar cuando una actividad se completó ese día local (la regla del calendario del panel), SHALL contar una sola vez aunque haya varias actividades ese día, y SHALL contar solo desde el día de creación del reto hasta su fecha límite, ambos inclusive. (RF13)

#### Scenario: Dos sesiones el mismo día
- **GIVEN** un reto de 3 días creado el lunes
- **WHEN** el lunes se completan dos actividades
- **THEN** el progreso es «1 de 3 días»

#### Scenario: Días distintos
- **WHEN** además se completa una actividad el martes y otra el miércoles
- **THEN** el progreso es «3 de 3 días» y el reto está conseguido

#### Scenario: Antes de crear el reto o tras el límite no cuenta
- **GIVEN** una actividad completada el domingo y un reto creado el lunes con límite el martes
- **THEN** el domingo no cuenta, y una actividad del miércoles tampoco

#### Scenario: Día local y cambio de hora
- **WHEN** una actividad se completa a las 23:30 locales en el día del cambio de hora
- **THEN** cuenta en ese día local, no en el siguiente

### Requirement: Un reto por estrellas mide las estrellas ganadas
En un reto por estrellas, el progreso SHALL ser la suma de las estrellas ganadas (movimientos positivos del libro de RF15) en los días desde la creación hasta la fecha límite. Gastar estrellas en el Camerino SHALL NOT reducir el progreso. (RF13)

#### Scenario: Estrellas ganadas desde la creación
- **GIVEN** un reto de 30 estrellas creado hoy y una actividad de hoy que da 25
- **THEN** el progreso es «25 de 30 estrellas» y las ganadas antes de hoy no cuentan

#### Scenario: Gastar no retrocede
- **WHEN** la niña compra un objeto de 10 estrellas
- **THEN** el progreso del reto no cambia

### Requirement: Estado derivado: activo, conseguido, vencido o cancelado
El estado de un reto SHALL derivarse de los datos y de la fecha de hoy: cancelado si se canceló; conseguido si el progreso alcanza el objetivo (y SHALL seguir conseguido después del límite); vencido si pasó la fecha límite sin conseguirse; activo en otro caso. Recargar o repetir un guardado SHALL dar el mismo estado. (RF13)

#### Scenario: Vence sin conseguirse
- **GIVEN** un reto de 3 días con límite el viernes y 2 días hechos
- **WHEN** hoy es sábado
- **THEN** el estado es «Vencido» y el progreso sigue siendo «2 de 3 días»

#### Scenario: Conseguido el último día
- **WHEN** el tercer día se completa una actividad el mismo día del límite
- **THEN** el estado es «Conseguido» y sigue siéndolo al día siguiente

### Requirement: Lista con fecha, texto, estado, progreso y acciones
La sección «Retos» SHALL listar cada reto con sus fechas, su texto, su estado (con icono y texto, no solo color), su progreso y las acciones «Editar» y «Cancelar» solo en los activos. Cancelar SHALL pedir confirmación y conservar el reto como «Cancelado». (RF13)

#### Scenario: Cancelar con confirmación
- **WHEN** el adulto pulsa «Cancelar» en un reto activo y confirma «Sí, cancelar»
- **THEN** el reto pasa a «Cancelado», sin acciones, y la niña ya no lo ve

#### Scenario: Editar un reto activo
- **WHEN** edita el mensaje y el objetivo de un reto activo y guarda
- **THEN** la lista muestra el texto y el progreso nuevos, y el reto sigue siendo el mismo (mismo id)

#### Scenario: Sin acciones en un reto conseguido
- **GIVEN** un reto conseguido, vencido o cancelado
- **THEN** la lista no ofrece «Editar» ni «Cancelar»

### Requirement: Celebración al conseguir un reto, sin estrellas extra
Al conseguir un reto, la niña SHALL ver y oír una celebración con el mensaje del reto en la pantalla de bienvenida o final, hasta que empiece una actividad. El reto SHALL NOT dar estrellas extra: el libro de estrellas no cambia. (RF13)

#### Scenario: La niña ve y oye la celebración
- **GIVEN** un reto de 1 día conseguido al terminar una actividad
- **WHEN** aparece la pantalla final
- **THEN** se ve «¡Lo conseguiste!» con el mensaje y, con voz disponible, se lee

#### Scenario: Una sola vez
- **WHEN** pulsa «Empezar» y vuelve a la bienvenida más tarde
- **THEN** la celebración ya no aparece

#### Scenario: No cambia el saldo
- **GIVEN** un reto recién conseguido
- **THEN** el saldo de estrellas es el mismo con el reto conseguido que sin él

### Requirement: La tarjeta «Para ti» no compite con «Empezar»
La bienvenida SHALL mostrar el reto activo y su progreso en una tarjeta compacta con altavoz, sin botones de acción propios, de modo que «Empezar» siga siendo la única decisión principal. La tarjeta SHALL NOT aparecer durante ejercicios, pausa ni diagnóstico, y no SHALL provocar desplazamiento ni solapar a la bailarina. (RF13)

#### Scenario: Reto activo en la bienvenida
- **GIVEN** un reto de 3 días con 1 día hecho
- **THEN** la bienvenida muestra una fila de 3 estrellas con 1 rellena y «Te faltan 2 días», con altavoz

#### Scenario: Maquetación
- **WHEN** hay un reto, un mensaje y una celebración a 1280×800 y 820×1180
- **THEN** no hay desplazamiento y la bailarina no queda tapada

### Requirement: Retos guardados en el dispositivo con migración sin pérdida
Los retos SHALL guardarse solo en IndexedDB del dispositivo, en la versión 5 que solo añade almacenes. Una base de la versión 4 SHALL abrirse sin perder sesiones, intentos, compras ni vestuario. Guardar dos veces el mismo reto SHALL dejar uno solo. (RF13)

#### Scenario: Migración desde la versión 4
- **GIVEN** una base v4 con práctica, compras y vestuario
- **WHEN** se abre con la versión actual
- **THEN** todo sigue ahí y existen los almacenes de retos y mensajes vacíos

#### Scenario: Recargar conserva el reto
- **WHEN** se crea un reto y se recarga la página
- **THEN** el reto sigue en la lista con el mismo estado
