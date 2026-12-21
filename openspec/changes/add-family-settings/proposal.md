# Proposal

## Why

RF11 pide que el adulto configure lo que el niño puede usar: idioma, días de acceso al mundo virtual, avisos de resultados y las funciones extra (Pozo, Club Social, acceso libre a programas). Hoy todo está siempre activo: el Camerino, los diplomas, la tarjeta «Para ti» y el rincón del circo se ven siempre, el sonido solo lo decide el interruptor del niño y la regla de días del mundo existe en código (`WorldAccessConfig`, propiedad `worldAccess` de `Entry`) pero ninguna pantalla la ofrece. Una familia no puede, por ejemplo, cerrar el circo los días de colegio ni quitar la tienda del Camerino.

## What Changes

- **Pestaña «Ajustes»** en el panel de la familia, detrás de la puerta adulta que ya existe. Los cambios se guardan al momento y se aplican en la pantalla infantil sin recargar. Sin alumnos múltiples (RF01–RF03 fuera de alcance): «por alumno» es el niño de este dispositivo, pero el registro se guarda con `learnerId` para no tener que migrarlo después.
- **«Rincón del circo»** (`add-virtual-world`): interruptor de activado y días de la semana en que se abre (lunes a domingo). Se guarda como `WorldAccessConfig` y se pasa al proveedor. Opcional y seguro: duración de la visita entre tres preajustes (3, 5 u 8 minutos; el máximo del día es el doble); por defecto, los 5 y 10 minutos actuales.
- **Funciones del niño**: Camerino, galería de diplomas y tarjeta «Para ti» (retos y mensajes). Desactivada, la función es inaccesible: su botón o tarjeta no aparece y la dirección directa (`#/camerino`, `#/diplomas`) muestra un mensaje amable y un «Volver», nunca la pantalla. No se borra ningún dato (compras, diplomas, retos, mensajes) y el panel sigue mostrándolos y gestionándolos.
- **Sonido y voz**: «Sonido al empezar» (valor inicial del interruptor del niño mientras no lo haya cambiado; cambiarlo en Ajustes aplica desde ya) y «Lectura automática» (la voz que lee sola el enunciado, la corrección y la tarjeta «Para ti»; los altavoces siguen leyendo al pulsarlos). Respetan el interruptor de sonido: con el sonido apagado no suena nada.
- **«Avisos de resultados»**: no hay servidor, así que no sale nada del dispositivo. Es una opción que muestra un **resumen semanal** (actividades, días practicados, respuestas y aciertos de los últimos 7 días) al abrir el panel. Los avisos push o por correo llegarán con la sincronización en la nube (fase 2).
- **Idioma**: solo existe el castellano; se muestra fijo («Español») con una nota. No se inventan traducciones.
- **Datos**: nuevo almacén `settings` en IndexedDB (versión 6, paso nuevo de `MIGRATIONS`, sin tocar los datos existentes). La copia de seguridad ya recorre `objectStoreNames`, así que lo incluye; se prueba la ida y vuelta. Valores ausentes o ilegibles caen a los predeterminados.

### Fuera de alcance

- **Pozo, Club Social y acceso libre a programas** (RF11): no existen en Nubo. Los programas llegan con `add-programs-and-plans`; el Pozo y el Club Social son funciones sociales que no se prevén. No se dejan interruptores vacíos.
- Idiomas distintos del castellano y traducciones.
- Notificaciones push, correo o cualquier envío fuera del dispositivo (necesitan nube).
- Varios alumnos (RF01–RF03) y tutores secundarios (RF12).
- Apagar la voz de las frases propias del rincón del circo (saludo, aviso, despedida y poses): son respuesta a un toque o parte de su final y siguen el interruptor de sonido.

Cubre: **RF11** (en lo que Nubo tiene hoy). Toca RF07 (sonido y voz), RF15, RF16 y RF13/RF14 (solo su visibilidad) y RF17 (días y duración).

## Capabilities

### New Capabilities
- `family-settings`: pestaña «Ajustes», almacenamiento y copia, mundo virtual (días y duración), funciones del niño activables, sonido y voz por defecto, resumen semanal, idioma fijo.

### Modified Capabilities
- `spoken-prompts`: «Interruptor de sonido» (valor inicial configurable) y «El enunciado se lee al presentarse el ejercicio» (salvo que la lectura automática esté desactivada).

## Impact

- `packages/world-engine`: duración de la visita y tope diario opcionales en la configuración (valores por defecto intactos).
- `packages/audio-engine`: `Narrator.setAutoVoice`.
- `apps/web`: `settings/` (tipos, repositorio, proveedor), `storage/db.ts` (versión 6), `storage/index.ts`, `family/SettingsView.tsx` y la pestaña, `Entry`, enlaces del Camerino, los diplomas, el circo y `ForYou`, y `sound-preference`.
- Los tests que fijan `DB_VERSION = 5` y la lista de almacenes se actualizan.
