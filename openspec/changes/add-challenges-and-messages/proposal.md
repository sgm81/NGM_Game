# Proposal

## Why

Hoy la familia puede ver lo que ha practicado la niña (RF09, RF10, RF15), pero no puede animarla. RF13 pide que el adulto cree **retos** («practica 3 días», «consigue 50 estrellas») con un mensaje y una fecha límite opcional, y RF14 que programe **mensajes motivadores** con fecha de fin. Una niña de 5 años no lee con soltura: lo que ve debe ser grande, amable y **dicho en voz alta**, sin añadir una segunda decisión a la bienvenida (su única decisión es «Empezar»).

## What Changes

- **Retos (RF13)**. En el panel de la familia, sección nueva «Retos» (`#/familia/retos`), detrás de la pregunta para adultos. El adulto crea un reto de dos tipos: **por días de práctica** (de 1 a 30) o **por estrellas** (de 1 a 500, las del libro de RF15), con un **mensaje** (obligatorio, hasta 140 caracteres), una **fecha límite opcional** (último día en que cuenta, inclusive) y una **vista previa** de lo que verá la niña antes de guardar. La lista muestra de cada reto: fecha de inicio y de límite, texto, **estado** (activo, conseguido, vencido, cancelado), **progreso** («2 de 3 días») y las **acciones** editar y cancelar (solo en los activos).
- **Un día de práctica cuenta una sola vez**. Se reutiliza la regla del calendario del panel: un día cuenta cuando una actividad **se cerró (completó) ese día local**. Dos actividades el mismo día suman un solo día. Los días cuentan desde el día de creación del reto (inclusive) hasta la fecha límite (inclusive). En los retos por estrellas cuentan las **estrellas ganadas** (los movimientos positivos del libro) con día desde el de creación hasta el límite; gastar estrellas en el Camerino **no** hace retroceder el reto.
- **Estado y progreso se derivan**, no se guardan: salen de los retos guardados, las sesiones y los intentos con una función pura y un reloj inyectado. Solo se guarda lo que el adulto decide (el reto, su cancelación) y que la niña ya vio la celebración.
- **Al completar un reto**: la niña ve y oye una **celebración** («¡Lo conseguiste! …» con el mensaje del reto) en la bienvenida o en la pantalla final, una sola vez. **No se dan estrellas extra** (decisión provisional, ver abajo).
- **Mensajes motivadores (RF14)**. Sección «Mensajes» (`#/familia/mensajes`): el adulto escribe un mensaje (hasta 140 caracteres), elige desde qué día (por defecto hoy) y **hasta qué día** (obligatorio, inclusive, como mucho 1 año) y ve la vista previa. La lista muestra texto, vigencia, **estado** (programado, vigente, vencido, cancelado) y el **vencimiento**; se puede editar y cancelar lo que no ha vencido. La niña ve el mensaje **mientras está vigente** (un solo mensaje a la vez: el más reciente) y deja de verlo al vencer o cancelarse.
- **Lo que ve la niña**: una tarjeta compacta «Para ti» sobre el panel de la bienvenida (y la celebración también en la pantalla final), con una estrella grande, el texto y un **botón de altavoz grande** para oírlo. Con sonido activado y voz disponible se lee **una vez** al aparecer (si el navegador lo permite) con la voz de `audio-engine`; **«Empezar» la corta** y sigue siendo el único botón principal. Durante ejercicios, pausa y diagnóstico no aparece nada.
- **Datos**: IndexedDB pasa a la versión 5 con dos almacenes nuevos (`challenges`, `messages`); lo guardado antes no se toca (migración probada con datos de la v4).
- **Módulo puro `@nubo/challenges-engine`**: validación, estado, progreso y vigencia sin React ni IndexedDB.

### Decisiones pendientes de revisión pedagógica

- **Qué pasa al completar**: solo celebración, **sin estrellas extra**. Pagar estrellas por completar un reto mezclaría dos sistemas de recompensa (en un reto por estrellas, además, premiaría con lo que se mide) y puede desplazar la motivación interna. Si un especialista lo ve conveniente, el cambio es una constante y un tipo de movimiento nuevo en el libro.
- **Los límites** (30 días, 500 estrellas, 140 caracteres, 1 año) y que un reto se mida desde el día de creación son provisionales.
- **Qué mensajes puede escribir el adulto** (tono, presión por «no fallar») no lo valida la aplicación: el texto es libre y solo vive en el dispositivo.

### Fuera de alcance

- Varios alumnos (RF01–RF03), ajustes y horarios de práctica (RF11), diplomas por materia (RF16), buzón y entorno posterior (RF17), planes y cuentas (RF18).
- Notificaciones push o recordatorios fuera de la aplicación; sincronización con la nube (fase 2). Todo se guarda solo en el dispositivo.
- Estrellas por completar retos, rachas, insignias o clasificaciones.
- Grabaciones de voz del adulto: el mensaje se lee con la voz del dispositivo.
- Arte nuevo: se reutilizan la estrella, el altavoz y la identidad existentes (sin recursos nuevos que registrar).
- Cambios en el motor de actividad, ejercicios o sesión (cambio paralelo).

Cubre: **RF13**, **RF14**.

## Capabilities

### New Capabilities
- `challenges`: crear, editar y cancelar retos por días o por estrellas; estado y progreso derivados; celebración al completar; sección «Retos» del panel.
- `motivational-messages`: programar mensajes con vigencia; estado y vencimiento en el panel; mensaje vigente visible y hablado para la niña.

### Modified Capabilities

Ninguna. Los requisitos del panel (`adult-access`, `practice-calendar`) y de las estrellas (`points-ledger`) pertenecen a cambios aún sin archivar; este cambio solo **reutiliza** sus reglas y añade secciones.

## Impact

- Nuevo paquete `packages/challenges-engine` (puro).
- `packages/audio-engine`: frases nuevas (`messagePhrase`, `challengeDonePhrase`) y claves de catálogo para las partes fijas.
- `apps/web`: `storage` (v5, `ChallengesRepository`), `challenges/` (servicio, proveedor, formularios, tarjeta «Para ti»), secciones «Retos» y «Mensajes» en `family/`, cambios mínimos en `ActivityScreen` (tarjeta en bienvenida y pantalla final, cortar la lectura al empezar).
- IndexedDB: versión 5, solo añade almacenes.
