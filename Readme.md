# Nubo

Aplicación web (PWA) de aprendizaje adaptativo en la que un niño practica de forma autónoma en actividades de 10 minutos y la familia sigue su progreso. Los requisitos están en [Requisitos.md](Requisitos.md) y la arquitectura en [Stack-Nubo.md](Stack-Nubo.md). Las specs y los cambios planificados se gestionan con [OpenSpec](https://github.com/Fission-AI/OpenSpec) en `openspec/`.

## Puesta en marcha

Requisitos: Node **22.20 o superior** (ver `.nvmrc`) y pnpm, cuya versión fija el repositorio mediante Corepack.

```sh
corepack enable        # una vez por máquina; activa la versión de pnpm fijada
pnpm install
```

Si tu máquina no permite `corepack enable`, ejecuta cualquiera de los comandos siguientes como `corepack pnpm <comando>`.

Después de cada `git pull`, ejecuta `pnpm install` antes de `pnpm dev`: si han llegado paquetes nuevos del monorepo, la aplicación no arranca sin ellos (si no hay cambios tarda menos de un segundo).

## Versión publicada

Cada vez que la CI pasa en `main`, el flujo `Deploy` publica la app en **https://sgm81.github.io/NGM_Game/** (GitHub Pages, HTTPS). Solo se publica la app compilada: los datos del niño se quedan en el dispositivo. Para instalarla en la tablet, abre esa dirección en Safari (iPad) o Chrome (Android), usa «Añadir a pantalla de inicio» y ábrela una vez con conexión; después funciona sin internet. Una versión nueva se aplica al cerrar y volver a abrir la app.

## Comandos habituales

| Comando | Qué hace |
|---|---|
| `pnpm --filter @nubo/web dev` | Arranca la aplicación en http://localhost:5173 |
| `pnpm typecheck` | Comprueba los tipos de todos los paquetes |
| `pnpm test` | Pruebas unitarias y de componentes (Vitest) |
| `pnpm build` | Comprueba tipos y compila la aplicación web |
| `pnpm --filter @nubo/web exec playwright install chromium` | Descarga el navegador para las pruebas de extremo a extremo (una vez) |
| `pnpm check:bundle` | Suma el peso comprimido de la carga inicial (tras `pnpm build`) y falla por encima de 500 KB |
| `pnpm e2e` | Pruebas de extremo a extremo (Playwright). Compila y sirve la aplicación por sí mismo en el puerto 4173; con varias copias de trabajo a la vez usa otro, p. ej. `E2E_PORT=4174 pnpm e2e` |

## Estructura

| Ruta | Contenido |
|---|---|
| `apps/web/` | PWA en React: pantalla de actividad y almacenamiento en IndexedDB |
| `packages/ui/` | Sistema de diseño de Nubo: tokens, componentes, mascota y fondos (ver «Identidad visual») |
| `assets/REGISTRO.md` | Registro de origen, autor y licencia de cada recurso gráfico o tipográfico |
| `scripts/` | Utilidades de CI, como `check-bundle-size.mjs` |
| `packages/exercise-generators/` | Generadores de ejercicios (contar, comparar, sumar, formas, series, letras, sonidos): puros, deterministas por semilla y validados. Sin React, DOM ni almacenamiento |
| `packages/exercise-renderers/` | Escenas SVG de cada plantilla y los objetos y fondos de los cuatro temas. Dibuja un ejercicio solo a partir de sus parámetros |
| `packages/adaptive-engine/` | Regla de adaptación de dificultad y progreso por objetivo: puros y deterministas. Sin React, DOM ni almacenamiento |
| `packages/points-engine/` | Estrellas: reglas de ganancia, libro de movimientos y saldo, catálogo del Camerino y compra: puros y deterministas. Sin React, DOM ni almacenamiento |
| `packages/challenges-engine/` | Retos y mensajes motivadores: validación, estado, progreso y vigencia con reloj inyectado: puros y deterministas. Sin React, DOM ni almacenamiento |
| `packages/world-engine/` | Rincón del circo: regla de acceso configurable y límites de la visita con reloj inyectado: puros y deterministas. Sin React, DOM ni almacenamiento |
| `packages/audio-engine/` | Voz y efectos: catálogo de fragmentos, frases de enunciados y correcciones, narrador (cola de lectura) y reproductores de navegador (Web Speech y Web Audio) inyectables. Sin React ni DOM |
| `packages/exercise-engine/` | Máquina de estados de la sesión y reloj de tiempo activo. Sin dependencias de React ni de almacenamiento |
| `packages/shared-types/` | Tipos compartidos por el motor y la aplicación |
| `openspec/` | Specs (`specs/`) y cambios planificados (`changes/`) |

## Identidad visual

Nubo vive en un universo propio de magia y fantasía. Todo el arte es original: no se usa ningún personaje, nombre, logotipo, tipografía ni silueta de una marca ajena.

`packages/ui/src/` contiene:

| Ruta | Contenido |
|---|---|
| `tokens.css` | Tokens de diseño para Tailwind v4 (`@theme`): colores, radios, sombras, tipografía y duraciones. Es la única fuente de valores de la interfaz |
| `tokens.ts` | Los mismos valores para código y pruebas (contraste). `tokens.test.ts` falla si no coinciden con `tokens.css` |
| `components/` | `MagicButton`, `Panel`, `Notice`, `OptionCard`, `Mascot`, `SkyBackground`, `StarPath`, `Sparkles` y `UiProvider` |
| `assets/` | Arte SVG original (mascota, carpa de circo, iconos). Está tras componentes estables, así que un ilustrador puede sustituirlo sin tocar la aplicación |
| `base.css` | Tipografía base, anillo de foco, animaciones y maquetación de pantalla |

Reglas automáticas (`pnpm test` y `pnpm e2e`): contraste WCAG de los pares declarados en `tokens.ts`, ningún color escrito a mano fuera de los tokens, registro de recursos, ninguna petición fuera del origen de la app y presupuesto de 500 KB.

**Cómo añadir un recurso (registro obligatorio).** Guarda el archivo en `packages/ui/src/assets/` (o en `apps/web/public/`) y añade en `assets/REGISTRO.md` una fila con su ruta entre comillas invertidas, autor, origen, licencia y fecha. Si falta la fila, `pnpm test` falla indicando el archivo. Las fuentes que vengan de un paquete npm también se registran, con su licencia.

**Cómo revisar las capturas.** `pnpm e2e` guarda en `apps/web/test-results/visual/` una captura de cada pantalla (inicio, ejercicio, acierto, error, pausa y fin) en tableta vertical (820×1180) y escritorio (1280×800). En cada pull request, la CI las publica como artefacto `visual-review` (pestaña *Summary* de la ejecución, apartado *Artifacts*). Revísalas a ojo antes de fusionar: no se comparan píxel a píxel, y hay que comprobar que nada recuerda a una marca ajena.

## Notas

- El progreso se guarda en el navegador (IndexedDB). Borrar los datos del sitio lo elimina. Si IndexedDB no está disponible, la aplicación sigue funcionando pero avisa de que una recarga perderá el progreso.
- La habilidad de cada ejercicio rota (contar, comparar, sumar, formas, series, letras, sonidos: las dos últimas son la materia «Lectura») dentro de la misma actividad de 10 minutos, y el nivel lo decide la adaptación de dificultad (ver más abajo).

## Adaptación de dificultad

`packages/adaptive-engine` decide qué practicar a partir de los intentos guardados, sin LLM y sin estado oculto: `deriveState(intentos)` da siempre el mismo resultado, así que una recarga no cambia las decisiones. Cada habilidad y nivel es un objetivo (contar 1 y 2, comparar 1 y 2, sumar 1 y 2, formas 1 y 2, series 1 y 2, letras 1 y 2, sonidos 1 y 2). Prerrequisitos: contar 2 ← contar 1; comparar 1 ← contar 1; comparar 2 ← comparar 1; sumar 1 ← contar 1; sumar 2 ← sumar 1; formas 2 ← formas 1; series 2 ← series 1; letras 2 ← letras 1; sonidos 2 ← sonidos 1 (formas 1, series 1, letras 1 y sonidos 1 no tienen prerrequisito: reconocer formas, continuar un patrón o reconocer letras no necesita contar). Las siete habilidades se turnan por posición (contar, comparar, sumar, formas, series, letras, sonidos), así que cada una recibe un ejercicio de cada siete (la lectura, 2 de cada 7 turnos: **proporción pendiente de revisión pedagógica**). Al pasar de cinco a siete habilidades, el turno de una respuesta antigua (`orden mod 5` → `orden mod 7`) cambia; solo afecta a qué respuestas ya guardadas cuentan en una ventana de recuperación de un prerrequisito (las respuestas conservan su habilidad y nivel y no hay migración).

La regla (`RULE_V1`, versión 1) evalúa cada objetivo en ventanas de **cinco respuestas** (solo cuentan los aciertos al primer intento y sin ayuda; un ejercicio sin contestar no cuenta):

| Aciertos de la ventana | Decisión |
|---|---|
| 4 o 5 | El objetivo queda consolidado y se pasa al nivel siguiente de la habilidad (si existe) |
| 2 o 3 | Se sigue en el mismo objetivo con ejemplos nuevos |
| 0 o 1 | Se practica el prerrequisito durante cinco ejercicios del turno de la habilidad (ventana de recuperación propia, aunque el prerrequisito ya tuviera respuestas abiertas) y se marca que hace falta una explicación visual (aún no se muestra). Sin prerrequisito, se sigue en el mismo objetivo |

Al cerrarse la ventana de recuperación, con 2 o más aciertos en el prerrequisito se vuelve al objetivo que la provocó; con 0 o 1 se aplica la misma regla al prerrequisito. Cada decisión se guarda con su motivo en castellano, los cinco intentos de la ventana y la versión de la regla. El progreso (objetivos consolidados sobre objetivos definidos, p. ej. «2 de 6», con el detalle de cada objetivo) se guarda en IndexedDB (almacén `progress`; la base de datos va por la versión 5) y se recalcula al arrancar si cambia la versión de la regla.

## Primer arranque: diagnóstico inicial

La primera vez (sin intentos ni actividad de práctica guardados) la bienvenida ofrece «Vamos a conocernos», un diagnóstico de **9 ejercicios** (3 de contar, 3 de comparar y 3 de sumar, alternados; **no incluye formas, series ni lectura**, que empiezan en el nivel 1 y quedan a cargo de la adaptación de la práctica) con las mismas escenas y voz que la práctica. Cada habilidad sigue una escalera determinista (`ASSESSMENT_RULE_V1` en `packages/adaptive-engine/src/assessment.ts`): la primera pregunta es de nivel 1; la segunda es de nivel 2 si se acertó la primera; la tercera es de nivel 2 si se acertaron las dos. Una habilidad se coloca en el **nivel 2 solo si las dos preguntas de nivel 2 se acertaron**; en cualquier otro caso, en el nivel 1. Cada colocación se guarda como una decisión explicada (`outcome: 'place'`, con su motivo en castellano) y la primera actividad de práctica empieza en esos objetivos. Las respuestas del diagnóstico no cuentan como práctica: no entran en las ventanas de cinco ni cambian el estado «sin evaluar».

Durante el diagnóstico la corrección es siempre «¡Gracias! ¡Vamos con otro!», tanto si acierta como si falla (sin marcar errores ni decir la solución). No se rige por los 10 minutos: se puede pausar, sobrevive a una recarga (se reanuda a mitad) y se cierra tras la novena respuesta. Sus sesiones y respuestas viven en dos almacenes propios de IndexedDB (`assessment-sessions` y `assessment-attempts`), aparte de la práctica. Quien ya tiene intentos o una actividad guardada lo salta. Repetir el diagnóstico desde un panel adulto queda para un cambio posterior.

> **Pendiente de validar:** los umbrales de la adaptación (ventana de 5, 4 de 5 para consolidar, 2 de 5 para seguir) vienen de la regla inicial de Requisitos.md, y la escalera del diagnóstico y su colocación son un primer criterio razonable: **ninguno está validado pedagógicamente**. Un especialista debe revisarlos antes de usarlos para evaluar el aprendizaje de un niño.

## Panel de la familia

Un enlace pequeño «Familia» en las pantallas de bienvenida y de pausa lleva al panel (`#/familia`). Antes de ver nada hay que contestar una multiplicación para adultos (p. ej. 7 × 8) en un campo numérico: sin PIN ni contraseña, otra pregunta distinta tras cada fallo y sin bloqueo. Es una barrera para que una niña de 5 años no entre sin querer, **no seguridad real**. Cualquier ruta directa (`#/familia/progreso`, `#/familia/calendario`) también pregunta, el acceso dura solo mientras el panel está abierto y, si se llega a él en pleno ejercicio, la actividad se pausa sin perder tiempo ni respuestas.

- **Progreso** (RF10): objetivos por habilidad con su estado (Sin evaluar, En práctica, Rendimiento bajo, Consolidado; cada uno con su icono y texto), «N de 10 objetivos consolidados», y por objetivo las respuestas, los aciertos al primer intento, la última práctica y la última decisión con su motivo; además, la colocación del diagnóstico inicial.
- **Estrellas** (RF15): el saldo y cada movimiento (día, concepto, variación y saldo resultante), del más reciente al más antiguo. Solo lectura.
- **Calendario** (RF09): mes y semana de lunes a domingo en hora local, con días «Hecho» y «Pendiente» y, al elegir un día, programa (Matemáticas), duración activa, intentos y aciertos, o «Ese día no hubo sesiones». «Pendiente» es un día pasado o de hoy, desde el primer uso, sin ninguna actividad completada (la configuración de días llegará con RF11).

Es de solo lectura, funciona sin conexión y se calcula desde los intentos y sesiones locales. Fuera de alcance por ahora: repetir el diagnóstico, varios alumnos, exportar datos.

## Estrellas y Camerino (RF15)

La práctica da **estrellas**, que nunca se pierden por fallar: **1 por cada ejercicio respondido, 1 más si se acierta a la primera y 5 al completar una actividad de 10 minutos** (el diagnóstico no da estrellas). Las reglas viven en un módulo puro, `packages/points-engine` (`rules.ts`, `ledger.ts`, `shop.ts`, catálogo en `catalog.ts`), sin React ni IndexedDB. Las estrellas ganadas **se derivan** de los intentos y sesiones guardados (mismos datos, mismo resultado, cada movimiento con id estable, nada se cuenta dos veces al recargar); solo se guardan las compras y lo que lleva puesto cada personaje (almacenes `purchases` y `wardrobe`, IndexedDB versión 4, que solo añade almacenes).

Desde la bienvenida y desde la pantalla de actividad completada (nunca durante un ejercicio, la pausa ni el diagnóstico) un botón «Camerino» (`#/camerino`, cargado de forma diferida) lleva a un catálogo de objetos originales con precio: colores de tutú, pasadores y corona de flores y colores de zapatillas para la bailarina, y colores de lazo, tiara y estrellita para Nubo. Un toque compra y equipa (otro quita); lo equipado se ve en todas las pantallas. **Una compra sin saldo suficiente no se registra** y solo muestra un mensaje amable («Aún te faltan 4 estrellas. ¡Con otra actividad lo consigues!»). Los objetos son solo virtuales: ni dinero, ni enlaces. En el panel de la familia, la sección «Estrellas» lista el libro de movimientos.

> **Pendiente de validar:** la regla de ganancia (+1, +1, +5) y los precios son una decisión de producto provisional; un especialista en pedagogía debe revisarla (por ejemplo, que sumar por responder no anime a contestar sin pensar). Los valores están en `packages/points-engine/src/rules.ts` y `catalog.ts`.

## Rincón del circo (RF17)

Un espacio pequeño y tranquilo al que la niña entra **después de practicar** (`#/mundo`, cargado de forma diferida): la carpa, la bailarina grande sobre la pista —con lo que lleve puesto del Camerino—, Nubo y tres objetos de circo. Todo son **toques**, con voz y sin leer: tocar a la bailarina la hace bailar una pose (vuelta, brazos arriba, saludo, reverencia), Nubo flota y brilla, y el tambor, la campana y los globos suenan y se mueven con suavidad (con movimiento reducido, solo un halo que se desvanece). No hay puntos, estrellas nuevas, compras, anuncios, enlaces ni campos de texto.

- **Acceso**: solo con una **actividad completada hoy** (día local). El enlace «Circo» (un botón redondo con una carpa, o un candado si está cerrado) está en la bienvenida y en la pantalla final (nunca en ejercicio, pausa ni diagnóstico); cerrado, muestra un candado y, al tocarlo, dice por qué. La dirección directa tampoco entra.
- **Regla configurable en código**: `WorldAccessConfig` (`requireActivity`, `days`) de `packages/world-engine`, con valor por defecto «todos los días, tras la actividad». `Entry` acepta otra con la propiedad `worldAccess`; el futuro `add-family-settings` solo tendrá que guardarla y pasarla («días de acceso al mundo virtual», RF11). Todavía no hay pantalla de ajustes.
- **Visita corta**: como mucho **5 minutos por visita y 10 al día**, con el tiempo como camino de estrellas, un aviso suave en los últimos 30 s y una **despedida hablada** con un único «Volver». No se puede alargar (ocultar la pestaña no para el reloj); «Volver» siempre está disponible y solo cobra el tiempo usado.
- Datos: el único dato nuevo es el tiempo usado hoy, en `localStorage` del dispositivo (no se toca IndexedDB). No sale nada del dispositivo.
- **Fuera de alcance**: el buzón de dudas moderado de RF17 (necesita servidor, permiso y un punto) llegará con la sincronización en la nube.

> **Pendiente de validar (pedagogía):** los 5 min por visita, 10 min al día y 30 s de aviso son provisionales. Están en `packages/world-engine/src/access.ts` (`WORLD_SESSION_MS`, `WORLD_DAILY_MS`, `WORLD_WIND_DOWN_MS`).

## Retos y mensajes (RF13, RF14)

En el panel de la familia (detrás de la pregunta para adultos) hay dos secciones nuevas: **«Retos»** (`#/familia/retos`) y **«Mensajes»** (`#/familia/mensajes`).

- **Retos**: el adulto crea un reto **por días de práctica** (1–30) o **por estrellas** (1–500, las del libro de «Estrellas»), con un mensaje (hasta 140 letras), una fecha límite opcional y una **vista previa** de lo que verá la niña. La lista muestra fechas, texto, **estado** (activo, conseguido, vencido, cancelado), **progreso** y las acciones editar y cancelar (con confirmación). Un día cuenta con la misma regla del calendario (una actividad completada ese día local) y **una sola vez** aunque haya dos sesiones; se mide desde el día de creación hasta la fecha límite. En un reto por estrellas cuentan las estrellas **ganadas**: gastarlas no resta. Estado y progreso se **derivan** de los datos (nada de «conseguido» se guarda).
- **Mensajes**: se programan con día de inicio (por defecto hoy) y **fecha de fin obligatoria** (inclusive, hasta 366 días). El adulto ve su estado (programado, vigente, vencido, cancelado) y su vencimiento, y puede editarlos o cancelarlos.
- **Lo que ve la niña**: una tarjeta «Para ti» sobre la bienvenida, con como mucho dos filas (reto conseguido y no visto > mensaje vigente > reto activo con sus estrellas) y un altavoz grande en cada una; con sonido y voz se lee una vez al aparecer (si el navegador lo permite) y **«Empezar» corta la lectura**. No tiene más botones: «Empezar» sigue siendo la única decisión. En la pantalla final solo aparece la celebración de un reto recién conseguido. Nada de esto se ve durante ejercicios, pausa ni diagnóstico.
- **Al conseguir un reto**: celebración hablada («¡Lo conseguiste!» + el mensaje del reto), una sola vez; **no da estrellas extra**.
- Datos: almacenes `challenges` y `messages` (IndexedDB **versión 5**, que solo añade almacenes). Todo se queda en el dispositivo. La lógica pura vive en `packages/challenges-engine`; el texto del adulto se lee con la voz del dispositivo (`messagePhrase` en `audio-engine`).

> **Pendiente de validar (pedagogía):** si completar un reto debería dar estrellas (hoy no, para no mezclar dos sistemas de recompensa), los límites (30 días, 500 estrellas, 140 letras) y el tono de los mensajes. Los límites están en `packages/challenges-engine/src/rules.ts`.

## Ejercicios generados

Cada ejercicio sale de `createGeneratedExerciseSource()` (`packages/exercise-generators`). Se genera con una semilla (`<sesión>:<posición>:<intento>`), así que la misma semilla da siempre el mismo ejercicio. El ejercicio guarda sus parámetros (cantidades y posición de cada objeto), el tema, las opciones y la solución, y la escena se dibuja solo a partir de eso: una recarga recupera exactamente la misma escena. Cada variante pasa validadores (opciones distintas y en rango, una única correcta, sin empates en comparar, objetos sin solaparse y dentro de márgenes); una variante inválida se regenera con `intento + 1` y nunca llega al niño.

| Plantilla | Nivel 1 | Nivel 2 | Cómo responde el niño |
|---|---|---|---|
| Contar | 1–5 objetos | 1–10 objetos | Elige la cifra (4 opciones); en el nivel 2, a veces la escribe con el teclado en pantalla |
| Comparar | 1–5, diferencia de al menos 2 | 1–10, diferencia de al menos 1 | Elige el grupo con más objetos |
| Sumar | dos grupos, total hasta 5 | dos grupos, total hasta 10 | Elige la cifra del total (4 opciones); en el nivel 2, a veces la escribe |
| Formas | «¿Dónde está el círculo?» entre 3 o 4 figuras derechas (círculo, cuadrado, triángulo, rectángulo) | «¿Cuál tiene la misma forma que el modelo?» o «¿Cuál tiene una forma distinta?», con figuras giradas | Toca una figura (una bandera de circo con la forma) y «¡Listo!» |
| Letras (Lectura) | Se oye el nombre de una vocal y se busca entre 3 mayúsculas (A E I O U) | Vocales y consonantes frecuentes (M P S L T) entre 4 mayúsculas | Toca una letra y «¡Listo!» |
| Sonidos (Lectura) | «¿Cuál empieza como SOL?»: el dibujo modelo y 3 dibujos | «¿Qué sílaba falta en PATO?»: el dibujo, «PA ?» y 3 sílabas | Toca un dibujo o una sílaba y «¡Listo!» |
| Series | Continuar un patrón AB («¿Qué va después?») en una fila de 5 a 7 figuras | Patrones ABB, ABC y AAB, y «¿Qué falta?» con el hueco en medio | Toca una de 3 figuras y «¡Listo!» |

**Formas (plantilla `shapes`, v1).** Tamaño, color y giro varían para que la niña generalice (un cuadrado girado sigue siendo un cuadrado), pero nunca delatan la respuesta: los colores de las opciones son distintos, el rectángulo tiene siempre una proporción de al menos 1,7 a 1 (nunca un «casi cuadrado»), en «la forma distinta» no se mezclan cuadrado y rectángulo y en «el modelo» la correcta cambia de color, tamaño y giro respecto al modelo. Las constantes y los nombres están en `packages/exercise-generators/src/shapes.ts`; el dibujo (`ShapeArt.tsx`) usa solo tokens. No admite teclado ni exposición breve. Contar figuras de una clase queda para un cambio posterior.

**Series (plantilla `series`, v1).** Una fila de 5 a 7 figuras del circo (círculo, cuadrado, triángulo, estrella y corazón, en seis colores) repite un patrón con un hueco («?»): en el nivel 1 solo AB y siempre al final; en el nivel 2 ABB, ABC o AAB, con el hueco al final o en medio. En cada ejercicio cambia una sola propiedad —la forma (mismo color) o el color (misma forma)—, nunca las dos. Siempre hay dos repeticiones completas a la vista y el validador (`readingsOf` en `packages/exercise-generators/src/series.ts`) comprueba que toda lectura posible de la serie (periodos de 2 a 4 con dos repeticiones visibles) da la misma figura en el hueco. Las 3 opciones son distintas e incluyen los demás valores del patrón como tentaciones. Se muestran en una sola fila también en la tableta en vertical. Sin teclado ni exposición breve. «¿Cuál no es del grupo?» no se añade: ya existe como «forma distinta» en formas 2 (ver `openspec/changes/add-patterns-and-logic`).

**Elegir y confirmar (RF20).** Tocar una opción solo la **elige** (borde grueso, estrella y la palabra «Elegida» para lectores de pantalla, no solo color); se puede cambiar tantas veces como se quiera y no se registra nada hasta pulsar «¡Listo!», que está deshabilitado mientras no hay nada elegido. Una doble pulsación registra un único intento. La máquina de actividad tiene los eventos `SELECT`, `CLEAR_SELECTION`, `TYPE_DIGIT`, `DELETE_DIGIT` y `CONFIRM` (`SUBMIT` queda como atajo de elegir y confirmar para pruebas y simuladores). La selección forma parte de la sesión guardada (`selection`): tras una recarga o una pausa se recupera la elección o el número escrito, y nunca se crea un intento por ello.

**Teclado numérico en pantalla (RF07).** Los ejercicios de contar y sumar de nivel 2 alternan, según la semilla, entre opciones y teclado (`answerMode` del ejercicio; sin el campo se trata como `options`). El teclado (`NumberKeypad`) tiene un visor grande, las cifras 0–9 y «Borrar», con un máximo de 2 cifras, y todo se contesta tocando, sin teclado físico. La lógica pura (`pressDigit`, `deleteDigit`, …) está en `packages/exercise-engine/src/keypad.ts`. Al elegir algo se oye el número («siete. Toca ¡Listo!» la primera vez en cada ejercicio).

**Estímulo visible, breve u oculto (RF21, RF22).** Cada ejercicio guarda su `exposure` (`visible`, `brief` u `hidden`, con la duración de cada exhibición). El ejercicio «mira y cuenta» (contar de nivel 2 con 1–5 objetos, solo en la práctica, ~40 % de las semillas elegibles; plantilla de contar v4) enseña los objetos 4 s (`BRIEF_EXPOSURE_MS`, pendiente de revisión pedagógica) y los tapa con una nube; «Volver a ver» los muestra otra vez y **es una ayuda**: cada repetición se cuenta, la respuesta queda con `firstTryUnaided = false` (da la estrella de responder, no la de «a la primera y sin ayuda», y no suma a las rondas de adaptación). El tiempo de exposición usa el reloj **activo** de la actividad, así que la pausa, la página oculta y una recarga lo paran y lo reanudan donde iba (`ActivitySession.stimulus`; lógica pura en `packages/exercise-engine/src/exposure.ts`; subestados `shown`/`brief`/`covered` de `presenting` y evento `SHOW_AGAIN`). Cada intento guarda `exposure` (qué se mostró, cuánto, qué seguía oculto, repeticiones y si había apoyo visual) y «Progreso», en el panel de la familia, incluye la tabla «Con y sin apoyo visual». El diagnóstico inicial nunca usa estímulos breves.

Los temas son «bosque encantado", «islas flotantes», «mar mágico» y «teatro de las estrellas» (un escenario de ballet con bailarinas, zapatillas de ballet y tutús), cada uno con tres objetos propios (ver `packages/exercise-generators/src/themes.ts` y `packages/exercise-renderers/src/assets/`). El tema se elige con la semilla y no cambia la parte matemática.

**Cómo añadir una plantilla nueva.**
1. En `packages/shared-types`, añade la habilidad a `Skill` y su variante a `ExerciseParams`.
2. En `packages/exercise-generators/src/templates/`, crea la plantilla (`build` devuelve el ejercicio o `null` si no cabe), regístrala en `TEMPLATES` (`generate.ts`) y en `SKILL_ROTATION` (`source.ts`), y amplía `validate.ts` y `combinationKey` con sus reglas. Sube su `version` cuando la cambies.
3. En `packages/exercise-renderers/src/`, crea la escena (usa `SceneSvg`, `ObjectsLayer` y `NumberOptions` de `scene.tsx`), añádela al `switch` de `ExerciseScene.tsx` y, si hace falta, ajusta `scene.css`. Cada objeto debe llevar `data-object`.
4. Añade pruebas de propiedades (100 variantes por nivel) y de componente, y la plantilla a `FULLEST` de `e2e/visual-review.spec.ts` y a las pruebas de `e2e/scenes.spec.ts`.
5. Los objetos o fondos nuevos van en `packages/exercise-renderers/src/assets/` con su fila en `assets/REGISTRO.md`.

**Fondo de circo y Nubo bailarina.** Todas las pantallas infantiles tienen de fondo la carpa de un circo (lona a rayas, banderines y luces cálidas, en `packages/ui/src/assets/CircusArt.tsx`) y, en la franja inferior reservada, una pista redonda con su barrera. Nubo, la nube, es una nube bailarina (tutú, lazo y zapatillas) con un gesto de ballet en cada uno de sus cinco estados.

**Bailarina acompañante.** Una bailarina original (componente `Ballerina` de `packages/ui`) baila en la pista de circo de la franja decorativa inferior: saluda en la bienvenida, se balancea mientras el niño trabaja, hace una pirueta al acertar, una reverencia de ánimo al fallar, se sienta en la pausa y celebra al terminar. Con movimiento reducido muestra posturas quietas. Es decorativa (`aria-hidden`) y nunca sale de la franja.

**Revisión visual.** `pnpm e2e` guarda además en `apps/web/test-results/visual/` una captura de cada plantilla y tema (`<tamaño>-escena-<plantilla>-<tema>.png`, con la variante de diez objetos, la más llena) y una con respuesta equivocada por plantilla (`…-error.png`), la bailarina en cada estado (`…-bailarina-<estado>.png`), Nubo en cada estado (`…-nubo-<estado>.png`) y las zapatillas y bailarinas contables ampliadas (`objeto-<plantilla>-ballet-stage.png`), en tableta vertical y escritorio. La CI las publica en el artefacto `visual-review`.

## Voz y sonido

Cada enunciado se lee en voz alta al presentarse y el altavoz (junto al enunciado) lo repite cuantas veces se pulse. La corrección («¡Magia!», «¡Casi! Era el diez.») también se lee y el siguiente enunciado espera a que termine. Los efectos (acierto, error suave, actividad completada) se sintetizan con la Web Audio API, sin archivos de audio (registrados en `assets/REGISTRO.md`). El sonido se detiene al pausar, al ocultar la pestaña y al terminar.

- **Voz actual:** la síntesis de voz del dispositivo (Web Speech API) en castellano (`es-ES`, si no cualquier `es`). Si el dispositivo no tiene voz en castellano la actividad funciona en silencio y no aparece el altavoz.
- **Interruptor:** «Sonido: sí/no» en la bienvenida y en la pausa; se guarda en `localStorage` (`nubo.sound`) en cada dispositivo.
- **Cómo probarla en un dispositivo:** abre la app, pulsa «Empezar» (el primer toque desbloquea el audio en Safari de iPad y Chrome) y comprueba que se oye el enunciado, que el altavoz lo repite y que al fallar se dice la solución. En Android hay que tener instalada una voz en castellano (Ajustes › Sistema › Idioma › Síntesis de voz); en iPad vale la voz del sistema.
- **Pruebas:** los tests usan un `speechSynthesis` falso (`e2e/helpers.ts`: `installFakeVoice`) que registra en `window.__spoken` lo leído; la voz y los efectos reales solo se comprueban a mano.
- **Sustituir la voz por audios grabados:** todo lo que se dice se describe como fragmentos con clave estable en `packages/audio-engine/src/catalog.ts` (`q-cuantas-f`, `obj-mushroom`, `num-10`, `fb-magia`…). Una grabación es un audio por clave; solo habrá que escribir un `Speaker` que reproduzca los clips (con la Web Audio API) en lugar de `createWebSpeechSpeaker`, sin tocar plantillas ni pantalla.

## Diplomas y recursos (RF16)

Los diplomas de cada materia se **derivan** de la práctica guardada en el dispositivo (sin almacenes nuevos): un diploma por objetivo consolidado, por 1, 5 y 10 actividades completadas y por rachas de 3 y 7 días. Al terminar una actividad que gana uno, Nubo lo dice con la voz (si el sonido está activado) y la niña los ve en «Mis diplomas» (`#/diplomas`, junto al Camerino). El panel de la familia tiene las secciones «Diplomas» y «Recursos» con selector de materia (`#/familia/diplomas/<materia>`); hoy solo existe Matemáticas, y otra materia es una entrada nueva en `packages/milestones-engine/src/subjects.ts`. Los umbrales y los textos son provisionales, pendientes de revisión pedagógica.

## Copia de seguridad

El progreso vive solo en el navegador del dispositivo (límite de esta fase, ver `Stack-Nubo.md`): borrar los datos del sitio lo elimina. En el panel de la familia, la sección «Copia de seguridad» (`#/familia/copia`) ofrece **Guardar copia** (un único archivo `nubo-copia-AAAA-MM-DD.json` con todos los almacenes de IndexedDB, recorridos por `objectStoreNames`; se comparte con la Web Share API donde la hay y si no se descarga) y **Restaurar copia**: el archivo se valida de forma estricta (formato, suma de control, esquema de su versión; se rechaza uno de una versión de base de datos más nueva y uno antiguo se migra con los mismos pasos que la app), se muestra un resumen (fecha, actividades, estrellas) y hace falta confirmar que **reemplaza** los datos actuales. El reemplazo es una sola transacción: si algo falla no cambia nada. No se restaura con una actividad o un diagnóstico a medias. El panel recuerda la fecha de la última copia. Sin red ni nube: los datos solo están en el dispositivo y en el archivo que guarda el adulto (no está cifrado). Código en `apps/web/src/storage/backup.ts` y `apps/web/src/family/BackupView.tsx`.

**Lectura (plantillas `letters` y `sounds`, v1; cambio `add-early-reading`).** Es la primera materia que no es Matemáticas: prelectura para 5 años en España (mayúsculas primero). Letras: se dice el nombre de la letra («Busca la letra eme») y se elige entre mayúsculas grandes con la tipografía de la aplicación; nunca van juntas letras que se parecen (I con L o T…, tabla `CONFUSABLE_LETTERS` en `packages/exercise-generators/src/reading.ts`). Sonidos: vocabulario cerrado de 13 palabras con su dibujo (`WordArt.tsx`), seis parejas que comparten la sílaba inicial (luna/lupa, casa/cama, pato/pala, sol/sopa, mano/mapa, oso/ojo) y «tomate» suelto; en el nivel 1 las tres opciones tienen iniciales distintas, y en el nivel 2 ninguna sílaba equivocada forma otra palabra del vocabulario. **La voz nunca dice un fonema aislado** (el navegador los pronuncia mal): solo palabras enteras, sílabas y nombres de letra, siempre como fragmentos del catálogo (`lt-`, `wr-`, `sy-`), de modo que unas grabaciones puedan sustituirlos. En el panel, Diplomas y Recursos cambian entre Matemáticas y Lectura; las actividades y las rachas siguen siendo de Matemáticas. Fuera de alcance: leer palabras, minúsculas, un diagnóstico de lectura.
