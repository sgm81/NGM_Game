# Design

## Context

`db.ts` define `DB_VERSION = 5` con un `upgrade` lineal (`oldVersion < n`). `StorageHandle` ofrece repositorios; el panel se monta como capa sobre la pantalla del niño, que queda pausada e inerte. No hay almacén de ajustes: las preferencias (p. ej. sonido) no están en IndexedDB.

## Goals / Non-Goals

**Goals:** copia completa, restauración estricta y atómica, migración por el camino real, exportador que cubra almacenes futuros.
**Non-Goals:** nube, fusión, cifrado (ver proposal).

## Decisions

### D1. Formato del archivo

```json
{ "format": "nubo-backup", "formatVersion": 1, "appVersion": "0.0.0", "dbVersion": 5,
  "exportedAt": "2026-12-21T10:00:00.000Z",
  "stores": { "sessions": [...], "attempts": [...], ... },
  "checksum": "crc32:<hex>:<bytes de JSON.stringify(stores)>" }
```

Todos los almacenes de la versión de base de datos, con sus valores completos (claves en línea, `keyPath`). Un almacén con clave externa no está soportado y la exportación falla con un error claro (hoy no existe ninguno; una prueba lo vigila). La suma de control (CRC-32 y longitud, en JavaScript puro: `crypto.subtle` no existe en contextos no seguros como una tableta por `http://` en la red local) detecta truncados y ediciones; no es seguridad. `formatVersion` permite cambiar el contenedor sin tocar `dbVersion`.

### D2. Exportación genérica

`exportBackup(db)` abre una transacción de solo lectura sobre **todos** los `db.objectStoreNames` y vuelca `getAll`. Así un almacén añadido por otro cambio (p. ej. un mundo virtual) entra sin código nuevo. El nombre `nubo-copia-AAAA-MM-DD.json` usa el día local. `shareOrDownload`: si `navigator.canShare({ files })` es cierto usa `navigator.share({ files })`; si el adulto cancela no se hace nada; si no hay soporte o falla, descarga con un `<a download>` y `URL.createObjectURL`. Solo se marca «última copia» tras compartir o descargar con éxito.

### D3. Validación estricta antes de tocar nada

`parseBackup(text)` rechaza, con un código y un mensaje en castellano: no es JSON; formato o `formatVersion` desconocidos; `dbVersion` no entera o menor que 1; **`dbVersion` > `DB_VERSION`** («viene de una versión más nueva de Nubo»); `exportedAt` inválida; `stores` que no es un objeto de listas de objetos; almacenes que no existen en esa versión del esquema o que faltan; suma de control distinta; valores sin su clave o con claves repetidas; y forma mínima de sesiones e intentos. Tamaño máximo 50 MB.

### D4. Migración por el camino real

El `upgrade` se parte en pasos `MIGRATIONS[n]` (n = 1..5) y `applyMigrations(db, tx, from, to)`. Para restaurar se abre una **base temporal** `nubo-restore-<id>` en la versión del archivo (crea exactamente el esquema de esa versión), se vuelcan los valores, se cierra y se **reabre en `DB_VERSION`**, de modo que se ejecutan los mismos pasos que en una actualización real. Los `put` en la base temporal validan claves e índices únicos (p. ej. `by-item`). Si algo falla, se borra la temporal y se informa. El resultado de esa base (ya migrada) es lo que se copia.

### D5. Reemplazo atómico

`restoreBackup(db, staged)` abre **una** transacción `readwrite` sobre todos los almacenes de la base viva, hace `clear()` y `put` de cada valor y espera `tx.done`. Un error aborta la transacción: no cambia nada. Los almacenes que el archivo (más antiguo) no tenía quedan vacíos tras la migración, porque «restaurar» es reemplazar. Tras un éxito la página se recarga (`location.reload()`) para que la pantalla del niño lea el estado nuevo; antes se cierran las conexiones obsoletas.

### D6. Nunca durante una actividad

Se rechaza restaurar si hay una sesión de práctica o de diagnóstico **en curso con ejercicio presentado** (`status` ≠ `completed` y `currentExercise` o `pendingAttempt`). El mensaje pide terminar la actividad antes. Es conservador a propósito: una actividad abandonada a medias bloquea la restauración hasta que se termine; ver Open Questions. La comprobación se repite justo antes de aplicar. Guardar copia no tiene esa restricción (solo lee).

### D7. Servicio y almacenamiento en memoria

`StorageHandle.backup?: BackupService { exportAll(): Promise<BackupFile>; stage(file): Promise<StagedBackup>; apply(staged): Promise<void>; hasActiveExercise(): Promise<boolean> }`. Con el respaldo en memoria (IndexedDB no disponible) no hay `backup` y la sección explica que este navegador no guarda datos.

### D8. Resumen y recordatorio

El resumen se calcula del contenido ya validado: fecha de la copia, **actividades completadas** (`sessions` con `completed`), **estrellas** (`buildLedger` de intentos, sesiones y compras; saldo) y número de registros. La fecha de la última copia vive en `localStorage` (`nubo.lastBackupAt`), fuera de la copia: es un dato del dispositivo, no del niño. El recordatorio es un aviso `Notice` informativo, nunca un bloqueo.

### D9. Interfaz

Sección `#/familia/copia`, pestaña «Copia de seguridad». Dos bloques con `h3`: «Guardar copia» y «Restaurar copia». Restaurar: `<input type="file" accept="application/json,.json">` con etiqueta, resumen en una `dl`, casilla/botón de confirmación explícito («Sí, reemplazar los datos de este dispositivo»), «Cancelar», y mensajes con `role="status"`/`role="alert"`. Objetivos táctiles ≥ 44 px, texto además de color.

## Risks / Trade-offs

- **Otras pestañas abiertas** con la base: tras restaurar se recarga esta pestaña; otra pestaña con una actividad viva podría escribir encima. Riesgo aceptado (un solo dispositivo, un niño); la transacción atómica no lo evita.
- **Datos del niño en el archivo**: es el objetivo; el archivo no se cifra y el aviso lo recuerda.

## Open Questions

- ¿Permitir restaurar descartando una actividad abandonada a medias? Hoy se bloquea (D6).
- ¿Cifrado con contraseña del archivo?
