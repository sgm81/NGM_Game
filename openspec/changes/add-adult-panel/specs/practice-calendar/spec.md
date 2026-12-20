# practice-calendar Specification

## Purpose

Permite a la familia ver qué días practicó la niña, en vista mensual y semanal de lunes a domingo, y consultar el detalle de cada día.

## ADDED Requirements

### Requirement: Vistas mensual y semanal
La sección «Calendario» SHALL ofrecer una vista mensual y una vista semanal, ambas con la semana de lunes a domingo y en la hora local del dispositivo, con navegación al mes o semana anterior y siguiente y al día de hoy. (RF09)

#### Scenario: La semana empieza en lunes
- **WHEN** se abre la vista semanal de un miércoles
- **THEN** se muestran siete días de lunes a domingo que incluyen ese miércoles

#### Scenario: Mes con relleno
- **WHEN** se abre un mes que no empieza en lunes
- **THEN** las primeras celdas son los últimos días del mes anterior, marcados como de otro mes, y las filas son siempre de lunes a domingo

#### Scenario: Límites de mes, de año y cambio de hora
- **WHEN** se navega por febrero de un año bisiesto, de diciembre a enero o por el día en que cambia la hora
- **THEN** cada día aparece una sola vez y en su semana correcta

### Requirement: Día completado y día pendiente
Un día SHALL estar «completado» si tiene al menos una actividad completada y «pendiente» si es hoy o anterior, no es anterior al primer día de uso y no tiene ninguna actividad completada. Los días futuros y los anteriores al primer uso NO SHALL marcarse como pendientes. Completado y pendiente SHALL distinguirse por icono y texto además del color, y cada día SHALL tener un nombre accesible que incluya su estado. (RF09)

#### Scenario: Pendiente frente a completado
- **GIVEN** una actividad completada el lunes y ninguna el martes, y hoy es miércoles
- **WHEN** se abre el calendario
- **THEN** el lunes aparece «Hecho» con su icono, y el martes y el miércoles «Pendiente» con otro icono

#### Scenario: Una actividad a medias no completa el día
- **GIVEN** un día con respuestas pero sin actividad completada
- **THEN** el día es pendiente y su detalle muestra esas respuestas

### Requirement: Detalle del día
Al seleccionar un día SHALL mostrarse su programa («Matemáticas»), la duración activa total, los intentos y los aciertos de ese día. Un día sin sesiones SHALL mostrar un estado vacío explícito que indique que ese día no hubo sesiones. (RF09)

#### Scenario: Día con una actividad
- **GIVEN** una actividad completada de 10:00 de tiempo activo con 12 intentos y 9 aciertos
- **WHEN** se selecciona ese día
- **THEN** se ve «Matemáticas», 10 min de duración activa, 12 intentos y 9 aciertos

#### Scenario: Día sin sesiones
- **WHEN** se selecciona un día sin sesiones
- **THEN** se muestra «Ese día no hubo sesiones» y ninguna cifra inventada

#### Scenario: Varias actividades en el mismo día
- **GIVEN** dos actividades el mismo día
- **WHEN** se selecciona ese día
- **THEN** la duración, los intentos y los aciertos son la suma de ambas y el día cuenta como completado una vez

### Requirement: Día de cada sesión
Cada sesión SHALL contarse en el día local de su cierre (o de su última actualización si no está cerrada) y cada intento en el día de su sesión, o en el de su envío si la sesión no se conoce. Las respuestas del diagnóstico inicial NO SHALL contarse en el calendario de práctica. (RF09)

#### Scenario: Zona horaria local
- **GIVEN** una sesión cerrada a las 23:30 UTC en un dispositivo con hora de Madrid
- **THEN** cuenta en el día local siguiente
