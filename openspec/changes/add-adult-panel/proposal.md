# Proposal

## Why

La familia no tiene hoy ningún sitio donde ver cómo va la niña: el progreso, las decisiones de la adaptación y el diagnóstico están guardados y calculados, pero solo se ven desde las herramientas del navegador. RF10 pide desglosar la evolución por programa y competencia (diferenciando «sin evaluar» de «rendimiento bajo»); RF09 pide un calendario mensual y semanal con detalle diario; y RF01 pide proteger el acceso adulto para que la niña no entre sin querer.

## What Changes

- **Acceso adulto con pregunta**: un control discreto «Familia» en las pantallas de bienvenida y de pausa lleva al panel. Antes de verlo se contesta una multiplicación para adultos (p. ej. 7 × 8), distinta cada vez, en un campo numérico. Sin PIN ni contraseña. Una respuesta incorrecta da otra pregunta, sin bloqueo. Cualquier ruta directa al panel (`#/familia…`) también pregunta. Durante un ejercicio en curso no hay ningún control, y si se llega al panel por ruta directa la actividad se pausa y queda tapada hasta pasar la pregunta.
- **Progreso (RF10)**: objetivos agrupados por habilidad (contar, comparar, sumar) con estado «Sin evaluar», «En práctica», «Rendimiento bajo» o «Consolidado», distinguibles por icono y texto, no solo por color. Resumen «N de 6 objetivos consolidados» con su porcentaje. Por objetivo: respuestas, aciertos al primer intento, última práctica y última decisión con su motivo en castellano. Sección del diagnóstico inicial con su colocación explicada.
- **Calendario (RF09)**: vista mensual y vista semanal de lunes a domingo, hora local del dispositivo. Los días completados y pendientes se distinguen por icono y texto además del color. Al elegir un día se ve el programa («Matemáticas»), la duración activa, los intentos y los aciertos; un día sin sesiones muestra un estado vacío explícito.
- **Día pendiente** = día pasado o de hoy sin ninguna actividad completada. No hay todavía configuración de días (llegará con RF11); los días anteriores al primer uso no cuentan como pendientes.
- **Solo lectura, sin conexión**: el panel calcula todo desde los intentos y sesiones locales (IndexedDB), con la variante adulta sobria de los mismos tokens y tipografía; se carga de forma diferida para no engordar la carga inicial.
- **Rutas sin dependencias**: enrutado por `location.hash`; el `navigateFallback` de la PWA sigue sirviendo `index.html`.

### Fuera de alcance

- Editar nada desde el panel; repetir el diagnóstico (cambio futuro: por eso el panel solo lo muestra).
- Varios alumnos y perfiles (RF01–RF03; de RF01 solo se hace la protección del acceso adulto).
- Configuración de idioma, días de acceso, avisos (RF11), retos, mensajes, puntos, diplomas (RF13–RF16), tutor secundario (RF12).
- Exportar datos, copias de seguridad, backend o cuentas.
- Seguridad real del acceso: la pregunta evita que una niña de 5 años entre sin querer; no protege frente a un adulto curioso ni a quien conozca las herramientas del navegador.
- Cambios en ilustraciones, fondo, mascota o bailarina (cambio paralelo `add-circus-world`).

Cubre: **RF10**, **RF09** y la parte de **RF01** de proteger el acceso adulto («una ruta directa también la solicita»). Toca RF05/RF08 (se pausa la actividad al llegar al panel por ruta directa).

## Capabilities

### New Capabilities
- `adult-access`: entrada discreta al panel, pregunta de multiplicación, rutas directas y protección de la actividad en curso.
- `progress-panel`: progreso por habilidad y objetivo, estados distinguibles, detalle por objetivo y diagnóstico inicial.
- `practice-calendar`: calendario mensual y semanal de lunes a domingo, días completados y pendientes, y detalle diario.

### Modified Capabilities

Ninguna: `learning-progress` ya define los estados, el denominador y el detalle que se muestran; el panel solo los lee.

## Impact

- `apps/web`: nuevo directorio `family/` (pregunta, enrutado, selectores del calendario, vistas), carga diferida, enlace «Familia» en las bienvenidas y pausa, `suspended` en `useActivity`, `loadSessions` en los repositorios de práctica.
- Sin cambios en `packages/ui` ni en los motores; se reutilizan `deriveState`, `progressOf` y `objectiveName` de `adaptive-engine`.
- IndexedDB sin cambios de esquema.
