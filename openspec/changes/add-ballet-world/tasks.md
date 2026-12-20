# Tasks

## 1. Tema de ballet en la generación

- [x] 1.1 Añadir `ballet-stage` a `ThemeId` y sus tres objetos a `THEME_OBJECTS` (D1); verificar con Vitest que hay cuatro temas, que los objetos nuevos tienen plural y género, y el escenario «Los cuatro temas aparecen» con 400 ejercicios
- [x] 1.2 Subir `OBJECT_RADIUS` (D2) e incrementar a 2 las versiones de las tres plantillas; verificar que siguen pasando «Cien variantes válidas por plantilla y nivel» y «Misma semilla, mismo ejercicio», y que la media de reintentos de disposición es ≤ 5 por plantilla y nivel (con radio propio para comparar si hace falta, nunca menor que 0.07)

## 2. Dibujo de escenas

- [x] 2.1 Dibujar el fondo del teatro de las estrellas y los objetos bailarina, zapatilla de ballet y tutú en `exercise-renderers` (D1, D4) y registrarlos en `assets/REGISTRO.md`; verificar con una prueba de componente el escenario «Contar bailarinas» y que la prueba de registro pasa
- [x] 2.2 Redibujar los nueve objetos y los tres fondos existentes con la guía de D4, llenando al menos el 85 % del círculo; actualizar el registro; verificar que «El tema no cambia la solución» sigue pasando
- [x] 2.3 Mejorar el arte de la mascota con la guía de D4 conservando sus cinco estados; verificar que las pruebas de la mascota siguen pasando

## 3. Bailarina acompañante

- [x] 3.1 Crear `Ballerina` en `packages/ui` con sus seis estados, animaciones con Motion (todas < 1500 ms salvo el balanceo y la celebración final) y posturas quietas con movimiento reducido (D3); registrarla; verificar con pruebas de componente cada estado, «Movimiento reducido» y que es decorativa (`aria-hidden`)
- [x] 3.2 Colocarla en la franja inferior sobre una isla central con `data-decoration="ballerina"` y conectar sus estados en `ActivityScreen` según la tabla de D3; verificar con pruebas de componente «Pirueta al acertar», «Reverencia de ánimo al fallar» y «Descansa en pausa»

## 4. Corrección y altavoz

- [x] 4.1 Cambiar el mensaje de error escrito (D5) y añadir `fb-vamos-con-otro` al catálogo de voz y a `feedbackPhrase`; verificar con Vitest «Error con la solución en voz alta» y que el catálogo completo sigue pasando
- [x] 4.2 Mostrar el altavoz deshabilitado durante la corrección (D6); verificar con una prueba de componente que sigue presente, deshabilitado y que pulsarlo no habla

## 5. Recorridos, capturas y documentación

- [x] 5.1 Añadir e2e: «Objetos grandes para contar con el dedo» (10 objetos, cada plantilla, dos tamaños), «La bailarina no tapa nada» en bienvenida, ejercicio, acierto, error, pausa y fin en los dos tamaños, y «El mensaje de error cabe» con el mensaje de comparar; verificar que los e2e existentes siguen pasando
- [x] 5.2 Ampliar las capturas de revisión visual (D7): una por plantilla en el tema de ballet, la bailarina en cada estado y las escenas redibujadas; mirarlas en los dos tamaños, corregir lo que no se entienda o se parezca a un personaje conocido, y repetir hasta que estén bien
- [x] 5.3 Actualizar `Readme.md` (temas disponibles y la bailarina); verificar que `pnpm typecheck`, `pnpm test`, `pnpm build`, la comprobación de tamaño del bundle y `pnpm e2e` pasan

## Workflow follow-up

- Revisión humana de las capturas antes del merge (idealmente con la niña) y prueba en la tablet real.
- Archivar después de que `add-visual-identity` y `add-spoken-prompts` estén archivados (este cambio modifica sus specs).
