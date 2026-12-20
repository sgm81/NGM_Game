# Proposal

## Why

Nubo tiene que enamorar a un niño de 5 años y transmitir confianza a su familia. Hoy la pantalla es un banco de pruebas funcional, sin identidad propia. La plataforma debe vivir en un universo de magia y fantasía, con la calidez y el encanto de un cuento clásico, y ese universo tiene que existir antes de que lleguen los ejercicios reales (cambio `add-exercise-generators`), porque sus escenas se dibujarán con él.

## What Changes

- Crear un sistema de diseño compartido en `packages/ui`: tokens de color, tipografía, espaciado, radios, sombras y movimiento, y los componentes base (botón principal, botón secundario, tarjeta de opción, aviso, panel).
- Definir una paleta mágica con contraste comprobado automáticamente y una tipografía de licencia abierta, alojada en la propia app y muy legible para números.
- Crear la mascota original de Nubo (una nubecita mágica) con estados: saludo, espera, celebración, ánimo y descanso.
- Sustituir la barra de tiempo por un «camino de estrellas» que se ilumina con el tiempo activo transcurrido, conservando su semántica accesible.
- Rediseñar todas las pantallas actuales (inicio, ejercicio, corrección, pausa, página oculta, fin de actividad y avisos) con fondos ilustrados de fantasía.
- Hacer que la corrección sea mágica: un acierto se celebra con destellos y la mascota; un error recibe ánimo amable, nunca castigo.
- Respetar la preferencia de movimiento reducido del sistema.
- Registrar el origen y la licencia de cada recurso, y comprobar que la app no hace peticiones externas para cargar fuentes o imágenes.

**Cobertura RF:** no añade requisitos funcionales nuevos. Aplica la sección 1 de Requisitos-Smartick.md (contraste entre panel adulto y pantalla infantil, una sola decisión principal, identidad e ilustraciones originales) y el nivel de calidad (RF07: tacto y ratón, zonas de 44×44 px, foco visible, señales más allá del color).

**Fuera de alcance:**
- Escenas y objetos de los ejercicios: los dibuja `add-exercise-generators` con este sistema de diseño.
- Audio, voces y efectos de sonido.
- Panel adulto (todavía no existe); solo se definen sus tokens sobrios para usarlos cuando llegue.
- Ilustración profesional definitiva: este cambio entrega ilustraciones vectoriales propias con huecos sustituibles, para que un ilustrador las reemplace más adelante sin tocar el código.
- Manifiesto PWA, iconos de instalación y pantalla de carga del sistema.

## Capabilities

### New Capabilities
- `visual-identity`: aspecto y comportamiento visual de la plataforma: tokens de diseño, contraste, tipografía, mascota, fondos, barra de tiempo, corrección animada, movimiento reducido y originalidad y registro de los recursos.

### Modified Capabilities
Ninguna. `activity-session` y `session-recovery` no cambian su comportamiento; solo cambia su presentación.

## Impact

- Paquete nuevo `packages/ui` (tokens, componentes, mascota, fondos).
- `apps/web`: rediseño de `ActivityScreen` y de los estilos; se sustituye `styles.css` por el sistema de diseño.
- Dependencias nuevas: Tailwind CSS v4 (previsto en Stack-Nubo.md), Motion para React (previsto en Stack-Nubo.md) y la fuente Fredoka (licencia SIL OFL) alojada en la app.
- Las pruebas e2e existentes deben seguir pasando: se conservan los `data-testid` y los roles accesibles.
- Depende de: nada. Bloquea a: `add-exercise-generators`.
