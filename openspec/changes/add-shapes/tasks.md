# Tasks

## 1. Tipos, generación y validación

- [x] 1.1 Añadir `shapes` a `Skill`, los parámetros de formas y la opción de tipo `shape` en `shared-types`; ajustar `comboKeyOf` y `groupsOf`/`validate` (RF19)
- [x] 1.2 Plantilla `shapes` v1 (niveles 1 y 2, tareas `name`/`match`/`odd`, proporción mínima del rectángulo, sin pistas de color o tamaño) y reglas de validación (D1–D3); verificar con Vitest «100 variantes por nivel y tarea», solución única, opciones distintas, reproducibilidad por semilla, «rectángulo ≥ 1,7», «sin cuadrado con rectángulo en la distinta», «correcta distinta del modelo en color, tamaño y giro»
- [x] 1.3 Rotación de cuatro habilidades en el origen de ejercicios, con el diagnóstico en tres (D5); verificar con Vitest «Rotación de habilidades» y «diagnóstico sin formas»

## 2. Adaptación, diplomas y recursos

- [x] 2.1 Objetivos `shapes-1`/`shapes-2`, prerrequisitos, nombres y turno por 4 habilidades en `adaptive-engine`; verificar con Vitest consolidar, seguir y recuperar en formas, `formas 2 ← formas 1`, y recálculo determinista
- [x] 2.2 Guías de `shapes-1` y `shapes-2` en `milestones-engine` y diplomas por objetivo (D7); verificar con Vitest «Consolidar formas 1», un hito y una guía por objetivo, sin enlaces
- [x] 2.3 Motivo `shapes` en `DiplomaArt` y su asociación en la aplicación; verificar con Vitest de componente

## 3. Dibujo, escena y voz

- [x] 3.1 `ShapeArt` (D4) solo con tokens y su fila en `REGISTRO.md`; verificar `hardcoded-colors` y `registry`
- [x] 3.2 `ShapesScene` y estilos (modelo, 4 opciones, horizontal y vertical), `ExerciseScene` y nombres accesibles; verificar con Vitest de componente «tocar elige, no envía», «nombre accesible», «modelo no pulsable»
- [x] 3.3 Catálogo `sh`, frases de enunciado, elección y corrección con género correcto (D6); verificar con Vitest «lo dicho coincide con lo escrito» en 100 variantes y el catálogo completo

## 4. Panel y textos

- [x] 4.1 Título «Formas» en el progreso y el total de 8; textos de la aplicación; actualizar las pruebas que cuentan objetivos; verificar con Vitest del panel

## 5. Recorridos y capturas

- [x] 5.1 e2e solo con tacto: completar ejercicios de formas de los dos niveles (nombre, modelo, distinta) y verlos en el panel y en los diplomas; sin desplazamiento ni solape con la bailarina a 1280×800 y 820×1180
- [x] 5.2 Capturas a `apps/web/test-results/visual/` de formas en ambos tamaños, revisarlas y corregir
- [x] 5.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4174`)

## Workflow follow-up

- Revisión pedagógica de niveles, giros y textos de las guías.
- Archivar tras la fusión.
