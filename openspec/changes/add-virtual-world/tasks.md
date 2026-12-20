# Tasks

## 1. Módulo puro `@nubo/world-engine`

- [ ] 1.1 Crear el paquete `packages/world-engine` (package.json, tsconfig, `independence.test.ts` como en `points-engine`) con `WorldAccessConfig`, `DEFAULT_WORLD_ACCESS`, `worldAccess` (D1) y las constantes `WORLD_SESSION_MS`, `WORLD_DAILY_MS`, `WORLD_WIND_DOWN_MS` marcadas «pendiente de revisión pedagógica»; verificar con Vitest «Valor por defecto», «Día no permitido», «Sin exigir actividad», el orden de motivos, «Mismo resultado siempre» y que no lee el reloj
- [ ] 1.2 Implementar `visitLengthMs`, `visitState` y `addUsage`/`usedToday` (D2) con la hora inyectada; verificar con Vitest «Duración de la visita» (5, 3 y cerrado con 10 usados), «Aviso al final» (30 s), «El reloj no se para» (6 minutos oculta → terminada), reloj que retrocede, «Tiempo de otro día» y que cobrar acota al largo de la visita

## 2. Voz y sonido

- [ ] 2.1 Añadir a `audio-engine` el prefijo `wd` de `KEY_PATTERN`, las claves del mundo y `worldPhrase` (bienvenida, cuatro poses, Nubo, tres objetos, aviso, despedida y tres motivos de cerrado), los efectos `drum`, `bell` y `pop` en `EFFECT_SPECS` y `Narrator.play(name)` que respeta el interruptor; verificar con Vitest «Catálogo completo» de las frases del mundo, que los efectos nuevos son suaves (pico ≤ el de `correct`), que `play` no suena con el sonido apagado y que los fakes lo registran

## 3. Arte original

- [ ] 3.1 Crear `packages/ui/src/assets/WorldArt.tsx` (tambor, campana y globos con la guía de arte y solo tokens) y exportarlo; registrar en `assets/REGISTRO.md` (y las filas de los efectos nuevos); verificar con Vitest que no hay colores sueltos, que el registro cubre el archivo y que cada dibujo se renderiza

## 4. Almacén, proveedor y enlaces

- [ ] 4.1 Crear `apps/web/src/world/usage-store.ts` (`WorldUsageStore` sobre `localStorage` con memoria de reserva, D3) y `strings.ts`; verificar con Vitest «Tiempo de otro día», valor ilegible = 0, sin `localStorage` y que cobrar es idempotente por visita
- [ ] 4.2 Crear `WorldProvider` (días con práctica con `progressInputOf`, uso del día, `access`, `refresh`, reloj inyectable y configuración por propiedad, D1/D4) y `WorldLink`; añadir la ruta `#/mundo` a `route.ts`; verificar con Vitest de componente «Cerrado antes de practicar» (mensaje, sin entrar, sin tiempo registrado), «Abierto al completar la actividad», «Sin acceso durante un ejercicio» (ni pausa ni diagnóstico), otra configuración sin tocar pantallas y que el cambio de día cierra de nuevo
- [ ] 4.3 Enlazar en `Entry` (capa diferida `#/mundo`, `config` y audio por propiedades) y en `ActivityScreen` (solo `WorldLink` en bienvenida y final) y sincronizar el sonido con el evento `nubo:sound` (D7); verificar que los tests existentes de la bienvenida y la pantalla final siguen pasando

## 5. La pantalla del mundo

- [ ] 5.1 Crear `world/World.tsx` y `world.css` (D5, D6, D8): cabecera con camino de estrellas, interruptor de sonido y «Volver»; escenario con Nubo, bailarina y los tres objetos; poses; aviso; final con despedida; cerrado con motivo; cobro del tiempo al salir, al terminar y en `pagehide`; verificar con Vitest de componente con reloj inyectado «Poses de la bailarina», «Nubo y los objetos», «Aviso al final», «Final y vuelta», «Salir antes» (suma 90 s), «Un segundo rato el mismo día», «Cerrado al exterior», «Estrellas intactas», «Sin sonido» y «Movimiento reducido»
- [ ] 5.2 Verificar «Lo equipado se ve» (zapatillas equipadas en el Camerino) y «Bienvenida y toque hablados» con voz falsa

## 6. Recorridos y capturas

- [ ] 6.1 Añadir e2e con reloj pausado: cerrado antes de practicar (acceso cerrado, dirección directa con motivo), abierto tras completar una actividad, entrar, tocar a la bailarina, a Nubo y a los objetos, final natural con despedida y «Volver» a la bienvenida, salir antes, un segundo rato con lo que queda, sin peticiones de red, sin desplazamiento ni solapes a 1280×800 y 820×1180 (jugando, aviso y despedida) y estrellas intactas
- [ ] 6.2 Añadir capturas de revisión visual (cerrado, jugando, con atuendo, aviso, despedida; 1280×800 y 820×1180) en `test-results/visual/`; mirarlas, corregir lo que esté roto y repetir
- [ ] 6.3 Actualizar `Readme.md` (rincón del circo, regla de acceso configurable, límites provisionales); verificar `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && node scripts/check-bundle-size.mjs && E2E_PORT=4175 pnpm e2e` y que el trozo del mundo es aparte

## Workflow follow-up

- Revisión pedagógica de los 5 min por visita, 10 min al día y 30 s de aviso (pendiente).
- `add-family-settings` guardará y leerá `WorldAccessConfig` («días de acceso al mundo virtual», RF11).
- El buzón de dudas moderado de RF17 llegará con la sincronización en la nube.
- Mover el contador de uso al perfil del alumno cuando haya varios alumnos (RF01).
- Archivar después de que este cambio se fusione.
