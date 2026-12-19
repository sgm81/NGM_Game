# Tasks

## 1. Base del sistema de diseño

- [ ] 1.1 Crear `packages/ui` (TypeScript, React como dependencia peer, Vitest) y enlazarlo desde `apps/web`; verificar que `pnpm typecheck` y `pnpm test` pasan
- [ ] 1.2 Añadir Tailwind CSS v4 a `apps/web` con el plugin de Vite y escribir los tokens de la tabla D3 en `packages/ui/src/tokens.css` (`@theme`) y `packages/ui/src/tokens.ts`; verificar con una prueba de Vitest que ambos archivos declaran los mismos valores
- [ ] 1.3 Escribir la prueba de contraste (diseño D9) sobre los pares de texto/fondo, marca/fondo y foco/fondo, y ajustar los tokens hasta que pase; verificar que falla si se baja el contraste de un par por debajo de su mínimo
- [ ] 1.4 Instalar Fredoka con `@fontsource-variable/fredoka`, aplicarla como fuente base y definir la escala tipográfica de D4; verificar en Playwright que las opciones numéricas miden al menos 40 px CSS en 820×1180

## 2. Componentes y arte original

- [ ] 2.1 Implementar `MagicButton`, `Panel`, `Notice` y `OptionCard` con sus variantes y estados (D6), zonas de al menos 44×44 px y anillo de foco `focus`; verificar con pruebas de componente que reenvían `data-testid` y que `OptionCard` expone su estado con icono y texto accesible
- [ ] 2.2 Dibujar en SVG la mascota «Nubo» con los cinco estados de D5 y su componente `<Mascot state>` (`aria-hidden`); verificar con una prueba de componente que cada estado renderiza una variante distinta
- [ ] 2.3 Dibujar `SkyBackground` (degradado, estrellas, islas flotantes y nubes) y `StarPath` (rol `progressbar` con `aria-valuenow/min/max`, sin números visibles); verificar con una prueba que `StarPath` ilumina la mitad del camino con 300 de 600
- [ ] 2.4 Implementar `Sparkles` con Motion (máx. 12 partículas, solo `transform` y `opacity`, duración ≤ 1.200 ms) y envolver la app en `MotionConfig reducedMotion="user"`; verificar con una prueba de componente que con movimiento reducido no se renderizan partículas
- [ ] 2.5 Crear `assets/REGISTRO.md` con todos los recursos creados (fuente, mascota, fondos) y la prueba de registro de D9; verificar que falla al añadir un archivo sin fila

## 3. Rediseño de las pantallas

- [ ] 3.1 Rehacer `ActivityScreen` con los componentes de `packages/ui` según la tabla D7 (bienvenida, carga, ejercicio, pausa, página oculta, fin, avisos), conservando todos los `data-testid`, roles y `data-state`; verificar que los e2e existentes pasan
- [ ] 3.2 Implementar la corrección de D8: destellos y ✓ en el acierto, icono de nube con interrogación en la opción errónea, ✓ y brillo en la correcta, mascota en `celebrate` o `encourage`; verificar en Playwright el acierto, el error sin color rojo de alarma y que el resultado se distingue con la página en escala de grises
- [ ] 3.3 Reescribir los textos de `strings.ts` con tono de cuento y actualizar los e2e que comparan textos; verificar que `pnpm e2e` pasa
- [ ] 3.4 Verificar en Playwright que la mascota no se solapa con opciones, Pausa ni barra de tiempo en 1280×800 y 820×1180, y que Pausa responde durante una celebración
- [ ] 3.5 Eliminar `apps/web/src/styles.css` y verificar con la prueba de tokens de D9 que no queda ningún color escrito a mano en `apps/web/src`

## 4. Garantías de calidad

- [ ] 4.1 Añadir la prueba de Playwright de peticiones externas (D9); verificar que la carga y una actividad completa solo piden recursos del mismo origen
- [ ] 4.2 Añadir `scripts/check-bundle-size.mjs` y ejecutarlo en CI tras el build; verificar localmente que la carga inicial queda por debajo de 500 KB comprimidos e indicar el valor en el PR
- [ ] 4.3 Añadir la prueba de Playwright de movimiento reducido (sin destellos tras un acierto, con mensaje e icono); verificar que pasa
- [ ] 4.4 Añadir las capturas de revisión visual de D10 y subirlas como artefacto en `.github/workflows/ci.yml`; verificar que la ejecución de CI del PR publica el artefacto con las seis pantallas en dos tamaños

## 5. Cierre

- [ ] 5.1 Documentar en `Readme.md` la estructura de `packages/ui`, cómo añadir un recurso (registro obligatorio) y cómo revisar las capturas; verificar que los enlaces y comandos del README funcionan
- [ ] 5.2 Verificar en una tableta o en el modo dispositivo del navegador el tacto, el foco y las animaciones de todas las pantallas, y adjuntar capturas al PR

## Workflow follow-up

- Revisar las capturas de D10 en el PR antes de fusionar, comprobando que nada recuerda a una marca ajena.
- Archivar el cambio cuando el PR esté fusionado y la CI en verde.
