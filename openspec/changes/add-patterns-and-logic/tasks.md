# Tasks

## 1. Tipos, generación y validación

- [ ] 1.1 Añadir `series` a `Skill`, los parámetros de series y la opción de tipo `item` en `shared-types`; ajustar `comboKeyOf`, `groupsOf` y `radiusFor` (RF19)
- [ ] 1.2 Plantilla `series` v1 (niveles 1 y 2, patrones AB/ABB/ABC/AAB, tareas `next`/`missing`, una sola dimensión, opciones con distractores del patrón) y reglas de validación con la comprobación de lecturas (D1–D3); verificar con Vitest «100 variantes por nivel y tarea», solución única, opciones distintas, reproducibilidad por semilla, una dimensión, «sin ambigüedad de periodo» y casos ambiguos construidos a mano que deben fallar
- [ ] 1.3 Rotación de cinco habilidades en el origen de ejercicios, con el diagnóstico en tres (D5); verificar con Vitest «Rotación de habilidades» y «diagnóstico sin series»

## 2. Adaptación, diplomas y recursos

- [ ] 2.1 Objetivos `series-1`/`series-2`, prerrequisitos, nombres y turno por 5 habilidades en `adaptive-engine`; verificar con Vitest consolidar, seguir y recuperar en series, `series 2 ← series 1` y recálculo determinista
- [ ] 2.2 Guías de `series-1` y `series-2` en `milestones-engine` y diplomas por objetivo (D7); verificar con Vitest «Consolidar series 1», un hito y una guía por objetivo, sin enlaces
- [ ] 2.3 Motivo `series` en `DiplomaArt` y su asociación en la aplicación; verificar con Vitest de componente

## 3. Dibujo, escena y voz

- [ ] 3.1 `SeriesArt` (D4) solo con tokens y su fila en `REGISTRO.md`; verificar `hardcoded-colors` y `registry`
- [ ] 3.2 `SeriesScene` y estilos (serie en una fila, 3 opciones, horizontal y vertical), `ExerciseScene` y nombres accesibles; verificar con Vitest de componente «tocar elige, no envía», «nombre accesible», «la serie no es pulsable»
- [ ] 3.3 Catálogo `sr`, frases de enunciado, elección y corrección con género correcto (D6); verificar con Vitest «lo dicho coincide con lo escrito» en 100 variantes y el catálogo completo

## 4. Panel y textos

- [ ] 4.1 Título «Series» en el progreso y el total de 10; textos de la aplicación; actualizar las pruebas que cuentan objetivos y diplomas; verificar con Vitest del panel

## 5. Recorridos y capturas

- [ ] 5.1 e2e solo con tacto: completar ejercicios de series de los dos niveles (continuar y completar) y verlos en el panel y en los diplomas; sin desplazamiento ni solape con la bailarina a 1280×800 y 820×1180
- [ ] 5.2 Capturas a `apps/web/test-results/visual/` de series en ambos tamaños, revisarlas y corregir
- [ ] 5.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4174`)

## Workflow follow-up

- Revisión pedagógica de niveles, unidades de patrón y textos de las guías.
- Archivar tras la fusión (después de `add-shapes`).
