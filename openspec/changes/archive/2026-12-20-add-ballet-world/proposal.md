# Proposal

## Why

La niña para la que se construye Nubo ha pedido bailarinas: un mundo que le guste es lo que hace que vuelva cada día a practicar. Además, la revisión de las escenas dejó pendientes tres mejoras de arte y de uso: objetos algo pequeños para contarlos con el dedo, un mensaje de error que perdió su parte de ánimo y un hueco vacío junto al enunciado durante la corrección.

## What Changes

- Nuevo tema **«Teatro de las estrellas»**: un escenario de ballet original (telón, focos, suelo de tablas y cielo estrellado) con tres objetos para contar: bailarinas, zapatillas de ballet y tutús. Se suma a los tres temas actuales; los cuatro salen con la misma probabilidad.
- **Bailarina acompañante** original que vive en la isla central de la franja decorativa inferior (el espacio que hoy queda vacío): se balancea en reposo, saluda en la bienvenida, hace una pirueta al acertar, una reverencia de ánimo al fallar, se sienta a descansar en la pausa y celebra al terminar. Con movimiento reducido, posturas quietas.
- **Objetos más grandes** en las escenas: radio de los objetos mayor en la generación y dibujos que llenan mejor su espacio, con un tamaño mínimo comprobable en tablet y escritorio.
- **Arte mejorado** de los tres temas existentes y de la mascota (trazo uniforme, sombreado a dos o tres tonos, brillos), con revisión de capturas en cada pasada.
- **Mensaje de error con ánimo**: «¡Casi! Era el 10. ¡Vamos con otro!» (escrito y hablado).
- El altavoz se mantiene visible (inactivo) durante la corrección, para que el enunciado no deje un hueco.

### Fuera de alcance

- Cambiar la mascota Nubo por otra: la nube sigue siendo la protagonista.
- Nuevas habilidades, niveles o rangos numéricos (la diferencia mínima al comparar ya es 2 en el nivel 1).
- Elegir tema a mano o dar más peso al tema de ballet.
- Voz grabada, música o nombre propio de la bailarina (se puede añadir después; podría elegirlo la niña).
- Cualquier parecido con bailarinas, princesas, castillos o personajes de Disney, Barbie u otras marcas.

Cubre: RF07 y RF21 (presentación y apoyo visual), RF19 (variantes con el tema nuevo). Mantiene RF05 (las animaciones no alteran el ritmo).

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `exercise-presentation`: cuatro temas en lugar de tres («Temas originales de fantasía») y tamaño mínimo de los objetos («Escena visible y legible en pantalla»).
- `visual-identity`: nueva bailarina acompañante (requisito añadido) y mensaje de error con ánimo explícito («Corrección que celebra y anima»).
- `spoken-prompts`: la corrección hablada incluye «¡Vamos con otro!» («La corrección se oye entera»).

## Impact

- `packages/shared-types`: `ThemeId` añade `ballet-stage`.
- `packages/exercise-generators`: `THEME_OBJECTS` con el tema nuevo, `OBJECT_RADIUS` mayor y versión de las tres plantillas incrementada (las mismas semillas dan ejercicios distintos; las actividades guardadas conservan sus posiciones y se siguen dibujando).
- `packages/exercise-renderers`: fondo y tres objetos del tema nuevo; arte mejorado de los nueve objetos y fondos existentes.
- `packages/ui`: componente `Ballerina` con sus estados y animaciones (Motion), arte mejorado de `Mascot`, altavoz inactivo.
- `packages/audio-engine`: claves de catálogo para los objetos nuevos y «¡Vamos con otro!».
- `apps/web`: estado de la bailarina según la actividad, textos nuevos, capturas de revisión visual del tema nuevo y de la bailarina.
- `assets/REGISTRO.md`: todos los recursos nuevos o redibujados.
