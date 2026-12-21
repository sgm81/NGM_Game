# Tasks

## 1. Modelo, almacén y copia

- [x] 1.1 Crear `settings/settings.ts` (`FamilySettings`, `DEFAULT_SETTINGS`, `normalizeSettings`, `worldConfigOf`) y verificar con Vitest los valores por defecto, la normalización de datos ausentes o corruptos, los días y la duración permitidos (RF11)
- [x] 1.2 Añadir el almacén `settings` (versión 6) a `db.ts` y `SettingsRepository` (IndexedDB y memoria) con `StorageHandle.settings`; verificar con Vitest la migración desde las versiones 1 a 5 sin perder datos, guardar y leer, y los almacenes esperados (actualizar los tests que fijan la versión 5)
- [x] 1.3 Verificar con Vitest que los ajustes viajan por la copia de seguridad (exportar, restaurar en otra base) y que una copia de la versión 5 se restaura con ajustes por defecto

## 2. Proveedor y aplicación en la pantalla infantil

- [x] 2.1 Crear `SettingsProvider`/`useSettings`/`useFeature` y montarlo en `Entry`; verificar con Vitest que carga, guarda cada cambio, usa los valores por defecto sin proveedor y que un fallo al guardar no pierde el valor
- [x] 2.2 Ocultar `WardrobeLink`, `DiplomasLink`, `NewDiplomas` y `ForYou` y crear `FeatureClosed` para `#/camerino`, `#/diplomas` y `#/mundo` cerrados; verificar con Vitest cada función desactivada (sin botón, ruta con mensaje y «Volver», datos intactos, panel sigue mostrándolos)
- [x] 2.3 Ampliar `WorldAccessConfig` con `visitMs` y `worldLimits`, pasar la configuración derivada de los ajustes al `WorldProvider` y a la pantalla del mundo; verificar con Vitest, con reloj inyectado, días permitidos y no permitidos, mundo desactivado, duraciones 3/5/8 y que sin ajustes todo es igual que antes
- [x] 2.4 Añadir `loadSoundPreference(storage, fallback)`, `Narrator.setAutoVoice` y la lectura automática en `useNarration` y `ForYou`; verificar con Vitest el sonido por defecto, la elección del niño que manda, la lectura automática apagada (solo se calla lo automático) y el sonido apagado

## 3. Pantalla «Ajustes» del panel

- [x] 3.1 Crear `weeklySummary` (puro) y verificar con Vitest los siete días con hora inyectada, el cambio de semana y que no cuenta práctica fuera de ellos
- [x] 3.2 Crear `SettingsView` y la pestaña `ajustes` (ruta, navegación, textos en castellano, notas de idioma y de avisos) y la tarjeta de resumen semanal; verificar con Vitest que cada control guarda y que los días y la visita se deshabilitan sin circo
- [x] 3.3 Documentar en la pantalla y en la propuesta que Pozo, Club Social y programas no existen

## 4. Recorridos y capturas

- [x] 4.1 Añadir e2e: cambiar ajustes en el panel y comprobar el lado infantil (botones ocultos, rutas cerradas, circo cerrado un día no permitido, resumen semanal), que sobreviven a recargar y a guardar y restaurar la copia, y que las pantallas infantiles siguen sin desplazamiento ni solapes
- [x] 4.2 Añadir capturas del panel «Ajustes» a 1280×800 y 820×1180 en `test-results/visual/`; mirarlas, corregir lo que esté roto y repetir

## 5. Cierre

- [ ] 5.1 Pasar la CI local completa (instalación congelada, tipos, pruebas, build, tamaño de bundle, e2e), unir el último `origin/main` y abrir la PR
