# Tasks

## 1. Tipos, generación y validación

- [ ] 1.1 Añadir `subtraction` a `Skill` y sus parámetros en `shared-types`; ajustar `comboKeyOf`, `groupsOf`, `radiusFor` y `validateExercise` (RF19)
- [ ] 1.2 Plantilla `subtraction` v1 (niveles 1 y 2, objetos que se van al azar, modo de respuesta de sumar) y validación; verificar con Vitest «100 variantes por nivel», rangos, solución = a − b, sin negativos ni cero, opciones distintas, sin solape y reproducibilidad por semilla
- [ ] 1.3 Rotación de seis habilidades con el diagnóstico en tres (D5, D6); verificar con Vitest «Rotación de habilidades» y «diagnóstico sin restar»

## 2. Adaptación, diplomas y recursos

- [ ] 2.1 Objetivos `subtraction-1/2`, prerrequisitos, nombres y turno por 6 habilidades en `adaptive-engine`; verificar con Vitest consolidar, seguir y recuperar, `restar 1 ← contar 1`, `restar 2 ← restar 1`
- [ ] 2.2 Guías de restar y diplomas por objetivo (D8); verificar con Vitest, sin enlaces
- [ ] 2.3 Motivo `subtraction` en `DiplomaArt` y su asociación; verificar con Vitest de componente

## 3. Escena y voz

- [ ] 3.1 `SubtractionScene` con objetos que se van (D4), estilos, `prefers-reduced-motion` y descripción accesible; verificar con Vitest de componente
- [ ] 3.2 Catálogo `q-se-van-*` / `q-cuantos|cuantas-quedan`, enunciado y corrección con género correcto (D7); verificar con Vitest «lo dicho coincide con lo escrito» en 100 variantes y catálogo completo

## 4. Panel y textos

- [ ] 4.1 Título «Restar» y totales; actualizar las pruebas que cuentan objetivos y diplomas; verificar con Vitest del panel

## 5. Recorridos y capturas

- [ ] 5.1 e2e solo con tacto: ejercicios de restar de los dos niveles (opciones y teclado), panel y diplomas; sin desplazamiento ni solape con la bailarina a 1280×800 y 820×1180
- [ ] 5.2 Capturas a `apps/web/test-results/visual/` de restar en ambos tamaños, revisarlas y corregir
- [ ] 5.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4174`)

## Workflow follow-up

- Revisión pedagógica: resultado cero, niveles, textos de las guías.
- Archivar tras la fusión (después de `add-shapes` y `add-patterns-and-logic`).
