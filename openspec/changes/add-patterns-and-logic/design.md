# Design

## Context

Los ejercicios son `Exercise` con `params` por plantilla; escena, opciones, solución, voz y corrección salen de los mismos parámetros. La adaptación deriva su estado de los intentos, los diplomas se derivan del estado y el panel agrupa objetivos por habilidad. `add-shapes` ya enseñó el camino completo de una habilidad nueva (tipos, plantilla y validación, escena, voz, objetivos, rotación, diplomas, guías, panel y e2e); `series` lo repite con la misma forma.

## Goals / Non-Goals

**Goals:** una habilidad más que reutilice sin cambios la regla de adaptación, los diplomas, los recursos y el flujo «elegir y confirmar»; series inequívocas para una niña de 5 años; una prueba que demuestre que no hay otra lectura posible del patrón.
**Non-Goals:** ver proposal («¿cuál no es del grupo?», patrones que crecen, series numéricas).

## Decisions

### D1. Modelo de datos

`Skill` añade `'series'`. Parámetros: `{ template: 'series', task: 'next' | 'missing', pattern: 'AB' | 'ABB' | 'ABC' | 'AAB', attribute: 'shape' | 'color', sequence: SeriesItem[], gap: number, choices: SeriesItem[] }` con `SeriesItem = { kind: circle | square | triangle | star | heart, color }` (los seis colores de `ShapeColor`). `sequence` es la serie **completa** (5–7 elementos) y `gap` el índice que se oculta; la solución es `sequence[gap]`. Las opciones del ejercicio son `choices` en orden, con id `s0…s2` y `kind: 'item'`; la etiqueta es el nombre accesible («estrella», «celeste»; ver D4). El objetivo es `series-1` / `series-2`, mostrados como «series 1» y «series 2». `comboKey`: `series:<nivel>:<tarea>,<patrón>,<atributo>,<elementos de la serie>`.

### D2. Niveles y tareas

- Nivel 1: patrón `AB`, tarea `next` (hueco al final), serie de 5, 6 o 7 elementos.
- Nivel 2: patrón `ABB`, `ABC` o `AAB` a partes iguales, y tarea `next` o `missing` (50 %). Serie de 7 elementos con unidad de 3 (dos repeticiones y media a la vista, hueco incluido). `missing`: el hueco no es el primero ni el último y deja una repetición completa antes de él.
- Una sola dimensión (`attribute`): `shape` (formas distintas, todas del mismo color elegido al azar) o `color` (todas de la misma forma elegida al azar, colores distintos). Los valores de A, B y C son siempre distintos entre sí. Las unidades más largas (ABCD) y los patrones con dos atributos quedan fuera.
- Opciones (3): la solución, los demás valores del patrón (así «repetir el último» o «el otro» son tentaciones reales) y, para completar hasta 3, un valor nuevo de la dimensión. Nunca dos opciones iguales.

### D3. Validación: la unidad del patrón es inequívoca

`validateExercise` añade las reglas de `series`: tarea y patrón permitidos por nivel, 5–7 elementos, `gap` válido, una sola dimensión (las figuras comparten color o comparten forma según `attribute`), letras distintas con valores distintos, `sequence` coherente con `pattern`, opciones distintas con etiqueta, solución única y coincidente, `prompt` coincidente.

**Lecturas posibles.** Con la serie visible `v` (la serie sin el hueco), un periodo `p` entre 2 y 4 es una *lectura admitida* si hay al menos dos repeticiones a la vista (`2p ≤ |v|`) y los elementos visibles en posiciones congruentes módulo `p` son iguales. Cada lectura admitida dice qué va en el hueco: el elemento visible de una posición congruente (si no hay ninguna, no lo determina). La serie es **inequívoca** si existe al menos una lectura admitida, todas determinan el hueco y todas dan el mismo elemento, que es la solución. Eso excluye, p. ej., que ABAB… pueda leerse también con otro periodo que cambie la respuesta, y las series de un solo valor. Se prueba con 100 variantes por nivel y tarea (más una batida amplia) y con casos construidos a mano que deben fallar.

### D4. Dibujo y escena

`SeriesArt` (`SeriesTile`) dibuja una ficha 100×100: un cuadrado redondeado de tela crema con la figura en el centro (círculo, cuadrado, triángulo, estrella de cinco puntas o corazón) con contorno de tinta, sombra y brillo (`ArtPart`), solo con tokens, y una variante de hueco con «?» sobre un borde discontinuo. Original; fila nueva en `REGISTRO.md`. Colores: los seis de `ShapeColor` (reutiliza `SHAPE_COLOR_TOKEN`). Nombre accesible de una figura: en patrón de forma, «estrella»; en patrón de color, «círculo celeste» (forma y color), de modo que el color nunca sea la única señal en una lectura de pantalla.

`SeriesScene` (`.nubo-exercise[data-template='series']`) muestra la serie como una lista no pulsable (`role="img"` con la descripción de la serie y «hueco» donde falta), en **una sola fila** con fichas de ancho `min(100%/n, tope)` que ocupa todo el ancho útil, y debajo las 3 opciones como `OptionCard` variante `group`. La serie nunca hace saltar de línea: con 7 fichas en 820 px de ancho útil (≈ 700 px) salen fichas de ≈ 88 px; en 1280×800 se limita por la altura de la escena (`--scene-h`). Misma altura de escena que el resto, para no mover la cabecera.

### D5. Rotación y adaptación

`SKILLS` pasa a `[contar, comparar, sumar, formas, series]` y la rotación del ejercicio y `turnSkillOf` usan su longitud (5). El diagnóstico inicial conserva su rotación de 3 (`ASSESSMENT_SKILLS`) y sus 9 preguntas; series queda en `series-1` sin decisión de colocación. La regla (ventanas de 5; 4–5 consolida, 2–3 sigue, 0–1 recupera) no cambia. Con 5 habilidades cada una recibe un ejercicio de cada cinco: la ventana de cinco de series tarda ≈ 25 ejercicios de actividad en cerrarse. Datos antiguos: ver «Efecto sobre datos antiguos» en la propuesta.

### D6. Voz

Prefijo `sr` en el catálogo: figuras nuevas (`sr-star`, `sr-heart`; círculo, cuadrado y triángulo reutilizan `sh-*`), los seis colores (`sr-berry`… «granate, dorado, celeste, menta, violeta, teja»), `q-que-va-despues` («¿Qué va después?»), `q-que-falta` («¿Qué falta?») y `fb-casi-era-la` («¡Casi! Era la»). Géneros: la estrella es femenina («la estrella»); el círculo, el cuadrado, el triángulo y el corazón son masculinos; los colores son masculinos («el celeste»). El enunciado reutiliza «Toca la figura.». Al elegir una opción se dice el valor de la dimensión (la figura o el color), y la corrección dice «¡Casi! Era la estrella.» / «¡Casi! Era el celeste.». Una prueba exige que lo escrito y lo dicho coincidan en 100 variantes por nivel y tarea.

### D7. Diplomas, recursos y panel

`subjects.ts` crea un hito por objetivo: basta con que `objectives` incluya `series-1` y `series-2`. `DiplomaArt` añade el motivo `series` (nivel 1: cuatro fichas alternando dos figuras; nivel 2: una fila ABC con la tercera repetida). Las guías de `resources.ts` añaden `series-1` y `series-2`. El panel agrupa por `SKILLS`; el título «Series» sale de `SKILL_TITLES`.

### D8. «¿Cuál no es del grupo?» queda fuera

Clasificar por una propiedad ya se practica en `shapes-2` («¿Cuál tiene una forma distinta?»). Una versión por color o por tamaño sería otra plantilla casi igual y haría la rotación más larga sin enseñar nada nuevo. Se documenta como candidata de un cambio posterior.

## Risks / Trade-offs

- Los patrones de color dependen del color: un daltonismo severo puede confundir dos colores. Los seis tienen luminosidad distinta y las opciones llevan su nombre accesible, pero conviene una revisión con una persona especialista.
- Rotación de 5 habilidades: cada habilidad se practica menos a menudo; ver la propuesta. Los umbrales siguen pendientes de revisión.
- Una serie de 7 fichas en una tableta vertical es lo más ancho que se muestra; si en la práctica resulta pequeña, se baja a 6 en un solo sitio (`MAX_SEQUENCE`).
