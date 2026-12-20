# Design

## Context

Los intentos (`attempts`) y sesiones (`sessions`) ya están en IndexedDB. La adaptación (`deriveState`) y las estrellas (`buildLedger`) se derivan de ellos. El panel tiene secciones por hash (`#/familia/<sección>`), y el Camerino es una pantalla infantil diferida (`#/camerino`).

## Goals / Non-Goals

**Goals:** hitos explicables y deterministas; datos sin migración; celebración suave; recursos útiles escritos en castellano; materias extensibles.
**Non-Goals:** otras materias, retos, imprimir/compartir (ver proposal).

## Decisions

### D1. Los diplomas se derivan; no se guardan

Guardar diplomas crearía una segunda fuente de verdad. `earnedDiplomas(input)` es pura: mismos intentos y sesiones, mismo resultado, en cualquier orden. Id estable `<materia>/<tipo>:<valor>` (`matematicas/objetivo:counting-1`). «Registrado con fecha» = cada diploma lleva `earnedAt` (ISO) y `day` (día local) tomados del dato que cerró el hito, y `sessionId` de esa sesión. No hay almacén ni migración; la versión de IndexedDB no cambia (otro cambio puede añadir almacenes sin conflicto).

### D2. Hitos (propuesta provisional, `MILESTONES_RULE_V1`)

- `objetivo:<id>` (6): primera decisión `consolidate` del objetivo (4 o 5 aciertos al primer intento en una ronda de 5, regla vigente). Fecha: la de la decisión; sesión: la del último intento de la ronda.
- `actividades:1|5|10`: la n-ésima sesión de práctica con estado `completed`, por `completedAt` y luego id. Fecha: su cierre.
- `racha:3|7`: primera racha de días naturales seguidos con al menos una actividad completada (día local de `completedAt`, igual que `sessionDay` del calendario). Fecha: la del último día de la racha; sesión: la primera completada de ese día.

El avance hacia un pendiente: actividades completadas / n; racha actual (que termina hoy o ayer, con reloj inyectado) / n; los objetivos no tienen avance numérico (se ve en «Progreso»).

### D3. Materias

`SUBJECTS: Subject[]` con `{ id, name, objectives, milestones, resources }`. Matemáticas usa los objetivos de `adaptive-engine`. Los hitos de actividades y rachas se declaran por materia, pero hoy todas las sesiones son de Matemáticas, así que cuentan en ella. Una prueba comprueba la forma del registro (ids únicos, cada objetivo con recurso y con hito) y el componente de panel se prueba con un segundo registro de prueba inyectado.

### D4. Recursos

Texto original por objetivo (`qué practica`, `cómo ayudar en casa`, `qué observar`) y dos guías generales («Acompañar una actividad», «Cómo leer los estados y los diplomas»). Solo texto plano en castellano, sin enlaces ni medios.

### D5. Celebración

`ActivityScreen` muestra en la pantalla final los diplomas cuya `sessionId` es la de la actividad (idempotente: tras recargar se ven igual). La voz solo suena si la actividad se vio correr en esta carga (no al restaurar una terminada) y una vez por actividad, con `narrator.say` (respeta el interruptor). Se añade el prefijo `dp` al catálogo y una frase `dp-diploma-nuevo`. Sin animación nueva con movimiento reducido.

### D6. Galería y acceso

Ruta `#/diplomas`, capa diferida como el Camerino (pausa la actividad, mismo cielo). Acceso: botón redondo de 56 px con icono de diploma y contador, junto al enlace del Camerino en bienvenida y final; nunca durante ejercicio, pausa o diagnóstico. Galería: rejilla de dibujos; ganados a color; pendientes como siluetas discontinuas con «?» y etiqueta accesible.

### D7. Arte

`DiplomaArt` (SVG por código, tokens): rollo de pergamino con marco dorado, sello de cinta y un motivo: puntos agrupados (contar), dos grupos con balanza (comparar), grupos que se juntan (sumar), zapatilla (actividades) o fila de estrellas encendidas (racha). Niveles con una o dos estrellitas. Sin texto dentro.

### D8. Panel

Secciones `diplomas` y `recursos`; ruta `#/familia/<sección>/<materia>`; el selector de materia son enlaces con `aria-current`. `loadPanelData` ya devuelve intentos y sesiones, de donde salen los diplomas.

## Risks / Trade-offs

- Los umbrales son provisionales (revisión pedagógica). Como se derivan, cambiarlos recalcula sin migrar, pero un diploma ya celebrado podría desaparecer si la regla se endurece; se asume en esta fase.
- Con una sola materia, el selector no tiene alternativa real; se prueba con un registro de dos materias en Vitest.
- Una racha usa la fecha local del dispositivo; cambiar la zona horaria puede mover el día.

## Open Questions

- Revisión pedagógica de los hitos y de los textos de los recursos.
