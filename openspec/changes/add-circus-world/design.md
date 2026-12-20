# Design

## Context

- `SkyBackground` dibuja dos SVG: el cielo a pantalla completa (`data-testid="sky"`, `SkyArt`) y la franja inferior reservada de `20vh` (`data-testid="horizon"`, `HorizonArt`) donde el contenido nunca entra. La bailarina vive en `BALLERINA_SPOT` sobre la isla central; las decoraciones llevan `data-decoration` para la prueba de solapamiento.
- Los controles que descansan directamente sobre el fondo usan el anillo de foco de dos tonos; `contrastPairs` declara el foco sobre `dusk-1`.
- `MascotArt` (viewBox 200×200) dibuja la nube con contorno uniforme, sombra y brillo; los estados cambian cara, extras y clases de animación CSS (`nubo-wave`, `nubo-tilt`).
- Guía de arte de `art.tsx`: contorno uniforme, base + sombra + brillo, formas redondeadas, colores solo por tokens.

## Goals / Non-Goals

**Goals:**
- Un fondo que se lea como la carpa de un circo, cálido y sin ruido detrás del contenido.
- Una pista donde baila la bailarina, dentro de la franja reservada.
- Nubo como nube bailarina reconocible en sus cinco estados.
- Zapatilla y bailarinas contables claras.

**Non-Goals:** ver «Fuera de alcance» de la propuesta.

## Decisions

### D1. La carpa (`CircusArt`)

SVG a pantalla completa con `viewBox 0 0 1200 800` y `slice`:
- Lona: cuñas que parten de un vértice alto y centrado (por encima del borde superior) y se abren hacia abajo, alternando frambuesa de lona y crema, con una sombra suave que oscurece hacia arriba y hacia los lados (interior de la carpa). Los tonos se mantienen medios u oscuros en la zona de contenido para no competir con las tarjetas.
- Un cordón dorado y un remate (borla) en el vértice; dos guirnaldas de banderines (triángulos redondeados) que cuelgan en arco de lado a lado en el tercio superior; una o dos tiras de bombillas cálidas (círculos pequeños con halo suave, parpadeo lento con `opacity`).
- Las estrellas del cielo desaparecen. Nada de elefantes, payasos, ni siluetas de películas o marcas.
- Todo dentro del SVG sin interacción (`pointer-events: none`), decorativo (`aria-hidden`).

Tokens: se añaden `circus-berry` y `circus-cream` (frambuesa de lona y crema; la frambuesa evita el rojo de alarma, que la prueba de errores prohíbe en pantalla) a `tokens.ts` y `tokens.css`. Con el fondo claro de las rayas crema el anillo de foco exterior (tinta) sigue contrastando; se declaran pares de marca para `focus` y `ink` sobre `circus-berry` y sobre `circus-cream` con su mínimo de 3:1, y si algún par no llega se oscurece el token. El resto del texto sigue sobre tarjetas, como hoy.

### D2. La pista y la franja reservada

`HorizonArt` se redibuja dentro de la misma franja de `20vh` (la regla no cambia): suelo de arena en el borde inferior y, en el centro, la pista: elipse baja con borde a rayas frambuesa y crema (base + sombra + brillo, contorno uniforme), arena clara dentro y una sombra suave bajo la bailarina. Una barrera a rayas recorre todo el ancho tras la pista y a los lados hay dos pódiums redondos (morado y oro), solo decorativos y dentro de la franja. `BALLERINA_SPOT` se ajusta para que sus pies queden sobre el centro de la arena y su caja no salga de la franja. Las decoraciones llevan `data-decoration` (`ring`, `podium`, `barrier`) para la prueba de solapamiento existente.

### D3. Nubo, nube bailarina

Mismo cuerpo y misma caja (200×200). Se añade, dentro de `MascotArt`:
- **Tutú** pequeño en campana bajo el cuerpo (capas festoneadas en `dusk-3` y `magic`, con sombra y brillo), sin salirse de 200×200.
- **Lazo** de ballet sobre la nube, al lado de la estrella de la frente.
- **Zapatillas** diminutas rosa que asoman bajo el tutú.
- Brazos de nube (bolitas) según el estado: `greet` saluda con un brazo y apoya el otro en el tutú; `wait` brazos redondeados bajos delante (primera posición); `celebrate` brazos en arco sobre la cabeza y tutú abierto; `encourage` un brazo extendido al lado y el cuerpo ladeado en reverencia; `rest` brazos recogidos, ojos cerrados y tutú caído.
Los estados, los tamaños (`Mascot` y su `viewBox`) y la colocación no cambian; la prueba de «La mascota no tapa nada» sigue vigente. Las animaciones son CSS con `transform`/`opacity` y respetan movimiento reducido.

### D4. Dibujos corregidos

- **Zapatilla de ballet**: una zapatilla plana de raso rosa vista de lado (una por objeto, para que contar sea inequívoco): puntera redonda, suela clara, goma sobre el empeine, lacito redondo delante y cintas cruzadas en X sobre la abertura (proporción compacta, nunca alargada). Se comprueba en captura que se distingue de un tutú y de un pez.
- **Bailarina contable**: brazos levantados y abiertos en una «V» amplia con las manos bien separadas, sin arcos ni óvalos cerrados; cabeza más grande, tutú de color por variante. Sigue distinguiéndose de la acompañante (que es más detallada y de otros colores).

### D5. Pruebas y capturas

- Vitest: estados de `Mascot` (cinco, con tutú y lazo presentes y decorativa), `SkyBackground` (carpa y pista presentes, sin `island`), contraste con los tokens nuevos, registro de recursos, tokens sin colores a mano.
- Playwright: la bailarina y la pista dentro de la franja y sin solapamientos en bienvenida, ejercicio, acierto, error, pausa y fin, en 1280×800 y 820×1180; el mensaje de error más largo sigue cabiendo.
- Capturas de revisión visual: las existentes más Nubo en sus cinco estados y primeros planos de zapatilla y bailarina contable; se miran en los dos tamaños tras cada pasada.

## Risks / Trade-offs

- **Fondo muy cargado** detrás del contenido. → Tonos medios, sombra de interior de carpa y revisión de capturas.
- **Parecido con circos de películas o marcas.** → Solo decorado genérico original; revisión humana de capturas con la niña.
- **Tutú de Nubo ilegible a tamaño pequeño.** → Capturas de la mascota en cada estado; contorno uniforme y siluetas simples.
- **Iconos de la PWA** generados desde `MascotArt` (si existe el script al fusionar main). → Regenerarlos o anotarlo en la PR.
