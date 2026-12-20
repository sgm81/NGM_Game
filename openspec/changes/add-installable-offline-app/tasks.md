# Tasks

## 1. Iconos originales

- [x] 1.1 Crear `apps/web/scripts/generate-icons.tsx` (con `tsx` y `sharp`, D5) que dibuja la mascota sobre el cielo con los valores de `tokens.css` y escribe en `apps/web/public/` los iconos 192, 512, 512 maskable, `apple-touch-icon` 180 y `favicon.svg`; verificar ejecutándolo y abriendo los PNG
- [x] 1.2 Registrar los archivos en `assets/REGISTRO.md`; verificar con `registry.test.ts` («Cada icono tiene su fila de registro»)

## 2. Manifiesto, iPadOS y service worker

- [x] 2.1 Añadir `vite-plugin-pwa` (2.0.0, MIT) y configurar manifiesto, precaché y `navigateFallback` en `vite.config.ts` (D1, D3, D4); verificar con Vitest que los colores del manifiesto son tokens de la paleta («Los colores coinciden con la paleta»)
- [x] 2.2 Añadir las meta etiquetas y el enlace del icono táctil a `index.html` (D6); verificar con Playwright «Meta etiquetas de iPadOS»
- [x] 2.3 Crear `src/pwa.ts` con el registro del service worker y `shouldApplyUpdate` (D2), llamarlo desde `main.tsx`; verificar con Vitest los escenarios «Una versión en espera se aplica al arrancar» y «La decisión de aplicar depende del momento», y que no se llama a la recarga durante una actividad

## 3. Pruebas de extremo a extremo

- [x] 3.1 Playwright: el manifiesto y todos los iconos se sirven con las dimensiones declaradas («El manifiesto y los iconos se sirven»)
- [x] 3.2 Playwright: cargar una vez, esperar a que el service worker controle la página, cortar la red (`context.setOffline(true)`), recargar y completar varios ejercicios, comprobando que se guardan los intentos («Recarga sin conexión», «Una actividad completa sin conexión», «Sin conexión no se pide nada a la red»)
- [x] 3.3 Comprobar que la carga inicial sigue por debajo de 500 KB gzip (`pnpm check:bundle`) y que `pnpm e2e` completo sigue en verde

## 4. Mantenimiento del CI

- [x] 4.1 Subir las acciones de `.github/workflows/ci.yml` a checkout v7, setup-node v7, upload-artifact v7 y pnpm/action-setup v6 (D7); verificar que el trabajo `verify` pasa en la PR sin avisos de Node 20

## 5. Cierre

- [x] 5.1 Ejecutar el CI local completo (`pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e`) y redactar en la PR la sección «Cómo instalarla en la tablet»
