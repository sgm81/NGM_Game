# Design

## Context

Los ejercicios son `Exercise` con `params` por plantilla; escena, opciones, solución, voz y corrección salen de los mismos parámetros. La adaptación deriva su estado de los intentos, los diplomas del estado y el panel agrupa por habilidad. `add-shapes` y `add-patterns-and-logic` ya fijaron el camino completo de una habilidad nueva; «restar» lo repite y reutiliza la escena de objetos de contar y sumar, las opciones numéricas y el teclado.

## Goals / Non-Goals

**Goals:** una habilidad más sin tocar la regla de adaptación; que quitar se vea de forma evidente a tamaño tableta y sin depender de la animación; reutilizar temas, colocación de objetos, opciones, teclado y voz.
**Non-Goals:** ver proposal (cero, restas de memoria, exposición breve).

## Decisions

### D1. Modelo de datos

`Skill` añade `'subtraction'`. Parámetros: `{ template: 'subtraction', a, b, objects: ScenePoint[], removed: number[] }` con `a` el minuendo, `b` el sustraendo, `objects` las `a` posiciones (todas se dibujan) y `removed` los `b` índices (distintos, ordenados) de los objetos que se van. Resultado `a − b`. Id de solución `n<resultado>`, igual que sumar. Objetivos `subtraction-1`/`subtraction-2`, nombre «restar (nivel N)». `comboKey`: `subtraction:<nivel>:<a>,<b>`. Versión de plantilla 1.

### D2. Niveles y rangos

- Nivel 1: `a` en 2..5, `b` en 1..a−1. Respuesta `options`.
- Nivel 2: `a` en 2..10, `b` en 1..a−1. Respuesta `options` o `keypad` (`pickAnswerMode`, último sorteo, así el resto de la variante no depende de él).
- Resultado `a − b` en 1..a−1: nunca negativo ni cero. El resultado cabe en las opciones 1..máximo (`numberOptions`) y en el teclado (≤ 2 cifras).
- **Cero**: se deja fuera y se señala como decisión abierta (ver proposal). Exigiría el 0 como opción y tecla y un enunciado distinto («¿cuántos quedan? ¡Ninguno!»).
- Los objetos que se van se eligen al azar entre los `a` (no los últimos): evita que «los de la derecha» sea una regla; la distribución se prueba con 100 variantes.

### D3. Colocación de objetos

Una sola capa de `a` objetos en `FULL_AREA` con `placeObjects` y el radio de contar/sumar (`OBJECT_RADIUS`). `groupsOf` devuelve `[{ points: objects, area: FULL_AREA }]` y `radiusFor('subtraction')` el mismo radio, así que la validación de solape y márgenes es la existente. 10 objetos caben en el área completa, como en contar nivel 2.

### D4. Escena: la resta se ve sin movimiento

`SubtractionScene` reutiliza `SceneSvg`/`ObjectsLayer` con una lista `removed`. Los objetos que se van se dibujan en su sitio en un grupo `data-removed` y:
- **Nivel 1**: atenuados (opacidad ≈ 0,35) y **tachados con una cruz** gruesa en `--color-circus-berry` con contorno claro.
- **Nivel 2**: solo atenuados (opacidad ≈ 0,22), sin cruz: «desvanecidos».
La animación suave (≈ 0,9 s, tras ≈ 0,5 s con todos a la vista) lleva cada objeto a su estado final subiendo unas unidades; con `prefers-reduced-motion: reduce` no hay animación y se muestra directamente el estado final. El estado final es el mismo con y sin animación, y no depende solo del color (opacidad, cruz en nivel 1, `data-removed`). Un lector de pantalla recibe una descripción de la escena fuera del SVG («Había N, se van M»), no pulsable.
Los objetos presentes no se mueven. Misma altura de escena y de opciones que sumar: sin desplazamiento ni solape en 1280×800 y 820×1180 (el teclado y las opciones reutilizan los estilos de sumar, `data-template='subtraction'` en las mismas reglas).

### D5. Prerrequisitos y rotación

`subtraction-1 ← counting-1`: restar quitando exige contar lo que queda; no se exige sumar porque no se apoya en juntar. `subtraction-2 ← subtraction-1`. `SKILLS` y `SKILL_ROTATION` terminan en `subtraction` (sexta): conserva el turno de las cinco anteriores. `ASSESSMENT_SKILLS` no cambia (D6). Con seis habilidades cada una recibe un ejercicio de cada seis; la ventana de cinco de restar tarda ≈ 30 ejercicios de actividad. Datos antiguos: ver propuesta.

### D6. Diagnóstico inicial

No incluye restar: la prueba tiene 9 preguntas de contar, comparar y sumar; añadir una cuarta habilidad la alargaría un tercio para un niño de 5 años. Restar empieza en `subtraction-1`, como formas y series, sin decisión de colocación.

### D7. Voz

Fragmentos nuevos: `q-se-van-algunas` («Se van algunas»), `q-se-van-algunos` («Se van algunos»), `q-cuantas-quedan-f` («¿Cuántas quedan?») y `q-cuantos-quedan-m`. El enunciado = «Se van algunas|algunos» + objeto en plural + «¿Cuántas|Cuántos quedan?». Género desde `ObjectKindInfo.gender`. Elegir una opción dice su número y la corrección usa «¡Casi! Era el tres.» (ya existente). Una prueba exige que lo escrito y lo dicho coincidan en 100 variantes por nivel.

### D8. Diplomas, recursos y panel

`objectives` incluye `subtraction-1/2` y el hito sale derivado. `DiplomaArt` añade el motivo `subtraction` (nivel 1: tres puntos, uno tachado; nivel 2: dos filas con dos tachados). `resources.ts` añade dos guías. El panel agrupa por `SKILLS` con el título «Restar».

## Risks / Trade-offs

- «Se van algunas…» no dice cuántas: el niño debe mirar la escena; se asume porque cantidades en voz exigirían género de los numerales.
- Atenuado + cruz puede parecer «objeto roto»; la cruz solo en nivel 1 y la guía a la familia explican la idea. Revisión pedagógica pendiente.
- Rotación de 6 habilidades: cada una se practica menos a menudo; los umbrales siguen pendientes de revisión.
