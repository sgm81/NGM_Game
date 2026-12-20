# Proposal

## Why

La niña revisó el mundo de la bailarina y pidió dos cosas: que el fondo de toda la aplicación se parezca más a un circo y que la nube Nubo también sea parte del mundo de la bailarina. Además, la revisión dejó dos dibujos poco claros: la zapatilla de ballet (las cintas parecen orejas) y las bailarinas pequeñas para contar (sus brazos ovalados parecen un aro).

## What Changes

- **Fondo de circo en todas las pantallas**: la carpa original (lona a rayas que sale de lo alto, guirnaldas de banderines, luces cálidas de feria) sustituye al cielo del atardecer con islas flotantes. En la franja inferior reservada hay una **pista de circo** redonda (borde a rayas, arena) donde baila la bailarina acompañante, en lugar de la isla central.
- **Nubo, nube bailarina**: la misma nube con un tutú pequeño, un lazo y toques de ballet en sus cinco estados (saludo, espera, celebración, ánimo y descanso). Mantiene estados, tamaños y colocación.
- **Dibujos corregidos**: la zapatilla de ballet se reconoce a simple vista y las bailarinas contables usan una pose de brazos más clara, sin dejar de distinguirse de la acompañante.
- Los cuatro temas de los ejercicios (bosque encantado, islas flotantes, mar mágico y teatro de las estrellas) no cambian dentro de la escena.
- Todo es original; nada recuerda a Dumbo ni a ninguna película de circo, a Barbie ni a otras marcas. Cada recurso nuevo o redibujado se registra en `assets/REGISTRO.md`.

### Fuera de alcance

- Cambiar plantillas, niveles, generadores, motor adaptativo, almacenamiento o el flujo de bienvenida (otro cambio en paralelo: `add-initial-assessment`).
- Payasos, animales u otros personajes de circo; solo el decorado.
- Música, voz o sonidos nuevos; nuevo tema de ejercicio de circo.
- Cambiar tipografía, tamaños de texto o la barra de camino de estrellas.
- Nombre propio de la mascota o de la bailarina.

Cubre: RF07 (calidad visual, contraste, legibilidad) y RF05 (las animaciones no alteran el ritmo). No cambia ningún otro RF.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `visual-identity`: «Fondos de fantasía por pantalla» (carpa de circo y pista), «Mascota original con estados» (nube bailarina) y «Bailarina acompañante» (baila en la pista).
- `exercise-presentation`: «Temas originales de fantasía» (la zapatilla y las bailarinas contables se reconocen).

## Impact

- `packages/ui`: `SkyArt.tsx` pasa a `CircusArt.tsx` (carpa, banderines, luces, pista); `SkyBackground` dibuja la carpa y la pista con la bailarina; `MascotArt` añade tutú, lazo y detalles de ballet; posibles tokens nuevos de color (frambuesa y crema de lona) con sus pares de contraste.
- `packages/exercise-renderers`: `ObjectArt` (zapatilla y bailarina contable).
- `apps/web`: solo ajustes visuales mínimos si hacen falta; capturas de revisión visual ampliadas.
- `assets/REGISTRO.md` y `Readme.md`.
