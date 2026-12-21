# Tasks

## 1. Almacenamiento: migraciones y copia

- [x] 1.1 Partir el `upgrade` de `db.ts` en pasos `MIGRATIONS` reutilizables (`applyMigrations(from, to)`) sin cambiar el comportamiento; verificar con las pruebas de migración existentes
- [x] 1.2 `backup.ts`: `exportBackup` genérico por `objectStoreNames`, `parseBackup` estricto (D3) y suma de control; verificar con Vitest + fake-indexeddb «ida y vuelta de cada almacén», «almacén nuevo incluido», rechazo de corruptos, truncados, formato y versión más nueva
- [x] 1.3 `stageBackup` (base temporal en la versión del archivo, reapertura en `DB_VERSION`) y `restoreBackup` en una transacción (D4, D5); verificar «migración desde la versión 1», «fallo atómico: nada cambia» y limpieza de la base temporal
- [x] 1.4 `BackupService` en `StorageHandle` con `hasActiveExercise` (D6, D7); verificar con Vitest «bloqueo con actividad a medias y con diagnóstico a medias»

## 2. Panel de la familia

- [x] 2.1 Cadenas en castellano, ruta `copia`, pestaña y `BackupView`: guardar (compartir/descargar), recordatorio, restaurar con resumen y confirmación (D8, D9); verificar con Vitest de componente (descarga, compartir cancelado, rechazo, cancelar, confirmar, bloqueo, sin almacenamiento persistente)

## 3. Recorridos y capturas

- [x] 3.1 e2e: practicar, guardar la copia, borrar los datos del sitio, restaurar y comprobar progreso, estrellas y diplomas; archivo corrupto rechazado sin cambios
- [x] 3.2 Capturas del panel a 1280×800 y 820×1180 en `apps/web/test-results/visual/`, mirarlas y corregir
- [x] 3.3 Actualizar `Readme.md`; CI local completa (install, typecheck, test, build, bundle, e2e con `E2E_PORT=4174`)

## Workflow follow-up

- Decidir si se permite descartar una actividad a medias para restaurar y si el archivo se cifra.
- Archivar tras la fusión.
