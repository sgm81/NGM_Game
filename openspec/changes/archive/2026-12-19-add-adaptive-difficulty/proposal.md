# Proposal

## Why

Con los generadores, Nubo ya puede crear ejercicios de contar, comparar y sumar en dos niveles, pero siempre en el mismo nivel de partida y en rotación fija. El objetivo de producto es que «una respuesta del alumno cambie la siguiente actividad» (Requisitos-Smartick.md, objetivo). Este cambio decide qué practicar después a partir de las respuestas, con una regla determinista y explicable, y registra el progreso por objetivo que más adelante verá la familia.

## What Changes

- Añadir un motor de adaptación independiente de la interfaz (`packages/adaptive-engine`) que aplica la regla inicial de Requisitos-Smartick.md por habilidad y nivel, en ventanas de cinco respuestas independientes (RF06):
  - 4 o 5 aciertos al primer intento sin ayuda: el objetivo queda consolidado y se prueba el siguiente nivel.
  - 2 o 3: se sigue en el mismo nivel con ejemplos nuevos.
  - 0 o 1: se recupera un prerrequisito y se marca que hace falta una explicación visual.
- Definir los objetivos (cada habilidad y nivel) y sus prerrequisitos.
- Registrar cada decisión con su motivo, las respuestas en que se basa y la versión de la regla (RF06).
- Calcular el progreso por objetivo como objetivos consolidados sobre objetivos definidos, con el denominador visible, distinguiendo «sin evaluar» de «rendimiento bajo» (RF10, parte de datos).
- Derivar todo de los intentos guardados, de modo que recalcular produzca el mismo resultado y una recarga no cambie las decisiones.
- Guardar en cada intento la habilidad, el nivel, la plantilla y si fue primer intento sin ayuda (modifica `session-recovery`).
- Sustituir la rotación fija de habilidades por la selección adaptativa (modifica `exercise-generation`).

**Cobertura RF:** RF06 y la parte de datos de RF10. Prepara el informe del tutor (RF09, RF10) sin construir su interfaz.

**Fuera de alcance:**
- Interfaz del tutor, calendario y vista de evolución (RF09, RF10).
- Diagnóstico inicial (RF04): todos los objetivos empiezan sin evaluar y la práctica empieza en el nivel 1.
- Pantalla de explicación visual: se registra que hace falta, pero no se muestra todavía.
- Perfiles de alumno (RF01): el progreso se guarda para un único alumno local, con un identificador que permitirá varios alumnos más adelante.
- Ajustes independientes de tiempo de exposición y memoria visual (no existen todavía en los generadores).
- Repasos espaciados («próximo repaso»).

## Capabilities

### New Capabilities
- `adaptive-difficulty`: cómo se decide el siguiente objetivo a practicar a partir de las respuestas: ventanas, umbrales, prerrequisitos, decisiones explicables y deterministas.
- `learning-progress`: estado de cada objetivo del alumno (sin evaluar, en práctica, rendimiento bajo, consolidado) y porcentaje de objetivos consolidados con su denominador.

### Modified Capabilities
- `session-recovery`: cada intento guarda además la habilidad, el nivel, la plantilla y si fue primer intento sin ayuda.
- `exercise-generation`: la siguiente habilidad y su nivel los decide el motor de adaptación en lugar de una rotación fija.

## Impact

- Paquete nuevo `packages/adaptive-engine` (TypeScript puro, sin React ni almacenamiento).
- `packages/shared-types`: `Attempt` gana `skill`, `level`, `template` y `firstTryUnaided`; tipos nuevos de objetivo, decisión y progreso.
- `packages/exercise-generators`: la fuente de ejercicios acepta un selector externo.
- `apps/web`: lee los intentos del alumno al empezar, conecta el selector adaptativo y guarda el progreso derivado en IndexedDB (versión 2 de la base de datos, con migración).
- **Orden:** se implementa cuando el PR de `add-exercise-generators` esté fusionado, y se archiva después de él, porque modifica su spec.
