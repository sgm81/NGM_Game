# Proposal

## Why

Requisitos.md prevé más materias además de Matemáticas, y «Lectura» (mecánica lectora) es la primera tras las matemáticas. Una niña de 5 años en Educación Infantil en España aprende primero las letras en mayúscula, los nombres de las vocales y las consonantes frecuentes, y a notar con qué sonido empieza una palabra (conciencia fonológica). Este cambio abre la materia «Lectura» con dos habilidades de prelectura, reutilizando sin cambios la regla de adaptación, el flujo «elegir y confirmar», los diplomas y el panel de la familia, que por primera vez cambian de verdad entre dos materias.

## What Changes

- **Materia «Lectura»** en `milestones-engine` (`subjects.ts`): sus propios objetivos, diplomas y guías. El selector de materia del panel (Diplomas y Recursos) cambia entre Matemáticas y Lectura. Las actividades y rachas siguen contando solo en Matemáticas (las sesiones no llevan materia).
- **Dos habilidades nuevas, dos niveles cada una** (se mantiene el modelo de dos niveles de toda la aplicación):
  - `letters` («letras»). Nivel 1: se oye el nombre de una vocal y se busca entre 3 letras mayúsculas (A E I O U). Nivel 2: se oye el nombre de una vocal o de una consonante frecuente (M P S L T) y se busca entre 4 mayúsculas. Nunca van juntas dos letras que se confunden a la vista (I con L o T, por ejemplo).
  - `sounds` («sonidos»). Nivel 1 (sonido inicial): «¿Cuál empieza como SOL?»; se ve el dibujo de la palabra modelo y hay 3 dibujos entre los que elegir; la correcta empieza por la misma sílaba y las otras dos por letras distintas. Nivel 2 (sílabas): se ve el dibujo de una palabra con su sílaba inicial («PA – ?») y hay 3 sílabas para completarla (TO).
- **Vocabulario cerrado de 13 palabras** concretas y sin ambigüedad: luna, lupa, casa, cama, pato, pala, sol, sopa, mano, mapa, oso, ojo y tomate (seis pares que comparten sílaba inicial y una palabra suelta); cada una con un dibujo SVG original de circo y ballet, solo con tokens, registrado en `REGISTRO.md`. Las letras se dibujan con la tipografía de la aplicación, grandes.
- **La voz nunca dice un fonema aislado** («/m/»): solo palabras enteras, sílabas (MA, TO…) o nombres de letra («eme»). La voz se mantiene detrás del catálogo de fragmentos (prefijos `lt`, `wr` y `sy`), de modo que unas grabaciones puedan sustituir cada frase más adelante.
- **Generación determinista** con semilla y versión de plantilla, validada con 100 variantes por nivel (solución única, sin dos opciones con la misma inicial, sin letras confundibles juntas, sin que una sílaba distractora forme otra palabra del vocabulario).
- **Mezcla de materias en una actividad**: la rotación por posición pasa a siete turnos —contar, comparar, sumar, formas, series, letras, sonidos— dentro de los mismos 10 minutos. La lectura ocupa 2 de cada 7 turnos (≈ 29 %). **Pendiente de revisión pedagógica.**
- **Adaptación**: objetivos `letters-1/2` y `sounds-1/2` con la misma regla de ventanas de cinco; `letters-2 ← letters-1`, `sounds-2 ← sounds-1`; ninguno depende de contar. **El diagnóstico inicial no incluye lectura** (sigue con contar, comparar y sumar, 9 preguntas): las habilidades de lectura empiezan en el nivel 1 y la adaptación las lleva desde ahí.
- **Diplomas y recursos** en «Lectura»: un diploma por objetivo consolidado (4) con motivo propio y una guía original en castellano por objetivo.
- **Panel**: el progreso muestra los grupos «Letras» y «Sonidos»; el total de objetivos pasa de 10 a 14.
- Pantallas de 1280×800 y 820×1180 sin desplazamiento ni solape con la bailarina.

### Fuera de alcance

- Leer palabras o frases, escribir, trazar letras, minúsculas y letra ligada (siguiente paso natural: nivel «leer palabras» con minúsculas).
- Reconocer sílabas intermedias o finales, rimas y conteo de sílabas.
- Grabaciones de voz (el diseño las deja preparadas, pero no se graban).
- Un diagnóstico inicial de lectura.
- Cambiar la regla de adaptación o sus umbrales (siguen pendientes de revisión de un especialista).
- Distinguir materia en las sesiones (las actividades y rachas siguen siendo de Matemáticas).

Cubre: **RF19** (generación), **RF06** (adaptación), **RF07** (respuesta táctil), **RF16** (diplomas y recursos por materia), **RF10** (progreso en el panel) y el área de Lectura (mecánica lectora) de Requisitos.md.

## Capabilities

### New Capabilities
- `reading-exercises`: plantillas de letras y sonidos, vocabulario, validación, dibujo, respuesta táctil, voz sin fonemas aislados y diagnóstico sin lectura.
- `reading-milestones`: materia «Lectura» en diplomas, recursos y progreso del panel.

### Modified Capabilities
- `exercise-generation`: tipos de ejercicio y rotación de habilidades (siete).
- `adaptive-difficulty`: objetivos y prerrequisitos (catorce) y selección del siguiente objetivo.

## Impact

- `packages/shared-types`: `Skill` con `letters` y `sounds`, parámetros, opciones `letter`, `word` y `syllable`.
- `packages/exercise-generators`: plantillas `letters` y `sounds`, vocabulario, validación y rotación de siete.
- `packages/exercise-renderers`: `LettersScene`, `SoundsScene` y `WordArt`; `packages/ui`: motivos de diploma.
- `packages/adaptive-engine` (asociación habilidad–materia), `packages/milestones-engine` (materia «Lectura»), `packages/audio-engine`, `apps/web` (panel, textos, voz).
- **Efecto sobre datos antiguos**: el turno de cada habilidad pasa de `orden mod 5` a `orden mod 7`; solo afecta a qué respuestas antiguas cuentan en una ventana de recuperación de un prerrequisito. No hay cambio de IndexedDB ni de versión de regla.
