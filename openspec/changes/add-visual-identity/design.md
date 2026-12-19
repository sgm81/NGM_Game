# Design

## Context

La pantalla actual está en `apps/web/src/activity/ActivityScreen.tsx`, con estilos en `apps/web/src/styles.css` y textos en `apps/web/src/strings.ts`. Las pruebas e2e (`apps/web/e2e/`) localizan los elementos por `data-testid` (`start`, `prompt`, `option-<id>`, `pause`, `resume`, `remaining`, `feedback`, `finished`, `answered-count`, `start-another`, `unsaved`, `screen` con `data-state`) y por el rol `progressbar`. El estado visual se deriva del snapshot de la máquina (`snapshot.matches(...)`, `context.lastAnswer`). Los requisitos están en `specs/visual-identity`; la motivación, en proposal.md.

## Goals / Non-Goals

**Goals:**
- Un sistema de diseño en `packages/ui` que también usarán los renderizadores de ejercicios del siguiente cambio.
- Un rediseño completo de las pantallas actuales sin tocar el motor ni el comportamiento.
- Reglas comprobables automáticamente (contraste, tokens, recursos, peso, peticiones externas) para que la identidad no se degrade con el tiempo.

**Non-Goals:**
- Arte definitivo de ilustrador profesional (se dejan huecos sustituibles).
- Sistema de temas múltiples o modo oscuro.
- Componentes del panel adulto (solo sus tokens).

## Decisions

### D1. Dirección artística
Universo «cielo de cuento»: atardecer violeta y dorado, islas flotantes, estrellas, nubes suaves y destellos. Formas redondeadas, contornos limpios, degradados suaves y brillo cálido. Tono: maravilla y calma, nunca estridente. Todo original: sin castillos de silueta reconocible, sin personajes, logotipos ni tipografías de ninguna marca. La identidad se llama simplemente «Nubo».

### D2. Tailwind CSS v4 con tokens como variables CSS
Los tokens se declaran una sola vez en `packages/ui/src/tokens.css` dentro de `@theme` de Tailwind v4, así que existen a la vez como variables CSS (`--color-...`) y como utilidades (`bg-...`, `text-...`). Un archivo `packages/ui/src/tokens.ts` exporta los mismos valores para las pruebas de contraste y para el SVG generado por código; una prueba verifica que ambos coinciden.
- *Alternativas:* CSS Modules o CSS plano con variables (no siguen Stack-Nubo.md, que prevé Tailwind); CSS-in-JS (coste en tiempo de ejecución y peso).

### D3. Paleta de partida
Valores iniciales; la prueba de contraste es la que manda y puede obligar a ajustarlos.

| Token | Valor | Uso |
|---|---|---|
| `ink` | `#2A2350` | Texto principal (índigo profundo) |
| `ink-soft` | `#4B4380` | Texto secundario |
| `parchment` | `#FFF8EC` | Superficie de tarjetas y paneles |
| `mist` | `#EEE9FF` | Superficie alternativa |
| `dusk-1` / `dusk-2` / `dusk-3` | `#3B2C85` / `#7A5AE0` / `#F7B4C6` | Degradado del cielo de fondo |
| `gold` | `#F6C343` | Acción principal (texto `ink` encima) |
| `gold-deep` | `#B8860B` | Borde de la acción principal |
| `magic` | `#6C4AD8` | Acción secundaria y foco (texto blanco encima) |
| `star` | `#FFE27A` | Estrellas encendidas del camino |
| `success` | `#1E7F55` | Marca de acierto (con icono) |
| `encourage` | `#C2572F` | Marca de ánimo tras un error (coral oscuro, no rojo alarma) |
| `focus` | `#FF9F1C` | Anillo de foco |

Panel adulto (para el futuro): mismas familias con `parchment` como fondo liso, sin ilustraciones ni destellos.

### D4. Tipografía
Fredoka (Google Fonts, licencia SIL OFL 1.1), instalada con el paquete `@fontsource-variable/fredoka` y servida desde la app. Pesos 400 a 700. Escala: opciones numéricas 48 px en tableta (mínimo 40 px), enunciado 28 px, botones 22 px, texto 18 px. Se comprueba que el 1 y el 7, y el 6 y el 9, se distinguen claramente.
- *Alternativas:* Baloo 2 y Nunito (también OFL; Fredoka tiene números más redondos y claros para 5 años); fuentes de Google por CDN (rompen el uso sin conexión y añaden una petición externa).

### D5. Mascota «Nubo»
Una nubecita mágica: cuerpo de nube blanca y lila, mejillas sonrosadas, ojos grandes y una estrellita dorada en la frente. Se dibuja como SVG propio en `packages/ui/src/mascot/` con un componente `<Mascot state="greet|wait|celebrate|encourage|rest" />`. Cada estado cambia ojos, boca, brazos o nubecitas y la animación:
- `greet`: saluda moviendo un brazo de nube.
- `wait`: flota con un balanceo lento.
- `celebrate`: da un saltito y suelta estrellitas.
- `encourage`: inclina la cabeza y sonríe con un corazón pequeño.
- `rest`: ojos cerrados y una «z» de estrellitas.

Es `aria-hidden="true"`. Ocupa una zona reservada del layout (esquina inferior en tableta horizontal, cabecera en vertical), nunca superpuesta a controles. Los trazos y colores salen de `tokens.ts`.

### D6. Componentes de `packages/ui`
`MagicButton` (variantes `primary` dorado y `secondary` mágico), `OptionCard` (opción táctil grande, con estados `idle`, `chosen-correct`, `chosen-wrong`, `solution`, `disabled`), `StarPath` (barra de tiempo con rol `progressbar`), `SkyBackground` (fondo ilustrado SVG en capas: degradado, estrellas, islas flotantes y nubes), `Sparkles` (destellos), `Notice` (avisos como «sin guardar»), `Panel` (superficie `parchment` con borde y sombra suaves). Todos aceptan `className` y reenvían `data-testid`.

### D7. Correspondencia de estados y pantallas

| Estado de la máquina | Pantalla | Mascota |
|---|---|---|
| `idle` | Bienvenida con botón principal «Empezar» | `greet` |
| `loading` | Panel con «Preparando la magia…» | `wait` |
| `running.presenting` | Enunciado, opciones, botón Pausa, camino de estrellas | `wait` |
| `running.evaluating` / `running.feedback` | Igual, con la corrección | `celebrate` o `encourage` según `context.lastAnswer.result` |
| `paused` / `hidden` | Panel «En pausa» con «Continuar» | `rest` |
| final (`done`) | «¡Actividad completada!» con ejercicios contestados y «Empezar otra» | `celebrate` |

Se conservan todos los `data-testid` y el `data-state` actuales. Los textos siguen en `strings.ts` y se reescriben con tono de cuento («¡Magia!», «¡Casi! Era el 3. ¡Lo intentamos con otro!»).

### D8. Corrección y movimiento
Animaciones con Motion para React (`motion`), dentro de `<MotionConfig reducedMotion="user">`. El acierto muestra `Sparkles` alrededor de la opción y la marca ✓; el error marca la opción elegida con un icono de nube con interrogación (forma y texto, no solo color) y resalta la correcta con ✓ y un brillo suave. Duración máxima de cualquier animación de corrección: 1.200 ms, por debajo de `feedbackMs` (1.500 ms por defecto). Las animaciones nunca usan `pointer-events` que bloqueen el botón Pausa.

### D9. Comprobaciones automáticas
- **Contraste:** prueba de Vitest en `packages/ui` que recorre una lista declarada de pares (texto/fondo, marca/fondo, foco/fondo) desde `tokens.ts` y calcula la relación WCAG.
- **Tokens:** prueba que busca en `apps/web/src` y `packages/ui/src/components` colores escritos a mano (`#rgb`, `#rrggbb`, `rgb(`, `hsl(`), excluyendo `tokens.*` y el arte SVG registrado.
- **Recursos:** `assets/REGISTRO.md` (tabla archivo, autor, origen, licencia, fecha) y una prueba que exige una fila por cada archivo de `packages/ui/src/assets` y `apps/web/public`.
- **Peticiones externas:** prueba de Playwright que registra todas las peticiones de la carga y del recorrido de una actividad y falla si alguna sale del origen de la app.
- **Peso:** script `scripts/check-bundle-size.mjs` que tras `vite build` suma el tamaño gzip de los archivos de `dist/` enlazados desde `index.html` y falla por encima de 500 KB; se ejecuta en CI tras el build.
- **Movimiento reducido:** prueba de Playwright con `reducedMotion: 'reduce'` que comprueba que no existe el elemento de destellos tras un acierto.
- **Solapamiento de la mascota:** prueba de Playwright que compara las cajas de la mascota y de los controles en 1280×800 y 820×1180.

### D10. Revisión visual humana
Una prueba de Playwright guarda capturas de cada pantalla (inicio, ejercicio, acierto, error, pausa, fin) en tableta vertical y escritorio dentro de `test-results/visual/`, y la CI las sube como artefacto. No se comparan píxel a píxel (diferencias entre sistemas operativos); sirven para revisar el aspecto en cada pull request.

## Risks / Trade-offs

- [El arte hecho en código no alcanza la calidad de un ilustrador] → Los SVG viven en archivos propios tras componentes estables; un ilustrador los puede sustituir sin cambiar el código. El registro de recursos facilita el reemplazo.
- [Parecerse demasiado a una marca] → Regla explícita en la configuración del proyecto y revisión humana de las capturas de D10 antes de fusionar.
- [Animaciones pesadas en tabletas modestas] → Solo `transform` y `opacity`, número limitado de partículas (máx. 12) y presupuesto de 500 KB.
- [La paleta de partida no supera el contraste] → La prueba de contraste se escribe antes de aplicar la paleta y manda sobre la tabla de D3.
- [Romper los e2e existentes al rediseñar] → Se conservan `data-testid`, roles y `data-state`; los e2e deben pasar sin cambios salvo los textos que cambien.

## Migration Plan

Sin datos que migrar. Se elimina `apps/web/src/styles.css` al final del cambio, cuando todas las pantallas usan el sistema de diseño.
