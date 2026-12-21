# Design

## Context

Ver `proposal.md`. Hoy `Entry` monta la pantalla infantil (diagnóstico o práctica) y, por ruta, el panel adulto (`#/familia…`) y el Camerino (`#/camerino`) como capas diferidas; el árbol infantil sigue montado con `inert` y `useActivity` se suspende. Los «días hechos» ya se calculan con `progressInputOf` (misma regla que el calendario). El audio lo crea `ActivityScreen` (`createBrowserAudio`) y el interruptor de sonido es una preferencia del dispositivo (`nubo.sound`). La bailarina y Nubo ya aceptan atuendo por contexto (`OutfitProvider`).

## Goals / Non-Goals

**Goals:** una recompensa tranquila, hablada y acotada en tiempo; regla de acceso pura y configurable; sin datos nuevos fuera del dispositivo; sin tocar IndexedDB.
**Non-Goals:** buzón de dudas, ajustes de la familia, puntos, social (ver proposal).

## Decisions

### D1. Regla de acceso pura y configurable en código

`@nubo/world-engine` (sin React ni navegador, con prueba de independencia como `points-engine`):

```ts
interface WorldAccessConfig { requireActivity: boolean; days: readonly Weekday[] } // 0 = lunes … 6 = domingo
const DEFAULT_WORLD_ACCESS = { requireActivity: true, days: [0,1,2,3,4,5,6] };
worldAccess({ config, today, practiceDays, usedMs }) → { open: true } | { open: false; reason: 'day-closed' | 'needs-activity' | 'rested' }
```

Orden de motivos: día no permitido → falta la actividad de hoy → ya ha usado el tiempo del día. `today` es una clave de día local y `practiceDays` el conjunto de días con una actividad completada (los del calendario); el reloj se inyecta, nunca se lee dentro. El proveedor recibe `config` por propiedad (`Entry` → `WorldProvider`, con el valor por defecto); `add-family-settings` solo tendrá que guardar la configuración y pasarla. Se permite `requireActivity: false` para que el adulto pueda abrirlo siempre (la función lo soporta; ninguna pantalla lo ofrece aún).

### D2. Visita acotada: sesión, presupuesto del día y aviso

Constantes con nombre (pendientes de revisión pedagógica): `WORLD_SESSION_MS = 5 min`, `WORLD_DAILY_MS = 10 min`, `WORLD_WIND_DOWN_MS = 30 s`. Funciones puras: `visitLengthMs(usedMs) = min(SESSION, max(0, DAILY − usedMs))`; `visitState(startedAt, lengthMs, now) → { elapsedMs, remainingMs, phase: 'playing' | 'winding-down' | 'over' }` (con un reloj que retrocede el tiempo no corre hacia atrás: se acota a 0); `addUsage(usage, today, ms)` suma el tiempo de la visita (acotado a su duración) al día. El reloj es de pared: ocultar la pestaña no lo para, así que **no se puede alargar** una visita; al volver, si ya acabó, se ve la despedida. La pantalla comprueba cada segundo con la hora inyectada (`now`), sin acumular deriva.

### D3. Uso del día en `localStorage`, no en IndexedDB

El único dato nuevo es `{ day, usedMs }` del dispositivo. Guardarlo en IndexedDB obligaría a subir `DB_VERSION` (otro cambio en paralelo añade almacenes) por un contador que no se sincroniza ni se analiza. Se guarda en `localStorage` (clave `nubo.world.usage`), como la preferencia de sonido, detrás de un puerto `WorldUsageStore { load(), save() }` con versión en memoria si no hay `localStorage`. Un valor ilegible o de otro día cuenta como 0. Si se guarda en el servidor más adelante, el puerto lo permite. El tiempo se cobra una vez al terminar la visita (final natural o «Volver») y también al ocultar o cerrar la página (`pagehide`), de forma idempotente por visita.

### D4. Ruta, proveedor y enlaces

`#/mundo` se añade a `parseRoute` (`{ kind: 'world' }`) y `leaveFamily` sirve para salir. `WorldProvider` (en `Entry`, junto a los otros) lee de `loadHistory` los días con práctica (`progressInputOf`), el uso del día y calcula `access` con la regla; vuelve a leer al cambiar la dirección y al montarse un enlace. `WorldLink` aparece **solo en la bienvenida de práctica y en la pantalla de actividad completada** (nunca en ejercicio, pausa ni diagnóstico, como el Camerino). Cerrado, es un botón con `aria-disabled` y un candado (no depende solo del color) que al pulsarlo muestra y lee el motivo en un `role="status"`; abierto, es un enlace. En la dirección directa, la pantalla del mundo con acceso cerrado muestra el mismo mensaje y «Volver», nunca el juego; además la actividad en marcha se pausa como con el Camerino.

### D5. Pantalla del mundo: una columna sin desplazamiento

Capa a pantalla completa (`fixed inset-0 overflow-hidden`) con el mismo cielo y la misma pista de las otras pantallas infantiles. Cuadrícula de tres filas (cabecera, mensaje opcional, escenario). Cabecera: título, camino de estrellas (reutiliza `StarPath`), interruptor de sonido y «Volver». El escenario es una cuadrícula de tres columnas: Nubo | la bailarina grande sobre la pista | los tres objetos. La bailarina mide `min(50vh, 60vw)` de alto y se apoya sobre el anillo de la franja inferior (su pie a unos 2,5 vh del borde, que es donde está la pista); los lados quedan por encima de la franja. Nada se superpone: cada elemento es una celda de la cuadrícula. Los textos del mensaje (aviso, despedida, cerrado) ocupan la fila intermedia y el escenario se queda anclado abajo, de modo que aparecer o desaparecer no mueve a la bailarina.

### D6. Toques, poses y reacciones

La bailarina es un botón: cada toque pasa a la siguiente pose de una lista fija (`pirouette` → `celebrate` → `greet` → `encourage`, los estados que ya existen) y vuelve a `idle` a los 1,6 s; la voz la nombra («¡Una vuelta!», «¡Brazos arriba!», «¡Hola, hola!», «¡Una reverencia!»). Nubo es un botón que sube y baja con un movimiento suave (2,2 s) y brilla (`celebrate`, luego `greet`). Tambor, campana y globos son botones con un dibujo propio, un efecto de sonido sintetizado y una animación breve (apretarse, balancearse, subir). Cada toque devuelve a la vez algo que se ve y algo que se oye; no hay estados de error, puntuación, cuenta atrás de juego ni nada que se pueda «perder». Tocar rápido reinicia la reacción, no las acumula (`key` de la animación).

### D7. Sonido: voz y efectos del motor de audio

El mundo usa el `AudioRuntime` que recibe `Entry` (en tests) o crea uno propio, y la preferencia `nubo.sound`. Un toque en el interruptor la guarda y avisa a `ActivityScreen` con un evento de ventana (`nubo:sound`) para que su estado y el del mundo no se desincronicen. Frases nuevas con prefijo `wd` en el catálogo y `worldPhrase(...)`; tres efectos nuevos en `EFFECT_SPECS` (`drum`, `bell`, `pop`: pentatónica, senos y triángulos suaves, igual de bajos que los demás) y `Narrator.play(name)`, que respeta el interruptor. Cada toque corta la frase anterior (`stopped()`) antes de decir la nueva, para que no se acumulen. Al entrar se dice una vez la bienvenida («Este es tu rincón del circo. ¡Toca lo que quieras!»); al aviso, una frase corta; al final, la despedida. Salir o ocultar la página corta cualquier lectura.

### D8. Movimiento reducido

La bailarina y Nubo ya se quedan en posturas quietas con `prefers-reduced-motion`. Los objetos y Nubo sustituyen subir, balancearse y apretarse por un halo que aparece y se desvanece en 0,4 s (`opacity`), sin desplazamiento. No hay destellos en movimiento.

### D9. Arte

`WorldArt.tsx` en `packages/ui/src/assets`: tambor de circo a rayas (dos aros y dos baquetas), campana de latón con asa y badajo y tres globos con cuerda. Con `ArtPart`/`ArtLine`, solo tokens (`circus-berry`, `circus-cream`, `gold`, `gold-deep`, `magic`, `dusk-3`, `mint`, `sky`, `star`, `snow`, `ink`), sin colores sueltos. El arte de la bailarina y de Nubo no se toca. Se registra en `assets/REGISTRO.md`.

### D10. Peso y carga diferida

`React.lazy(() => import('./world/World'))` como el Camerino: el mundo, su CSS y su arte van a un trozo aparte. `WorldProvider`/`WorldLink` son pequeños y entran en la carga inicial junto con `@nubo/world-engine` (unos cientos de bytes). Se comprueba con `scripts/check-bundle-size.mjs`.

## Risks / Trade-offs

- La duración es provisional; está en constantes con nombre y en el informe final se marca para revisión.
- El contador de uso en `localStorage` es del dispositivo (no del alumno): con varios alumnos (RF01) habrá que moverlo a su perfil. Un adulto puede borrar el contador borrando los datos del navegador: no es un control parental, solo una ayuda para no alargar la visita.
- El reloj de pared depende de la hora del dispositivo; si se cambia a mano se puede alargar. Aceptable: es un tope amable, no una medida de seguridad.
- La lectura en voz alta depende de la voz del dispositivo; sin ella el mundo sigue siendo jugable (los dibujos y los sonidos hablan por sí solos).
