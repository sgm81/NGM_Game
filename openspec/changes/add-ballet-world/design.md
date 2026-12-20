# Design

## Context

- Temas y objetos: `THEME_IDS` y `THEME_OBJECTS` en `packages/exercise-generators/src/themes.ts` (plural y género por objeto); `pickTheme` elige tema y objeto con la semilla. `ThemeId` está en `packages/shared-types`.
- Disposición: `layout.ts` (`OBJECT_RADIUS = 0.065`, `MIN_DISTANCE_RADII = 2.4`, márgenes en radios, muestreo con rechazo) y versiones por plantilla (`COUNTING_VERSION`, `COMPARISON_VERSION`, `ADDITION_VERSION`, hoy 1).
- Dibujo: `packages/exercise-renderers/src/assets/{ObjectArt,ThemeArt}.tsx` (SVG en código con tokens de la paleta), escenas en `CountingScene`, `ComparisonScene`, `AdditionScene`.
- Identidad: `packages/ui/src/assets/{MascotArt,SkyArt}.tsx`; `SkyBackground` dibuja el cielo y una franja inferior reservada de `20vh` (`HorizonArt`) con dos islas (`data-decoration="island"`) y nubes, donde el contenido nunca entra. En la tablet vertical esa franja y el cielo justo encima quedan vacíos.
- Voz: catálogo de fragmentos en `packages/audio-engine` con prueba de igualdad entre enunciado escrito y hablado y prueba de catálogo completo.
- La corrección dura 1500 ms (`feedbackMs`); Motion ya se usa con `MotionConfig reducedMotion="user"`.

## Goals / Non-Goals

**Goals:**
- Un cuarto tema de ballet que encante a una niña de 5 años, totalmente original.
- Una bailarina acompañante que reacciona a la actividad sin robar espacio al contenido.
- Objetos más grandes y arte más cuidado en todos los temas, verificados con capturas.
- Recuperar el ánimo en el mensaje de error, escrito y hablado.

**Non-Goals:**
- Cambiar mascota, paleta, tipografía, plantillas o niveles.
- Música, voz grabada, nombre propio de la bailarina, elección de tema.

## Decisions

### D1. Tema `ballet-stage` («Teatro de las estrellas»)

`ThemeId` añade `'ballet-stage'`. Objetos en `THEME_OBJECTS`:

| id | plural | género |
|---|---|---|
| `dancer` | bailarinas | f |
| `ballet-shoe` | zapatillas de ballet | f |
| `tutu` | tutús | m |

Fondo: escenario visto de frente con telón recogido a los lados (malva y oro de la paleta), suelo de tablas en perspectiva suave, dos focos de luz cálida y cielo estrellado al fondo. Nada de castillos, coronas, palacios ni siluetas reconocibles. Las bailarinas contables son figuras pequeñas y sencillas (cabeza, moño, tutú en campana, brazos en arco), con dos o tres variaciones de color de tutú tomadas de la paleta para que se distingan de la acompañante, que es más detallada.

`pickTheme` sigue usando `rng.pick(THEME_IDS)`: los cuatro temas salen con la misma probabilidad.

### D2. Objetos más grandes

`OBJECT_RADIUS` sube de 0.065 a 0.08 (ajustable entre 0.075 y 0.085 si la disposición falla). Con 10 objetos en contar y sumar y hasta 10 por mitad en comparar, la disposición debe seguir encontrándose: se verifica con la prueba existente de 100 variantes válidas por plantilla y nivel y con una prueba nueva que mide el número medio de reintentos (≤ 5). Si comparar de nivel 2 no cabe con 0.08, se permite un radio propio para comparar (`COMPARISON_OBJECT_RADIUS`) no menor que 0.07, y así lo recoge el requisito (44 px mínimo en comparar frente a 56 px en contar y sumar).

Los dibujos de `ObjectArt` deben ocupar al menos el 85 % del diámetro de su círculo. Cambiar el radio cambia los ejercicios de cada semilla, así que las tres versiones de plantilla pasan a 2. Las actividades guardadas conservan sus posiciones y se siguen dibujando (el dibujo lee las posiciones guardadas).

Medición del tamaño mínimo en Playwright: `boundingBox()` de cada `[data-object]` con 10 objetos (máximo de nivel 2) en 1280×800 y 820×1180.

### D3. Bailarina acompañante

Componente `Ballerina` en `packages/ui` con estados `idle | greet | pirouette | encourage | rest | celebrate`, análogo a `Mascot`. Se dibuja dentro de la franja inferior, de pie sobre una tercera isla central más grande que se añade a `HorizonArt` (o como capa propia alineada con la franja), con `aria-hidden` y `data-decoration="ballerina"` para que la prueba de solapamiento existente la cubra.

Mapa de estados en `ActivityScreen` (mismo origen que el de la mascota):

| Actividad | Bailarina |
|---|---|
| bienvenida (`idle`) | `greet` (saludo con la mano) |
| presentando / cargando | `idle` (balanceo suave, 3–4 s por ciclo) |
| corrección acierto | `pirouette` (giro de ~900 ms) |
| corrección error | `encourage` (reverencia y brazo extendido, ~800 ms) |
| pausa / oculta | `rest` (sentada, sin movimiento) |
| terminada | `celebrate` (salto con brazos arriba y destellos, se repite con calma) |

Animaciones con Motion; todas terminan antes de 1500 ms, no capturan eventos (`pointer-events: none`) y con movimiento reducido se muestra la postura final sin animar. El diseño es original: proporciones infantiles, moño, maillot y tutú con colores de la paleta (por ejemplo, magia y oro), sin rasgos de personajes conocidos.

### D4. Arte mejorado

Guía para todos los dibujos (objetos de los cuatro temas, fondos de escena, mascota, bailarina): contorno uniforme con el token de tinta a un grosor constante relativo al tamaño, relleno base más una sombra y un brillo (dos o tres tonos de la paleta), formas redondeadas, sin degradados complejos. Se registran en `assets/REGISTRO.md` como «Original, creado para Nubo»; los redibujados actualizan su entrada. El agente que implemente revisa las capturas de cada tema en los dos tamaños tras cada pasada y corrige lo que no se entienda a simple vista (¿se distingue una zapatilla de un tutú?).

### D5. Mensaje de error con ánimo

`strings.incorrect(answer)` pasa a «¡Casi! Era el {answer}. ¡Vamos con otro!» y en comparar «¡Casi! Era el grupo de la {izquierda|derecha}. ¡Vamos con otro!». Si no cabe en una línea, el panel de corrección puede usar dos líneas con el tamaño de texto de cuerpo para el segundo enunciado; la fila de corrección y pausa reserva la altura necesaria para que nada salte ni invada la franja (prueba de solapamiento en el estado de error más largo). En el catálogo de voz se añade la clave `fb-vamos-con-otro` y `feedbackPhrase` la añade tras la solución.

### D6. Altavoz durante la corrección

`SpeakerButton` deja de ocultarse en la corrección: se muestra deshabilitado (`aria-disabled`, opacidad reducida), de modo que el enunciado no se desplaza. Pulsarlo en ese estado no hace nada.

### D7. Pruebas y capturas

- Vitest: temas (cuatro, objetos del tema nuevo con plural y género), reparto de temas en 400 ejercicios, 100 variantes válidas con el radio nuevo y reintentos medios, igualdad enunciado/frase y catálogo completo con el tema nuevo y la corrección nueva, estados de `Ballerina` y movimiento reducido.
- Playwright: tamaño mínimo de objetos, solapamiento de la bailarina en todos los estados (bienvenida, ejercicio, acierto, error, pausa, fin) en los dos tamaños, mensaje de error más largo sin scroll.
- Capturas de revisión visual: una por plantilla en el tema de ballet, la bailarina en cada estado, y las escenas de los tres temas redibujados.

## Risks / Trade-offs

- **Radio mayor y disposición imposible** con 10 objetos en media escena. → Radio propio para comparar con mínimo de 0.07 y prueba de reintentos.
- **Parecido involuntario con personajes conocidos** de ballet o princesas. → Guía de D3 y D4, revisión humana de capturas antes del merge.
- **Animaciones que distraen** durante el ejercicio. → En `idle` solo un balanceo lento; las animaciones llamativas solo en la corrección y al terminar.
- **Rendimiento en tablets modestas** con más SVG. → Comprobación de tamaño del bundle y animaciones solo con `transform` y `opacity`.
- **Las semillas cambian** con la versión 2 de las plantillas. → Ningún dato depende de regenerar ejercicios antiguos; la adaptación usa habilidad, nivel y combinación, no la semilla.
