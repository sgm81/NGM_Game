# Design

## Context

Los ejercicios son `Exercise` con `params` por plantilla; escena, opciones, solución, voz y corrección salen de los mismos parámetros. La adaptación deriva su estado de los intentos (`deriveState`), los diplomas se derivan del estado (`earnedDiplomas`) y el panel agrupa objetivos por habilidad. Contar, comparar y sumar rotan por posición (`índice mod 3`).

## Goals / Non-Goals

**Goals:** una habilidad más que reutilice sin cambios la regla, los diplomas, los recursos y el flujo «elegir y confirmar»; figuras inequívocas para una niña de 5 años; variaciones que enseñen a generalizar.
**Non-Goals:** ver proposal (contar figuras, exposición breve, más formas).

## Decisions

### D1. Modelo de datos

`Skill` añade `'shapes'`. Parámetros: `{ template: 'shapes', task: 'name' | 'match' | 'odd', shapes: ShapeSpec[], target?: ShapeKind, model?: ShapeSpec }`, con `ShapeSpec = { kind: circle|square|triangle|rectangle, color, size: small|medium|large, rotation (grados enteros, 0–359), aspect? (solo rectángulo, ancho/alto) }`. Las opciones son las propias figuras, en el orden mostrado, con id `f0…f3` y `kind: 'shape'`; la etiqueta es el nombre de la forma («círculo»). La solución se calcula de los parámetros: `name` → la figura de la forma `target`; `match` → la única figura con la forma del `model`; `odd` → la única de forma distinta de las otras tres. El objetivo es `shapes-1` / `shapes-2` (convención `<habilidad>-<nivel>`); se muestran como «formas 1» y «formas 2». `comboKey`: `shapes:<nivel>:<tarea>,<formas de las opciones>,<modelo>`.

### D2. Niveles

- Nivel 1, tarea `name`: 3 o 4 formas distintas (sorteadas), una es `target` (50 % de posiciones). Giro 0, color distinto en cada figura, tamaños libres. Los cuatro nombres aparecen como objetivo.
- Nivel 2, tarea `match` u `odd` (50 %). Giro libre (círculo: 0, no se aprecia). `match`: el modelo tiene una de las 4 formas y las 4 opciones son las 4 formas, una por clase: la correcta difiere del modelo en color, tamaño y giro (≥ 30°), y otra opción comparte el color del modelo y otra su tamaño, para que no sirva fijarse en ellos. `odd`: 3 figuras de una forma y 1 de otra; nunca cuadrado con rectángulo; 4 colores distintos; los tamaños no pueden dejar sola a la distinta (la regla «las otras tres iguales y la distinta, otra» se rechaza).
- Rectángulo: proporción ancho/alto entre 1,7 y 2,2 en todos los niveles; un rectángulo girado 90° sigue siendo un rectángulo.

### D3. Validación

`validateExercise` añade las reglas de `shapes` (4 opciones en nivel 2 y 3–4 en el 1, opciones y especificaciones distintas, solución única y coincidente, proporciones, color/tamaño no delatores, giros por nivel). Las etiquetas de opciones de formas pueden repetirse (tres círculos), así que para ellas se exige la distinción de la especificación en vez de la de la etiqueta. Prueba de propiedad: 100 variantes por nivel y tarea (más una batida amplia) con las mismas comprobaciones.

### D4. Dibujo y escena

`ShapeArt` dibuja cada figura en un lienzo 100×100 como una bandera de circo colgada de una cuerda (tela color crema con ribete dorado y flecos), con la forma en el centro, contorno de tinta, sombra y brillo (`ArtPart`). Cada forma tiene un área de referencia parecida y un radio circunscrito ≤ 44 (36 tras escalar a «grande»), para que girar no la recorte. Tamaños 0,7 / 0,85 / 1. Colores: seis tokens (`circus-berry`, `gold`, `sky`, `mint`, `dusk-2`, `encourage`). El nombre accesible de cada opción es «forma + color». `ShapesScene` muestra las opciones como botones (`OptionCard` variante `group`) y, en `match`, el modelo (no pulsable) sobre las opciones; en horizontal, modelo a la izquierda y opciones 2×2. Altura bajo el mismo `--scene-h` que el resto, para no mover la cabecera.

### D5. Rotación y adaptación

`SKILLS` pasa a `[contar, comparar, sumar, formas]` y la rotación del ejercicio y `turnSkillOf` usan su longitud (4). El diagnóstico inicial conserva su propia rotación de 3 habilidades (`ASSESSMENT_SKILLS`) y sus 9 preguntas; `placeSkills` ya ignora las habilidades sin respuestas, así que formas queda en `shapes-1` sin decisión de colocación. La regla (ventanas de 5; 4–5 consolida, 2–3 sigue, 0–1 recupera) no cambia. Con 4 habilidades cada una recibe un ejercicio de cada cuatro: la ventana de cinco de formas tarda más en cerrarse (≈ 20 ejercicios de actividad).

### D6. Voz

Prefijo `sh` en el catálogo: nombres de las cuatro formas (`sh-circulo`…), `q-donde-esta-el` («¿Dónde está el»), `q-misma-forma` («¿Cuál tiene la misma forma que el modelo?»), `q-forma-distinta` («¿Cuál tiene una forma distinta?») y `q-toca-la-figura` («Toca la figura.»). Las cuatro formas son masculinas («el círculo, el cuadrado, el triángulo, el rectángulo»); «forma» y «figura» son femeninas. La corrección reutiliza «¡Casi! Era el» + nombre. Al elegir una figura se dice su nombre (el narrador recibe el ejercicio para resolver `f2`). Una prueba exige que lo escrito y lo dicho coincidan en 100 variantes.

### D7. Diplomas, recursos y panel

`subjects.ts` ya crea un hito por cada objetivo: basta con que `objectives` incluya `shapes-1` y `shapes-2`. `DiplomaArt` añade el motivo `shapes` (nivel 1: círculo, cuadrado y triángulo en una fila; nivel 2: las cuatro con una girada). Las guías de `resources.ts` añaden `shapes-1` y `shapes-2` con el mismo formato. El panel agrupa por `SKILLS` y su título («Formas») sale de `SKILL_TITLES`.

## Risks / Trade-offs

- Un cuadrado muy girado parece un rombo; es intencionado (generalizar) y por eso el nivel 1 va siempre derecho. Si en la práctica confunde, se limita el giro; el límite vive en un solo sitio.
- Rotación de 4 habilidades: ver «Efecto sobre datos antiguos» en la propuesta.
- Los umbrales de adaptación siguen pendientes de revisión de un especialista; este cambio no los toca.
