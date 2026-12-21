# Design

## Context

Los ejercicios son `Exercise` con `params` por plantilla; escena, opciones, solución, voz y corrección salen de los mismos parámetros. La adaptación deriva su estado de los intentos, los diplomas se derivan del estado y el panel agrupa objetivos por habilidad. Hasta ahora todo es Matemáticas: `subjects.ts` solo tiene una materia, y `SKILLS` (orden de turnos) coincide con la rotación del generador.

## Goals / Non-Goals

**Goals:** una materia nueva que reutilice la regla, los diplomas, los recursos y el flujo «elegir y confirmar»; ejercicios inequívocos para una niña de 5 años; una voz que nunca diga un fonema suelto.
**Non-Goals:** ver proposal.

## Decisions

### D1. Materias y habilidades

`adaptive-engine` añade `SKILL_SUBJECT: Record<Skill, 'matematicas' | 'lectura'>` y `skillsOfSubject()`. `subjects.ts` construye cada materia con los objetivos de sus habilidades: Matemáticas conserva sus 10 objetivos y sus hitos de actividades y rachas; **Lectura** tiene los 4 objetivos nuevos, sus guías y `countsSessions: false`. Con el selector del panel ya parametrizado por materia, solo hace falta que `SUBJECTS` tenga dos entradas; los diplomas, las guías y los hitos cambian al elegir.

### D2. Mezcla de materias en la actividad

**Decisión: una sola rotación por posición de siete turnos** (`contar, comparar, sumar, formas, series, letras, sonidos`), dentro de la misma actividad de 10 minutos. Alternativa descartada: una materia por actividad (el niño no elige y habría días sin matemáticas o sin lectura, y las sesiones no llevan materia). Se añaden las habilidades de lectura al final para no cambiar el orden de las ya existentes. `SKILLS`, `SKILL_ROTATION` y `turnSkillOf` usan la misma lista. Cada habilidad recibe un turno de cada siete; la ventana de cinco de una habilidad de lectura tarda ≈ 35 ejercicios en cerrarse, lo que equivale a unas 2 actividades. **Pendiente de revisión pedagógica**: proporción lectura/matemáticas, y si las habilidades de lectura deben ir más seguidas o intercaladas entre las de matemáticas.

### D3. Modelo de datos

`Skill` añade `'letters' | 'sounds'`.
- `letters`: `{ template: 'letters', target: LetterId, letters: LetterId[] }`, con `LetterId` una de `A E I O U M P S L T` (mayúscula). Opciones `l0…l3`, `kind: 'letter'`, etiqueta = nombre de la letra («a», «eme»).
- `sounds`: `{ template: 'sounds', task: 'initial', target: WordId, words: WordId[] }` (nivel 1; opciones `w0…w2`, `kind: 'word'`, etiqueta = la palabra) o `{ template: 'sounds', task: 'syllable', word: WordId, syllables: string[] }` (nivel 2; opciones `y0…y2`, `kind: 'syllable'`, etiqueta = la sílaba en minúscula, que se dibuja en mayúscula).
La solución se calcula de los parámetros. Objetivos `letters-1`, `letters-2`, `sounds-1`, `sounds-2`; nombres «letras» y «sonidos». `comboKey`: `letters:<nivel>:<objetivo>,<letras>` / `sounds:<nivel>:<tarea>,<palabra>,<opciones>`.

### D4. Vocabulario

Lista cerrada en `exercise-generators/reading.ts`: 13 palabras de dos sílabas (luna, lupa, casa, cama, pato, pala, sol, sopa, mano, mapa, oso, ojo) más tomate; cada una con su sílaba inicial, sus sílabas y su género. Seis pares comparten sílaba inicial (LU: luna/lupa, CA: casa/cama, PA: pato/pala, SO: sol/sopa, MA: mano/mapa, O: oso/ojo): son los únicos objetivos posibles del nivel 1; tomate, sin pareja, solo aparece como distractor. Son palabras concretas, de objetos que un niño de 5 años ve cada día, sin marcas ni personajes. Cada dibujo es reconocible sin texto (D6).

### D5. Niveles y reglas de validación

- `letters` 1: 3 vocales distintas, una es `target`. `letters` 2: 4 letras de las diez, distintas, con `target` en cualquier posición; al menos una consonante entre las opciones en la mitad de los casos. Pares confundibles a la vista que no pueden coincidir en el mismo ejercicio: I–L, I–T, M–N, P–R, P–B, E–F, O–Q, O–C, O–D, U–V, M–W, S–Z. (De ellos, solo I–L e I–T pueden darse con el alfabeto actual; la tabla ya sirve a la ampliación.)
- `sounds` 1: la palabra modelo `target` tiene pareja; las 3 opciones son: la pareja (correcta) y dos palabras de iniciales distintas entre sí y distintas de la del modelo (nunca mismo comienzo «S» en sol y sapo, por ejemplo). Ninguna opción es el propio modelo.
- `sounds` 2: palabra de dos sílabas (todas menos «sol» y «tomate») con dibujo; se muestra su primera sílaba y un hueco; las 3 opciones son la segunda sílaba correcta y dos segundas sílabas de otras palabras, de letras iniciales distintas, de modo que **ninguna sílaba distractora forma otra palabra del vocabulario** con la primera (PA-LA no puede ser opción de «pato»).
- `validateExercise` añade estas reglas y comprueba que opciones, parámetros y solución coinciden; prueba de propiedad con 100 variantes por nivel.

### D6. Dibujo y escena

`WordArt` (en `exercise-renderers/assets`) dibuja las 13 palabras en un lienzo 100×100 sobre una ficha de tela crema (como las de series), con el objeto siempre grande, en el centro y con el contorno de tinta de todos los dibujos; solo tokens de color. `LettersScene` muestra las letras como botones grandes con la letra en mayúscula en la tipografía de la aplicación (Fredoka), sobre ficha crema; `SoundsScene` muestra, en nivel 1, el modelo (no pulsable) con los 3 dibujos como opciones y, en nivel 2, el dibujo con la palabra en sílabas y el hueco, y las 3 sílabas como botones. Altura bajo el mismo `--scene-h` que las demás escenas, para que la cabecera no se mueva ni se solape con la bailarina. Los nombres accesibles dicen «letra eme», «sílaba to» o la palabra.

### D7. Voz

**Nunca se pide a la voz un fonema aislado.** El navegador pronuncia mal «/m/» o «mmm»: la voz solo dice palabras enteras, sílabas (MA, TO) o nombres de letra. Catálogo nuevo: `lt-a … lt-te` (nombre de cada letra: «a», «e», «i», «o», «u», «eme», «pe», «ese», «ele», «te»), `wr-<palabra>` (la palabra) y `sy-<sílaba>` (la sílaba en minúscula), más las frases `q-busca-la-letra` («Busca la letra»), `q-toca-la-letra`, `q-cual-empieza-como` («¿Cuál empieza como»), `q-toca-el-dibujo`, `q-que-silaba-falta` («¿Qué sílaba falta en»), `q-toca-la-silaba` y `fb-casi-era` («¡Casi! Era»). Al elegir una letra, palabra o sílaba se dice su nombre; la corrección dice la solución. Todo pasa por `Speaker` y el catálogo: **una grabación futura sustituye cada fragmento por clave** sin cambiar la lógica. Una prueba exige que lo escrito y lo dicho coincidan en 100 variantes.

### D8. Adaptación, diagnóstico, diplomas y panel

`SKILLS` pasa a siete habilidades; `ASSESSMENT_SKILLS` conserva tres, y `placeSkills` ya ignora las habilidades sin respuestas. Prerrequisitos: `letters-2 ← letters-1`, `sounds-2 ← sounds-1`. `DiplomaArt` añade los motivos `letters` (nivel 1: A E I; nivel 2: A M S con una estrella) y `sounds` (nivel 1: un sol y una luna con una nota; nivel 2: un sol con sílaba SO). Las guías se añaden a `resources.ts` como `READING_GUIDES` con una guía general por materia. El panel agrupa por habilidad y su título sale de `SKILL_TITLES`.

## Risks / Trade-offs

- El navegador puede pronunciar mal «e» o «o» sueltas; por eso la voz dice «a», «e», «i», «o», «u» con el mismo texto del catálogo y es fácil sustituirlas por grabaciones.
- Siete turnos diluyen las matemáticas: ver D2 (revisión pedagógica).
- Los umbrales de adaptación siguen pendientes de revisión de un especialista; este cambio no los toca.
