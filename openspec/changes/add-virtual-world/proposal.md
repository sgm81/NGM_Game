# Proposal

## Why

RF17 pide un entorno que la niña pueda visitar **después** de practicar. Hoy practicar termina en una pantalla final y nada más: no hay un sitio al que ir a jugar un rato con lo que ya es suyo (la bailarina, Nubo y lo que ha comprado en el Camerino). Un espacio pequeño, tranquilo y con final propio refuerza el hábito de practicar sin convertirse en una distracción ni en tiempo de pantalla sin límite.

## What Changes

- **El rincón del circo** (mundo virtual): una pantalla infantil nueva, `#/mundo`, con la carpa del circo, la bailarina grande sobre la pista y Nubo. Todo son **toques sencillos y habladas**, sin leer y sin puntos:
  - tocar a la bailarina la hace bailar una pose (vuelta, brazos arriba, saludo, reverencia) y la voz la nombra;
  - tocar a Nubo lo hace flotar y brillar;
  - tres objetos de circo (tambor, campana y globos) suenan y se animan con un movimiento suave.
  La bailarina y Nubo llevan lo que la niña ha equipado en el Camerino. Sin anuncios, sin compras, sin enlaces externos, sin formularios y sin estrellas nuevas: no se gana ni se gasta nada.
- **Acceso solo tras practicar**: el mundo se abre cuando hay una actividad completada **hoy** (día local). Hay un acceso en la pantalla de actividad completada y en la bienvenida de los días con una actividad hecha. Antes de practicar el acceso se ve cerrado, con un mensaje amable y hablado, y la dirección directa tampoco entra.
- **Regla de acceso configurable en código**: una función pura `worldAccess(config, hoy, díasConPráctica, uso)` y una configuración `WorldAccessConfig` (`requireActivity`, `days`) con un valor por defecto (todos los días, tras la actividad). No hay pantalla de ajustes: el cambio futuro `add-family-settings` podrá guardar y leer esa configuración para ofrecer «días de acceso al mundo virtual» al adulto (RF11).
- **Visita corta y con final**: una visita dura como máximo **5 minutos** y el mundo ofrece como máximo **10 minutos al día**. El tiempo se ve como un camino de estrellas; en los últimos 30 s Nubo se adormece; al llegar al final hay una **despedida hablada** y un único botón «Volver». No se puede prolongar (ocultar la pestaña no para el reloj). Salir antes con «Volver» siempre es posible y gasta solo el tiempo usado.
- **Sonido**: la voz es la del motor de audio y respeta el interruptor de sonido (que también está en el mundo); nuevos efectos sintetizados suaves (tambor, campana, pop). Sin voz o sin sonido todo funciona igual.
- **Movimiento reducido**: las poses son posturas quietas, Nubo y los objetos responden con un fundido breve de un halo, sin desplazamientos.
- **Carga**: el mundo es un trozo de código aparte (como el Camerino y el panel), fuera de la carga inicial.
- **Arte original** en SVG por código con tokens (tambor, campana y globos), registrado en `assets/REGISTRO.md`.
- **Datos**: nada sale del dispositivo. El único dato nuevo es el tiempo usado hoy (`día` + `ms`), un contador pequeño en `localStorage` del dispositivo; **no se toca IndexedDB** (sin subir la versión), para no chocar con otros cambios que añaden almacenes.
- **Módulo puro `@nubo/world-engine`**: regla de acceso, límites de la visita y gasto del día, sin React ni navegador.

### Duración: pendiente de revisión pedagógica

Los 5 minutos por visita, los 10 minutos al día y los 30 s de aviso son una decisión de producto provisional. Un especialista debe revisarlos (por ejemplo, si el tiempo de pantalla de recompensa debe ser menor o ligado a la duración de la actividad). Viven en constantes con nombre de un solo sitio.

### Fuera de alcance

- **El buzón de dudas moderado** de RF17 (necesita servidor, permiso del adulto y un punto disponible): llegará con la sincronización en la nube (fase 2). Este cambio no deja ninguna entrada para escribir ni enviar nada.
- La pantalla de ajustes de la familia y «días de acceso al mundo virtual» en la UI (RF11, cambio futuro `add-family-settings`): solo queda la regla configurable en código.
- Pozo, Club Social y cualquier función social o multijugador.
- Ganar o gastar estrellas en el mundo, objetos nuevos que comprar, misiones, puntuaciones o rachas.
- Música de fondo y audios grabados; nuevos personajes.
- Varios alumnos (RF01): el contador de uso es del dispositivo.
- Cambios en el motor de actividad, en los generadores o en el motor adaptativo.

Cubre: **RF17** (la parte del entorno posterior a la práctica, en el dispositivo) y deja preparada la regla para **RF11** («días de acceso al mundo virtual»). También RF07 (táctil, voz y calidad visual).

## Capabilities

### New Capabilities
- `virtual-world`: acceso tras practicar y regla configurable, visita corta con final natural, juego con toques, voz y movimiento reducido, privacidad y carga.

### Modified Capabilities
- `spoken-prompts`: «Interruptor de sonido» también está disponible en el mundo virtual.

## Impact

- Nuevo paquete `packages/world-engine` (puro).
- `packages/audio-engine`: prefijo `wd` de claves, frases del mundo, tres efectos nuevos y `Narrator.play`.
- `packages/ui`: `assets/WorldArt.tsx` (tambor, campana y globos), exportaciones; `assets/REGISTRO.md`.
- `apps/web`: ruta `#/mundo`, `world/` (proveedor, enlace, pantalla diferida, almacén del uso, textos), cambios mínimos en `Entry`, `ActivityScreen` (solo el enlace en bienvenida y final), `sound-preference` y `route`.
- Sin cambios en IndexedDB.
