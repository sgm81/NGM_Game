# Design

## Context

Ver `proposal.md`. Hoy `App` monta `Entry`, que decide entre diagnóstico y práctica. Los intentos de práctica y las sesiones están en IndexedDB (`attempts`, `sessions`), el diagnóstico en `assessment-*`, y `deriveState(intentos, { assessment })` ya calcula estados, decisiones (incluidas las de colocación, `outcome: 'place'`) y `progressOf` el resumen. No hay enrutado ni forma de listar las sesiones.

## Goals / Non-Goals

**Goals:** panel de solo lectura correcto, accesible y sin conexión; selectores puros y probados; la actividad en curso nunca se pierde ni corre mientras el panel está abierto.
**Non-Goals:** seguridad real, configuración, multiusuario (ver proposal).

## Decisions

### D1. Enrutado por hash, sin dependencias

`#/familia` (y `#/familia/progreso`, `#/familia/calendario`). `parseRoute(hash)` es pura y `useRoute()` usa `useSyncExternalStore` sobre `hashchange`. Cualquier hash que empiece por `#/familia` es ruta del panel; lo demás es la vista infantil. Un hash no cambia el documento, así que el `navigateFallback` de la PWA y el despliegue en subruta siguen valiendo, y recargar `#/familia` carga la misma app.

### D2. Pregunta para adultos

`createGateQuestion(random, anterior?)` es pura (recibe un generador): factores a ∈ 3..9 y b ∈ 6..9, y nunca repite la pregunta anterior. `checkGateAnswer(question, texto)` acepta solo un entero escrito en cifras igual al producto (ignora espacios). La pantalla usa `<input type="number" inputmode="numeric">` con etiqueta visible «¿Cuánto es 7 × 8?», se envía con Intro o botón; si falla, muestra «Esa no es. Prueba con esta:» y una pregunta nueva (sin bloqueo ni contador). El estado «desbloqueado» vive solo en el estado de React del área adulta: salir del panel, recargar o entrar por otra ruta vuelve a preguntar. No se guarda nada en almacenamiento. Se usa `Math.random`: es fricción, no criptografía (la regla de semilla es de los ejercicios).

### D3. El árbol infantil sigue montado y se pausa

El área adulta se dibuja como capa a pantalla completa (`fixed inset-0`, fondo liso) por encima del árbol infantil, que queda con `inert` y `aria-hidden`. Desmontarlo perdería el estado de la máquina de actividad. `useActivity` recibe `suspended`; al pasar a `true` envía `PAUSE` (la máquina lo ignora si no está en marcha), de modo que el reloj activo se detiene aunque se llegue por una ruta escrita a mano en pleno ejercicio. Al volver, la niña ve la pantalla de pausa. El enlace «Familia» solo existe en la bienvenida y en la pausa de práctica y del diagnóstico, nunca en un ejercicio.

### D4. Lectura de datos

Los repositorios de práctica ganan `loadSessions()` (IndexedDB: `getAll('sessions')`; memoria: la sesión guardada; `ResilientRepository`: las guardadas más la pendiente en memoria, por id). `loadPanelData(storage, now)` lee intentos y sesiones de práctica y las respuestas del diagnóstico completado (`loadCompletedAssessment`), y devuelve `deriveState(...)`, el `Progress`, las decisiones de colocación y los datos del calendario. Se calcula desde los intentos, igual que la adaptación, así que no depende del progreso guardado y coincide con él (RF10). Se recarga cada vez que se abre el panel.

### D5. Selectores del calendario puros, en hora local

Módulo `calendar.ts`, sin React ni IndexedDB:
- `dayKey(date)`: `AAAA-MM-DD` con los componentes locales.
- Día de una sesión: `completedAt ?? updatedAt`; día de un intento: el de su sesión si se conoce, o el de `submittedAt`.
- `summarizeDays(sesiones, intentos)` → mapa por `dayKey` con `{ completedSessions, activeMs, attempts, hits }`. Aciertos = `result === 'correct' && firstTryUnaided`.
- `dayStatus(key, hoy, primerDía, resumen)`: `completed` (alguna sesión completada), `pending` (día ≤ hoy, ≥ primer día de uso y sin completada), `future`, `before-start` (anterior al primer uso, sin marca). Con datos vacíos el primer día es hoy.
- `monthGrid(año, mes)`: filas de 7 días de lunes a domingo con los días de relleno de los meses vecinos marcados; `weekOf(fecha)`: lunes a domingo. La aritmética de días usa `new Date(a, m, d + n)` (componentes), no sumar milisegundos, para que el cambio de hora no desplace ni repita un día. Lunes = `(getDay() + 6) % 7 === 0`.

Se prueban con Vitest en `Europe/Madrid` (cambios de hora de marzo y octubre), en una zona lejana y en límites de mes y año (febrero bisiesto, diciembre→enero).

### D6. Vistas accesibles y sobrias

Variante `adult` de `Panel`, fondo liso de los tokens (`mist`/`parchment`), misma tipografía. Progreso: una `<table>` por habilidad con `<caption>`, `<th scope>`; el estado es una etiqueta con icono y texto («◌ Sin evaluar», «◐ En práctica», «▼ Rendimiento bajo», «★ Consolidado») y borde de distinto trazo: «sin evaluar» es discontinuo y gris, «bajo» sólido con triángulo; nunca comparten forma. Calendario: mes como `<table>` (`<th abbr>` lunes…domingo), cada día un `<button>` con `aria-label` completo («lunes 5 de enero, completado») y `aria-pressed`, `aria-current="date"` en hoy; marca visible con icono y palabra («✓ Hecho», «○ Pendiente»); semana como `<ol>` de siete botones; detalle en una región `aria-live="polite"`. Botones de al menos 44×44 px, foco visible del sistema. Todos los textos en `family/strings.ts` (no se toca `strings.ts` para no chocar con otros cambios).

### D7. Carga diferida

`React.lazy(() => import('./family/AdultArea'))` con `Suspense`; el trozo entra en el precaché de Workbox (`**/*.js`) y funciona sin conexión. La carga inicial que mide `check-bundle-size.mjs` no crece más que el enlace y el enrutado.

## Risks / Trade-offs

- La pregunta es débil: asumido, documentado en el proposal.
- El día de una sesión que cruza la medianoche es el de su cierre: simple y estable; se anota.
- «Pendiente» sin configuración de días marca todos los días desde el primer uso; cuando llegue RF11 se sustituirá por los días configurados.
- Revisión pedagógica pendiente de los umbrales: el panel lo indica en una nota.
