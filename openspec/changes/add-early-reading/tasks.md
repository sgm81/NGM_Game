# Tasks

## 1. Tipos, vocabulario, generación y validación

- [ ] 1.1 Añadir `letters` y `sounds` a `Skill`, los parámetros y las opciones `letter`/`word`/`syllable` en `shared-types`; ajustar `comboKeyOf` y la validación (RF19)
- [ ] 1.2 Vocabulario cerrado y letras (`reading.ts`): palabras, sílabas, género, parejas y letras confundibles; verificar con Vitest «vocabulario coherente»
- [ ] 1.3 Plantillas `letters` v1 y `sounds` v1 (D3–D5) y sus reglas de validación; verificar con Vitest «100 variantes por nivel», solución única, opciones distintas, sin iniciales repetidas, sin letras confundibles, sin sílaba distractora que forme palabra, reproducibilidad por semilla
- [ ] 1.4 Rotación de siete habilidades en el origen de ejercicios, con el diagnóstico en tres (D2, D8); verificar con Vitest «Rotación de habilidades» y «diagnóstico sin lectura»

## 2. Adaptación, materia, diplomas y recursos

- [ ] 2.1 Objetivos `letters-1/2` y `sounds-1/2`, prerrequisitos, nombres, turno por siete y `SKILL_SUBJECT` en `adaptive-engine`; verificar con Vitest consolidar, seguir y recuperar en lectura y recálculo determinista
- [ ] 2.2 Materia «Lectura» en `subjects.ts`, sus guías (`READING_GUIDES`) y diplomas por objetivo (D1, D8); verificar con Vitest «un hito y una guía por objetivo», «Matemáticas conserva sus hitos» y sin enlaces
- [ ] 2.3 Motivos `letters` y `sounds` en `DiplomaArt` y su asociación en la aplicación; verificar con Vitest de componente

## 3. Dibujo, escena y voz

- [ ] 3.1 `WordArt` con las 13 palabras (D6) solo con tokens y su fila en `REGISTRO.md`; verificar `hardcoded-colors` y `registry`
- [ ] 3.2 `LettersScene` y `SoundsScene` y estilos (horizontal y vertical), `ExerciseScene` y nombres accesibles; verificar con Vitest de componente «tocar elige, no envía», «nombre accesible», «modelo no pulsable»
- [ ] 3.3 Catálogo `lt`, `wr`, `sy` y frases de enunciado, elección y corrección (D7); verificar con Vitest «lo dicho coincide con lo escrito» en 100 variantes y «ningún fragmento es un fonema aislado»

## 4. Panel y textos

- [ ] 4.1 Títulos «Letras» y «Sonidos» en el progreso, total de 14, selector de materia con Lectura y textos de la aplicación; actualizar las pruebas que cuentan objetivos; verificar con Vitest del panel

## 5. Recorridos y capturas

- [ ] 5.1 e2e solo con tacto: ejercicios de letras y sonidos de ambos niveles; actividad con la rotación de siete; panel con el cambio de materia en Diplomas y Recursos; sin desplazamiento ni solape con la bailarina a 1280×800 y 820×1180
- [ ] 5.2 Capturas a `apps/web/test-results/visual/` de letras, sonido inicial y sílabas en ambos tamaños, revisarlas (cada dibujo reconocible) y corregir
- [ ] 5.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4175`)

## Workflow follow-up

- Revisión pedagógica: proporción de lectura en la actividad, vocabulario, orden de niveles, textos de las guías.
- Siguiente paso: nivel «leer palabras» con minúsculas.
- Archivar tras la fusión.
