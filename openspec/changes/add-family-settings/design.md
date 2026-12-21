# Design

## Context

Ver `proposal.md`. `Entry` monta la pantalla infantil y, por ruta, capas diferidas (panel, Camerino, diplomas, mundo). Cada función infantil tiene su proveedor y su enlace (`WardrobeLink`, `DiplomasLink`, `WorldLink`, `ForYou`). La regla del mundo recibe un `WorldAccessConfig` por propiedad. La copia de seguridad vuelca todos los almacenes por nombre. El sonido es una preferencia del dispositivo en `localStorage` (`nubo.sound`).

## Goals / Non-Goals

**Goals:** ajustes sencillos, guardados y probados, que cierran de verdad las funciones; sin pérdida de datos; sin salir del dispositivo.
**Non-Goals:** varios alumnos, idiomas, nube, Pozo, Club Social, programas.

## Decisions

### D1. Modelo de ajustes y valores por defecto

Archivo `settings/settings.ts` (puro): 

```ts
interface FamilySettings {
  learnerId: string;                       // clave del almacén; hoy 'local'
  world: { enabled: boolean; days: Weekday[]; visitMinutes: 3 | 5 | 8 };
  features: { wardrobe: boolean; diplomas: boolean; forYou: boolean };
  sound: { defaultOn: boolean; autoVoice: boolean };
  results: { weeklySummary: boolean };
}
```

Por defecto: todo activado, todos los días, 5 minutos, sonido al empezar sí, lectura automática sí y resumen semanal **no** (así el comportamiento actual no cambia). `normalizeSettings(raw)` acepta cualquier cosa guardada: campos ausentes o de tipo erróneo caen al predeterminado, los días se filtran a 0–6 sin repetir, los minutos a los preajustes. Así un archivo de copia antiguo o corrupto nunca rompe la app. «Por alumno» = `learnerId` como clave (hoy `LOCAL_LEARNER_ID`).

### D2. Almacén `settings` en IndexedDB, versión 6

Nuevo paso de `MIGRATIONS` que solo añade el almacén `settings` (`keyPath: 'learnerId'`); no lee ni cambia nada anterior. `SettingsRepository { load(learnerId), save(settings) }` con versión IndexedDB y en memoria (como `WardrobeRepository`); `StorageHandle.settings` opcional. La copia ya incluye cualquier almacén (`objectStoreNames`, claves en línea), así que no cambia `backup.ts`. Restaurar recarga la página y los ajustes se leen otra vez. Una copia de la versión 5 se migra con el paso nuevo y deja los ajustes por defecto.

### D3. Proveedor y aplicación inmediata

`SettingsProvider` (en `Entry`, fuera de los demás) lee los ajustes al montarse, expone `{ settings, ready, update(parche) }` y guarda cada cambio. El panel y la pantalla infantil comparten árbol, así que un cambio se ve al volver, sin recargar. Mientras carga, y sin proveedor (tests), se usan los valores por defecto: la pantalla infantil nunca espera a los ajustes. Un fallo al guardar mantiene el valor en pantalla y muestra un aviso en el panel.

### D4. Funciones del niño cerradas, no borradas

`useFeature('wardrobe' | 'diplomas' | 'forYou')`. Desactivada: `WardrobeLink`, `DiplomasLink` y `ForYou` devuelven `null`; `NewDiplomas` no anuncia diplomas nuevos (se siguen ganando y guardando). Para las rutas, `Entry` comprueba el ajuste y, si está cerrado, monta `FeatureClosed` (capa a pantalla completa con un mensaje amable, hablado si hay voz, y un solo botón «Volver») en lugar de la pantalla. El panel ignora estos ajustes: sigue mostrando diplomas, estrellas, retos y mensajes. Los retos y mensajes siguen existiendo y avanzando; solo la tarjeta infantil queda oculta. El Camerino cerrado no quita lo ya equipado de la bailarina (es un dato del niño, no una pantalla).

### D5. Mundo: configuración derivada

`WorldAccessConfig` gana `visitMs?: number` (largo de visita; el tope diario es `2 × visitMs`; sin valor, los 5 y 10 minutos actuales). `visitLengthMs(usedMs, config?)`, `addUsage(..., dailyMs?)` y `worldAccess` usan `worldLimits(config)`; sin configuración todo es idéntico a hoy. `Entry` calcula la configuración con `worldConfigOf(settings)`: `days` tal cual y `visitMs` del preajuste; si la propiedad `worldAccess` viene inyectada (tests), manda ella. «Rincón del circo» desactivado: `WorldLink` no aparece y `#/mundo` muestra `FeatureClosed`. Un día no permitido sigue cerrando con el motivo `day-closed` que ya existe (el candado y el mensaje), porque ahí el niño sí debe entender por qué hoy no.

### D6. Sonido por defecto y lectura automática

`loadSoundPreference(storage, fallback)`: sin valor guardado devuelve `fallback` (el `sound.defaultOn` de los ajustes); con valor guardado manda el niño. Al cambiar «Sonido al empezar» en el panel se borra la elección guardada del dispositivo para que el nuevo valor se aplique desde ya, y se avisa al resto con el evento `nubo:sound`. «Lectura automática» desactivada: `Narrator.setAutoVoice(false)` hace que `presented`, `selected`, `answered` (sigue el efecto, sin la frase) y `acknowledged` no hablen; `replay` y `say` (toques del niño) siguen hablando; `ForYou` no lee sola la primera fila. Con el sonido apagado no suena nada, sea cual sea esta opción.

### D7. «Avisos de resultados» como resumen semanal

Sin servidor no hay avisos que enviar. `weeklySummary(sessions, attempts, today)` (puro) cuenta, de los últimos 7 días locales incluido hoy, actividades completadas, días con práctica y respuestas (aciertos al primer intento sin ayuda y total). Con la opción activada, el panel muestra una tarjeta «Resumen de la semana» al abrirlo, encima de cualquier sección (es adulto, no infantil). El texto aclara que los avisos al móvil o al correo llegarán con la sincronización en la nube.

### D8. Idioma fijo

Una fila «Idioma: Español» con una nota («Nubo solo está en castellano por ahora»), sin control. No se añade ningún catálogo de otro idioma.

### D9. Pantalla de Ajustes

Pestaña `ajustes` (ruta `#/familia/ajustes`). Una lista de grupos con `fieldset`/`legend` y casillas o botones de al menos 44×44 px, con estado visible por texto y no solo por color: Rincón del circo (activado, días, visita), Funciones del niño, Sonido y voz, Resultados, Idioma. Con el circo desactivado, los días y la visita se muestran deshabilitados. Una columna en la tableta vertical y dos en escritorio.

## Risks / Trade-offs

- Otra rama puede añadir también la versión 6 de IndexedDB: se resuelve al unir renumerando el paso (los tests de versión se actualizan una vez).
- Borrar la preferencia de sonido al cambiar el valor inicial pierde la elección del niño: es lo esperado cuando el adulto decide, y está dicho en la pantalla.
