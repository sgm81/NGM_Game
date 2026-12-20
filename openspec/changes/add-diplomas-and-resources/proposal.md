# Proposal

## Why

RF16 pide agrupar diplomas y recursos por materia: el tutor cambia de materia y consulta sus hitos o tutoriales. Hoy la niña no recibe ningún reconocimiento por consolidar un objetivo, completar actividades o practicar varios días seguidos, y la familia no tiene guías para ayudar en casa. Los umbrales de entrega no están definidos en los requisitos, así que se proponen reglas simples y explicables, basadas en datos que ya existen, marcadas para revisión pedagógica.

## What Changes

- **Materias**. Un registro de materias (`maths` → «Matemáticas») que agrupa objetivos, hitos y recursos. Hoy solo existe Matemáticas (contar, comparar, sumar); añadir otra materia es añadir una entrada al registro. No se inventan materias falsas.
- **Hitos y diplomas (propuesta provisional)**. Once diplomas de Matemáticas: uno por **objetivo consolidado** (los 6 objetivos, según la decisión del motor adaptativo), **1, 5 y 10 actividades completadas** y **rachas de 3 y 7 días de práctica** (un día cuenta si tiene al menos una actividad completada, con las reglas del calendario del panel y la fecha local).
- **Idempotencia sin datos nuevos**. Los diplomas se **derivan** de los intentos y sesiones guardados con una función pura, igual que la adaptación y las estrellas: cada diploma tiene un identificador estable y la fecha en que se ganó (la de la decisión, de la actividad o del día que cerró el hito). Se gana una sola vez, recargar no lo repite y la práctica anterior ya cuenta. **No hay almacenes nuevos ni migración**: IndexedDB sigue en la versión actual.
- **Lado infantil**. Al terminar una actividad que gana un diploma, un momento breve y amable: el diploma aparece en la pantalla final y Nubo lo dice con la voz del dispositivo («¡Tienes un diploma nuevo!»), respetando el interruptor de sonido. Un acceso pequeño y redondo junto al Camerino lleva a «Mis diplomas» (`#/diplomas`), una galería de dibujos sin texto necesario; los pendientes se ven como siluetas.
- **Diplomas en SVG original** con la identidad de circo y ballet y solo tokens; registrados en `REGISTRO.md`.
- **Panel de la familia**: dos secciones nuevas, «Diplomas» y «Recursos», con selector de materia. Diplomas: «N de M», fecha de cada uno, la regla en palabras y el avance hacia los pendientes. Recursos: guía escrita por objetivo (qué practica y cómo ayudar en casa) y dos guías generales, en castellano, sin enlaces externos.

### Umbrales: pendientes de revisión pedagógica

Los hitos (6 objetivos, 1/5/10 actividades, rachas de 3/7 días) son una decisión de producto provisional. Viven en una tabla de un solo sitio con una versión de regla; un especialista debe validarlos antes de usarlos para evaluar aprendizaje.

### Fuera de alcance

- Retos y mensajes (RF13, RF14), puntos por diploma, diplomas imprimibles o compartibles, y envío de avisos.
- Otras materias o contenidos de ellas; aviso al tutor (RF11).
- Varios alumnos (RF01–RF03) y sincronización con servidor.
- Enlaces, vídeos o contenido de terceros en los recursos.

Cubre: **RF16**.

## Capabilities

### New Capabilities
- `milestone-diplomas`: materias, reglas de hitos, derivación idempotente con fecha.
- `child-diplomas`: celebración al terminar, voz, galería «Mis diplomas», arte original.
- `family-resources`: secciones «Diplomas» y «Recursos» del panel con selector de materia.

### Modified Capabilities

Ninguna.

## Impact

- Nuevo paquete puro `packages/milestones-engine` (depende de `adaptive-engine` y `shared-types`).
- `packages/audio-engine`: prefijo `dp` y frases de diploma en el catálogo.
- `packages/ui`: `DiplomaArt` y registro de arte.
- `apps/web`: carpeta `diplomas/` (proveedor, celebración, galería, enlace), ruta `#/diplomas`, secciones del panel, cambios mínimos en `ActivityScreen` y `Entry`.
- IndexedDB: sin cambios de esquema.
