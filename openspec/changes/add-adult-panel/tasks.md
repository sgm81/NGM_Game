# Tasks

## 1. Datos y selectores puros

- [ ] 1.1 Añadir `loadSessions()` a los repositorios de práctica (IndexedDB, memoria y `ResilientRepository`, que une las pendientes por id) según D4; verificar con `fake-indexeddb` y Vitest que devuelve las sesiones guardadas, que une una sesión pendiente en memoria y que no devuelve sesiones del diagnóstico
- [ ] 1.2 Crear `family/calendar.ts` (D5): `dayKey`, `summarizeDays`, `dayStatus`, `monthGrid`, `weekOf` y `formatDuration`; verificar con Vitest «La semana empieza en lunes», «Mes con relleno», «Límites de mes, de año y cambio de hora» (febrero bisiesto, diciembre→enero, 29-mar y 25-oct de 2026 en `Europe/Madrid` y una zona lejana), «Pendiente frente a completado», «Una actividad a medias no completa el día», «Varias actividades en el mismo día», «Zona horaria local» y que el diagnóstico no cuenta
- [ ] 1.3 Crear `family/progress-view.ts` (agrupa `progressOf` por habilidad, etiquetas de estado, formato de fecha local y colocaciones del diagnóstico) y `family/panel-data.ts` (`loadPanelData`); verificar con Vitest «Resumen con denominador», «Sin evaluar frente a bajo», «Objetivo sin práctica», «Con diagnóstico», «Sin diagnóstico» y que el resultado coincide con `deriveState` recalculado desde los intentos
- [ ] 1.4 Crear `family/gate.ts` (`createGateQuestion`, `checkGateAnswer`) y `family/route.ts` (`parseRoute`, `useRoute`); verificar con Vitest los rangos de factores, que no repite la pregunta anterior, que acepta solo enteros en cifras (vacío, letras y decimales fallan) y el análisis de rutas (`#/familia`, `#/familia/calendario`, hash desconocido)

## 2. Pantallas del panel

- [ ] 2.1 Crear `family/AdultGate` (pregunta con campo numérico, error y pregunta nueva, «Volver a Nubo») y `family/AdultArea` (capa a pantalla completa, desbloqueo solo en memoria, navegación Progreso/Calendario) según D2, D3 y D6; verificar con pruebas de componente «Una respuesta correcta abre el panel», «Una respuesta incorrecta no abre el panel», «Sin bloqueo», «Respuestas que no son un número entero» y «Volver desde la pregunta»
- [ ] 2.2 Crear `family/ProgressView` (tablas por habilidad, etiquetas de estado con icono y texto, detalle, diagnóstico y nota sobre umbrales); verificar con pruebas de componente que «Sin evaluar» y «Rendimiento bajo» tienen texto e icono distintos, el detalle y los textos explícitos de «sin práctica», y el aviso de diagnóstico ausente
- [ ] 2.3 Crear `family/CalendarView` (mes, semana, navegación, marcas con icono y texto, botones con nombre accesible, detalle en región `aria-live` y estado vacío); verificar con pruebas de componente el detalle de un día, el estado vacío y que cada día expone su estado en su nombre accesible

## 3. Integración con la vista infantil

- [ ] 3.1 Añadir `suspended` a `useActivity` (envía `PAUSE` al activarse), `Entry` con ruta, capa adulta diferida (`React.lazy`, D7) y árbol infantil `inert`, y el enlace «Familia» en la bienvenida y la pausa de práctica y diagnóstico (D3); verificar con Vitest «Control en la bienvenida y en la pausa», «Sin control durante un ejercicio», «Ruta directa durante un ejercicio» (tiempo activo intacto) y «Entrar y volver no deja rastro»

## 4. Recorridos y capturas

- [ ] 4.1 Añadir e2e con reloj pausado: la pregunta bloquea una respuesta mala y admite una buena; la ruta directa (y recargar) pregunta; salir y volver pregunta de nuevo; la ruta directa en pleno ejercicio pausa sin perder tiempo; terminar una actividad actualiza los objetivos trabajados en «Progreso»; «Sin evaluar» y «Rendimiento bajo» se distinguen; el calendario distingue día hecho y pendiente, muestra el detalle (programa, duración, intentos, aciertos) y el día sin sesiones; semana de lunes a domingo; funciona sin conexión; sin desbordamiento horizontal a 1280×800 y 820×1180
- [ ] 4.2 Añadir a las capturas de revisión visual la pregunta, «Progreso» y «Calendario» (mes y semana, con día seleccionado y día vacío) a 1280×800 y 820×1180; mirarlas, corregir lo que esté roto y repetir hasta que estén bien
- [ ] 4.3 Actualizar `Readme.md` (panel de la familia y la pregunta); verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` y que el bundle cumple `scripts/check-bundle-size.mjs`

## Workflow follow-up

- Sustituir «día pendiente» por los días configurados cuando llegue RF11 (ajustes).
- Repetir el diagnóstico desde el panel y varios alumnos serán cambios aparte.
- Archivar después de que este cambio se fusione.
