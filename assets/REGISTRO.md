# Registro de recursos de Nubo

Cada imagen, ilustración, fuente, animación o sonido incluido en la aplicación debe tener una fila aquí con su origen, autor y licencia (requisito «Recursos originales y registrados» de la identidad visual). La prueba `packages/ui/src/registry.test.ts` falla si un archivo de `packages/ui/src/assets/`, `packages/exercise-renderers/src/assets/`, `packages/audio-engine/src/assets/` o de `apps/web/public/` no aparece en la columna «Recurso».

No se admite ningún personaje, nombre, logotipo, tipografía propietaria, silueta reconocible ni otro elemento de una marca ajena (Disney incluida).

| Recurso | Qué es | Autor | Origen | Licencia | Fecha |
|---|---|---|---|---|---|
| `packages/ui/src/assets/MascotArt.tsx` | Mascota «Nubo» (nube mágica) con cinco estados, dibujada en SVG por código | Equipo Nubo (creada con Claude Code) | Original, creada para este proyecto | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
| `packages/ui/src/assets/SkyArt.tsx` | Cielo de cuento: degradado, estrellas, islas flotantes y nubes en SVG por código | Equipo Nubo (creada con Claude Code) | Original, creada para este proyecto | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
| `packages/ui/src/assets/icons.tsx` | Iconos de acierto (✓), de ánimo (nube con interrogación) y estrella, en SVG por código | Equipo Nubo (creada con Claude Code) | Original, creada para este proyecto | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
| `packages/exercise-renderers/src/assets/ObjectArt.tsx` | Los nueve objetos de los tres temas (setas mágicas, luciérnagas, hojas doradas; cristales, estrellas, faroles de luz; conchas, perlas, peces luna), dibujados en SVG por código | Equipo Nubo (creada con Claude Code) | Original, creada para Nubo | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
| `packages/exercise-renderers/src/assets/ThemeArt.tsx` | Fondos de los tres temas (bosque encantado, islas flotantes, mar mágico), dibujados en SVG por código | Equipo Nubo (creada con Claude Code) | Original, creada para Nubo | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
| Fredoka (paquete npm `@fontsource-variable/fredoka`) | Tipografía redondeada, variable (pesos 400–700), servida desde la propia app | Milena Brandão, Hafontia | https://fonts.google.com/specimen/Fredoka vía https://fontsource.org | SIL Open Font License 1.1 | 2026-12-19 |
| `packages/audio-engine/src/assets/effect-specs.ts` | Los tres efectos sonoros (acierto, error suave y actividad completada): notas y envolventes que `web-effects.ts` sintetiza con osciladores de la Web Audio API; no hay archivos de audio | Equipo Nubo (creada con Claude Code) | Original, sintetizado por código para Nubo | Propiedad del proyecto Nubo (sin terceros) | 2026-12-19 |
