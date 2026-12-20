# Design

## Context

Ver `proposal.md`. El panel adulto (`family/`) ya tiene tres secciones y la pregunta de entrada; el calendario define cuándo cuenta un día (`sessionDay`, `summarizeDays`: una actividad completada ese día local); `points-engine` deriva las estrellas (`earnedMovements`, `buildLedger`) de intentos y sesiones. IndexedDB está en la versión 4. La bienvenida tiene una sola decisión («Empezar») y `audio-engine` lee frases (`Phrase` = segmentos con texto) con la voz del dispositivo.

## Goals / Non-Goals

**Goals:** reglas puras e idempotentes con reloj inyectado; un día cuenta una vez; lo que ve la niña es grande, hablado y no añade decisiones; datos migrados sin pérdida.
**Non-Goals:** ver `proposal.md` (varios alumnos, push, estrellas extra, arte nuevo).

## Decisions

### D1. Módulo puro `@nubo/challenges-engine`

Sin React, DOM ni IndexedDB (prueba de independencia como `points-engine`; solo depende de `shared-types` si hace falta, en la práctica de nada). Contiene tipos, límites, validación, estado/progreso y vigencia. No importa `points-engine` ni el calendario: recibe los datos ya reducidos por la aplicación (D3), así que no duplica reglas y se prueba con datos sueltos.

```ts
type DayKey = string; // AAAA-MM-DD local
interface Challenge { id; learnerId; kind: 'days' | 'stars'; target: number; message: string;
  startDay: DayKey; deadline: DayKey | null; createdAt: string; updatedAt: string;
  cancelledAt: string | null; celebratedAt: string | null }
interface Message { id; learnerId; text: string; startDay: DayKey; endDay: DayKey;
  createdAt: string; updatedAt: string; cancelledAt: string | null }
```

Límites en constantes con nombre en un solo sitio, marcadas «pendiente de revisión»: `MAX_TEXT = 140`, `MAX_DAYS_TARGET = 30`, `MAX_STARS_TARGET = 500`, `MAX_MESSAGE_SPAN_DAYS = 366`.

### D2. Qué cuenta y cuándo (días locales, reloj inyectado)

El día es siempre **local** y se manipula con los componentes de la fecha (como `calendar.ts`; las funciones de día se reutilizan en la aplicación y el motor trae las mínimas, `addDays` y comparación de cadenas `AAAA-MM-DD`, que ordenan bien). Un **día de práctica** es un día con al menos una actividad completada (regla del calendario: el día de `completedAt`). Para un reto por días, `practiceDays` es un **conjunto**: dos actividades el mismo día son un elemento. Progreso = número de días del conjunto con `startDay ≤ día ≤ min(deadline, hoy)`. Para un reto por estrellas, la aplicación pasa `starsByDay: Map<día, estrellas ganadas>` (solo movimientos con `delta > 0`; gastar no resta) y el progreso es la suma en el mismo intervalo. `progress` se limita a `target` al mostrarlo.

Estado (`challengeStatus(challenge, input, today)`), por este orden:
1. `cancelled` si `cancelledAt` no es nulo.
2. `completed` si el progreso alcanza el objetivo; incluye `completedDay`, el primer día en que se alcanzó (se calcula recorriendo los días en orden). Un reto conseguido no «vence» después.
3. `expired` si hay fecha límite y `hoy > deadline`.
4. `active`.

Todo se **deriva**: nada de «conseguido» o «vencido» se guarda, así que recargar, repetir un guardado o abrir el panel otro día da lo mismo. Si el adulto edita un reto activo cambiando el objetivo, el estado se recalcula.

### D3. De los datos guardados al motor (en la aplicación)

`challenges/inputs.ts`: `practiceDaysOf(sessions, attempts)` usa `summarizeDays` del calendario y se queda con los días de `completedSessions > 0` (la misma definición que «Hecho» del calendario); `starsByDayOf(attempts, sessions)` usa `earnedMovements` de `points-engine` y agrupa por `day` los de `delta > 0`. Una sola función `loadChallengesData(storage)` lee retos, mensajes, sesiones e intentos; la usan el panel y la bienvenida, de modo que ambos coinciden.

### D4. Edición y cancelación

Solo se **edita** un reto o mensaje **activo/no vencido y no cancelado**: texto, objetivo, fecha límite/fin (el tipo del reto no se cambia: se cancela y se crea otro). `startDay` no cambia (el reto mide desde su día de creación). **Cancelar** pide una confirmación en el propio panel («¿Cancelar este reto?», con «Sí, cancelar» y «No») y guarda `cancelledAt`; un reto cancelado se queda en la lista con estado «Cancelado» (historial) y no se vuelve a activar. No se borra nada. Las acciones del panel son idempotentes por id (guardar dos veces el mismo reto lo deja igual).

### D5. Validación

`validateChallengeDraft(draft, today)` y `validateMessageDraft(draft, today)` devuelven `{ ok: true, value } | { ok: false, errors: Record<campo, código> }`. Texto: se recorta, 1–140 caracteres tras recortar, sin saltos de línea (se normalizan a espacios). Objetivo: entero en rango. Fecha límite de reto: opcional, `AAAA-MM-DD` válida y `≥ hoy` (al crear; al editar se acepta la fecha que ya tenía si no cambia). Mensaje: `endDay` obligatoria, `startDay ≤ endDay`, `endDay ≥ hoy` y como mucho 366 días de duración. Los errores se muestran junto al campo, en texto y no solo en color, con `aria-invalid` y descripción. Los textos de error viven en `challenges/strings.ts`.

### D6. Mensaje: estado y vigencia

`messageStatus(message, today)`: `cancelled` si hay `cancelledAt`; `upcoming` («Programado») si `today < startDay`; `active` («Vigente») si `startDay ≤ today ≤ endDay`; `expired` («Vencido») si `today > endDay`. El vencimiento mostrado es `endDay`, y «Vigente hasta el …» es inclusivo: el último día se ve entero. La niña ve el mensaje vigente más reciente (`createdAt` desc, id desc para empatar): `currentMessage(messages, today)`. Se evalúa con el reloj inyectado (`now`) cada vez que se muestra la bienvenida; no hay temporizadores, así que un mensaje que vence a medianoche deja de verse al volver a la bienvenida.

### D7. Almacenamiento: versión 5, solo añade almacenes

`challenges` (clave `id`, índice `by-learner`) y `messages` (clave `id`, índice `by-learner`). La migración solo crea almacenes: nada guardado se lee, mueve ni cambia. `ChallengesRepository` (IndexedDB y memoria): `loadChallenges`, `saveChallenge` (put por id: idempotente), `loadMessages`, `saveMessage`. `StorageHandle.challenges?` (como `wardrobe?`): sin él, los tests usan una memoria privada. Prueba de migración: base v4 con sesiones, intentos, compras y vestuario se abre en v5 sin perder nada, y un reto guardado sobrevive a una segunda apertura.

### D8. Rutas y panel

`Section` gana `'retos'` y `'mensajes'`; el panel vuelve a leer los datos al guardar, y la pantalla infantil (que sigue montada debajo) al cambiar el hash (`#/familia/retos`, `#/familia/mensajes`); las rutas directas siguen pasando por la pregunta para adultos (el componente `AdultArea` ya lo exige). `AdultArea` carga `loadChallengesData` (junto a `loadPanelData`) y pinta `ChallengesView` y `MessagesView`, **cargadas de forma diferida** dentro del chunk del panel. Cada vista: botón «Nuevo reto» / «Nuevo mensaje» que abre un formulario en la misma vista (no un modal: sin trampas de foco), con **vista previa** en directo a la derecha o debajo, y la lista de elementos. Cada elemento de la lista muestra: fecha (inicio y límite o fin, con día de la semana), texto, estado con **icono y texto**, progreso (retos: «2 de 3 días» con barra y `role="progressbar"`) y botones «Editar» y «Cancelar» (≥ 44×44 px). Orden: activos y vigentes primero, luego programados, luego conseguidos/vencidos/cancelados, cada grupo del más reciente al más antiguo. Tras guardar, el panel recarga sus datos.

### D9. Lo que ve la niña: una tarjeta «Para ti»

`ForYou` (en `challenges/`) es **una sola tarjeta compacta** encima del panel de bienvenida (la vista previa del adulto usa el mismo componente de fila, `ForYouRow`), con como mucho dos filas por orden de prioridad: celebración de un reto conseguido y no visto, mensaje vigente, reto activo con su progreso (una fila de estrellas rellenas/vacías para los días, o una barra de estrellas para los retos por estrellas, y el texto «Te faltan 2 días» / «Te faltan 12 estrellas»). Cada fila: icono de estrella grande, texto corto (máx. 2 líneas con `line-clamp`) y un **botón de altavoz de 64 px** que lo lee. La tarjeta no tiene otro botón: no compite con «Empezar» (el único `MagicButton` principal). No aparece durante ejercicios, pausa, diagnóstico ni carga. En la pantalla final solo se muestra la fila de **celebración** (el momento en que se consigue el reto), sin las demás.

**Voz**: `audio-engine` gana `messagePhrase(text)` (un segmento libre `msg-libre`, el texto del adulto tal cual) y `challengeDonePhrase(message)` («¡Lo conseguiste!» + mensaje, con claves de catálogo para la parte fija: `ch-lo-conseguiste`). Con sonido activo y voz disponible, la tarjeta pide una lectura **una sola vez** por aparición (`narrator.say`); los navegadores pueden bloquearla antes del primer toque, por eso el altavoz siempre está. Al pulsar «Empezar» se llama a `narrator.stopped()` antes de `unlock()` para que la lectura no retrase la pregunta del ejercicio. Con el sonido desactivado o sin voz, el altavoz no se muestra y el texto se sigue viendo.

**Marcar la celebración como vista**: al pulsar «Empezar» (`acknowledge`) se guarda `celebratedAt` en los retos conseguidos que la niña ya vio. Si nunca llega a pulsarlo, se vuelve a ver: nunca se pierde.

### D10. Sin estrellas extra al completar

La celebración es solo mensaje y sonido; el libro de estrellas no cambia. Razones en `proposal.md`. Si la revisión pedagógica decide pagar estrellas, se añade un tipo de movimiento `challenge` al libro con id estable `ch:<id>` y un valor en `rules.ts`; la derivación ya es idempotente. No se hace aquí.

### D11. Peso y pruebas de maquetación

El motor es pequeñísimo; las vistas del panel van dentro del chunk diferido del panel y la tarjeta «Para ti» es mínima (reutiliza `StarShape`, `SpeakerButton` y `Panel`). Se comprueba con `check-bundle-size.mjs`. Las pruebas e2e verifican que con tarjeta (mensaje + reto) y con celebración no hay desplazamiento ni solapamiento con la bailarina a 1280×800 y 820×1180.

## Risks / Trade-offs

- **Texto libre en la voz del dispositivo**: la pronunciación depende de la voz instalada; no se garantiza. El texto siempre está visible.
- **Reto medido desde el día de creación**: practicar antes de crearlo no cuenta; es lo esperado («a partir de hoy») pero puede sorprender. El formulario lo dice.
- **Reloj del dispositivo**: si el adulto cambia la fecha del dispositivo, vigencias y días cambian con ella; no hay servidor que lo contraste (fase 1).
- **Una tarjeta, dos filas**: si hay celebración, mensaje y reto a la vez, el reto activo espera (se ve en cuanto se vea la celebración, que desaparece al empezar).
- Los datos viven solo en el dispositivo: se pierden si se borran los datos del navegador, como el resto.

## Open Questions

- Revisión pedagógica: ¿estrellas extra al completar?, límites y tono (pendiente; no bloquea).
