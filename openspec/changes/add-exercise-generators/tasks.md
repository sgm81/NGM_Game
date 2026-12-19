# Tasks

## 1. Tipos y base de generación

- [x] 1.1 Ampliar `Exercise` en `packages/shared-types` con `skill`, `level`, `theme`, `objectKind`, `params` (unión por plantilla), `exposure` y `options[].kind` (diseño D3); adaptar `buildStubExercise` y verificar que `pnpm typecheck` y `pnpm test` pasan
- [x] 1.2 Crear `packages/exercise-generators` con Vitest y la prueba de independencia (sin React, DOM ni almacenamiento) copiada del motor; verificar que la prueba falla al importar `react`
- [x] 1.3 Implementar el PRNG de D2 (`mulberry32` + FNV-1a, `int`, `pick`, `shuffle`); verificar con Vitest que la misma cadena da la misma secuencia y que `int(1, 10)` cubre todo el rango en 10.000 tiradas

## 2. Plantillas y validación (RF19)

- [x] 2.1 Implementar la disposición de objetos y los validadores de D5 (sin solapamiento, márgenes, opciones distintas y en rango, única correcta); verificar con pruebas que detectan una disposición solapada y una opción duplicada construidas a mano
- [x] 2.2 Implementar la plantilla de contar con niveles 1 y 2 y sus enunciados (D4); verificar con 100 variantes por nivel los escenarios «Rango de conteo por nivel» y «Ocho objetos, el enunciado y la solución coinciden»
- [x] 2.3 Implementar la plantilla de comparar con niveles 1 y 2 (lado correcto al 50 %, sin empates); verificar con 100 variantes por nivel el escenario «Comparación sin empates» y que el lado correcto sale entre el 35 % y el 65 % de las veces
- [x] 2.4 Implementar la plantilla de sumar con niveles 1 y 2; verificar con 100 variantes por nivel el escenario «Suma dentro del rango»
- [x] 2.5 Implementar la regeneración de variantes inválidas con `intento + 1`; verificar «Cien variantes válidas por plantilla y nivel» y «Una variante inválida no llega al niño» con una semilla forzada a fallar
- [x] 2.6 Verificar «Misma semilla, mismo ejercicio» generando dos veces cada plantilla y nivel y comparando el resultado completo

## 3. Selección y no repetición

- [x] 3.1 Implementar `createGeneratedExerciseSource` con la rotación de D7 y la no repetición sin estado de D6 (caché por sesión); verificar «Rotación de habilidades» y «Cinco ejercicios seguidos distintos» sobre 300 ejercicios
- [x] 3.2 Verificar con Vitest que el motor de actividad funciona con la fuente generada: una actividad simulada de 600 s con el reloj falso presenta ejercicios de las tres habilidades y la recuperación tras recarga devuelve el mismo ejercicio

## 4. Escenas y temas

- [x] 4.1 Crear `packages/exercise-renderers` con los objetos SVG propios de los tres temas (D8), registrados en `assets/REGISTRO.md`; verificar que la prueba de registro de recursos pasa
- [x] 4.2 Implementar `CountingScene` y `AdditionScene` con cifras en `OptionCard` y `data-object` por objeto; verificar con pruebas de componente que el número de objetos coincide con los parámetros y que «Sumar muestra dos grupos» se cumple
- [x] 4.3 Implementar `ComparisonScene` con los grupos como opciones táctiles (`option-left` y `option-right`); verificar con una prueba de componente que tocar un grupo envía `SUBMIT` con su id
- [x] 4.4 Verificar con una prueba de componente «El tema no cambia la solución» dibujando un ejercicio con dos temas

## 5. Integración en la web

- [x] 5.1 Sustituir `stubExerciseSource` por la fuente generada en `useActivity` y las opciones por `<ExerciseScene>` en `ActivityScreen`, manteniendo corrección, mascota y `data-testid`; descartar al restaurar las sesiones sin `params` (D3); verificar que `pnpm build` pasa y que la app arranca con `pnpm dev`
- [x] 5.2 Añadir en `e2e/helpers.ts` el ayudante que lee `currentExercise.solutionOptionId` de IndexedDB y usarlo en todos los e2e en lugar del enunciado; verificar que los e2e existentes pasan
- [x] 5.3 Añadir e2e con `page.clock` pausado: una actividad que responde bien a varias plantillas, comparar tocando un grupo, y «Recargar no cambia la escena» comparando las posiciones de `[data-object]` antes y después de recargar
- [x] 5.4 Añadir el e2e de «Nada se sale ni se solapa» sobre 20 ejercicios de cada plantilla en 1280×800 y 820×1180, y el de «Cifras grandes en contar»; verificar que pasan
- [x] 5.5 Añadir a las capturas de revisión visual (de `add-visual-identity`) una por plantilla y tema, y actualizar el `Readme.md` con la descripción de las plantillas y cómo añadir una nueva; verificar que la CI del PR publica las capturas

## Workflow follow-up

- Revisar las capturas de las escenas en el PR antes de fusionar.
- Archivar el cambio cuando el PR esté fusionado y la CI en verde.
