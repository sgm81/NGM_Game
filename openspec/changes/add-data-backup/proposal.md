# Proposal

## Why

Stack-Nubo.md avisa del límite de esta fase: el progreso vive solo en el navegador y borrar los datos del sitio, cambiar de tableta o reinstalar lo elimina. Antes de usar Nubo a diario hay que ofrecer al adulto una salida y una entrada: guardar todo en un archivo y recuperarlo en el mismo dispositivo o en otro. Sin nube ni cuentas: los datos solo están en el dispositivo y en el archivo que el adulto guarda.

## What Changes

- **Guardar copia**. En el panel de la familia, una sección «Copia de seguridad» con «Guardar copia»: genera **un único archivo JSON** (`nubo-copia-AAAA-MM-DD.json`) con **todos los almacenes de IndexedDB**, recorridos de forma genérica por `objectStoreNames` (hoy: actividades, intentos, progreso adaptativo, diagnóstico, compras de estrellas, camerino, retos y mensajes; un almacén futuro entra sin tocar el exportador). Lleva versión de formato, versión de la base de datos, versión de la app, fecha y una suma de control. Se comparte con la Web Share API (con archivo) donde existe, y si no se descarga.
- **Restaurar copia**. El adulto elige un archivo; se **valida de forma estricta** (formato, versiones, estructura, suma de control, claves únicas); se rechaza un archivo de una versión de base de datos **más nueva** que la de la app; uno **más antiguo** pasa por el mismo camino de actualización del esquema que usa la app. Antes de aplicarlo se muestra un resumen (fecha, actividades, estrellas) y se exige confirmar que **REEMPLAZA** los datos actuales.
- **Atómico y seguro**. Todo se prepara y valida en una base temporal; el reemplazo real ocurre en **una sola transacción**: ante cualquier error no cambia nada. No se restaura con una actividad o un diagnóstico a medias.
- **Recordatorio suave**. El panel muestra la fecha de la última copia y, si hay práctica y la copia falta o tiene más de 14 días, una sugerencia amable.
- Textos en castellano, controles accesibles, sin interfaz infantil.

### Fuera de alcance

- Nube, cuentas, sincronización o copias automáticas; cifrado del archivo (el adulto lo guarda donde quiera).
- Fusionar copias (solo reemplazar); varios alumnos (RF01–RF03).
- Exportar informes legibles (CSV/PDF).
- Los archivos de copias anteriores a este cambio no existen: no hay compatibilidad hacia atrás del formato, pero sí de versiones de base de datos (1 a 5).

Cubre: límite de fase de Stack-Nubo.md; panel adulto (RF09, RF10); persistencia local.

## Capabilities

### New Capabilities
- `data-backup`: formato del archivo, exportación genérica, validación estricta, migración y restauración atómica.
- `family-backup`: sección del panel, compartir/descargar, resumen, confirmación, bloqueo durante una actividad y recordatorio.

### Modified Capabilities

Ninguna.

## Impact

- `apps/web/src/storage`: refactor de `db.ts` en pasos de migración reutilizables; nuevo `backup.ts` (exportar, validar, restaurar) y `backup-service` en `StorageHandle`.
- `apps/web/src/family`: sección `copia` (ruta, pestaña, vista), cadenas en castellano.
- IndexedDB: sin cambios de esquema ni de versión.
