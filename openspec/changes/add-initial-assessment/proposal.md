# Proposal

## Why

Hoy, la primera vez que la niña abre Nubo empieza a practicar contar 1, comparar 1 y sumar 1 sin que nadie sepa si eso es lo que le toca: si ya cuenta hasta diez, se aburre; si no, empieza a ciegas. RF04 pide una evaluación inicial que dé un **nivel de partida por habilidad**, y que abrir la bienvenida y volver no deje intentos registrados.

## What Changes

- **Diagnóstico «Vamos a conocernos»**: en la primera entrada (sin intentos ni práctica guardados) la bienvenida ofrece un diagnóstico corto en lugar de la práctica normal. Son 9 ejercicios (3 de contar, 3 de comparar y 3 de sumar, alternados) con la misma escena y el mismo enunciado hablado que la práctica.
- **Escalera determinista por habilidad**: cada habilidad empieza en nivel 1; si acierta, la siguiente pregunta es de nivel 2; el nivel 2 se confirma con una tercera. Si no, se queda en nivel 1.
- **Colocación explicable**: al terminar se guarda una decisión por habilidad (objetivo de partida, respuestas, aciertos, motivo en castellano, versión de la regla), igual que las decisiones de la adaptación, y la colocación **alimenta el estado adaptativo**: la primera actividad normal empieza en los objetivos colocados.
- **Corrección amable y neutra**: durante el diagnóstico el niño recibe «¡Gracias! ¡Vamos con otro!» tanto si acierta como si no; sin marca de error, sin solución, sin efecto de «casi».
- **Sesión propia**: no se rige por los 10 minutos de la actividad; se puede pausar, reanudar y sobrevive a una recarga (se reutiliza el motor de actividad con otra fuente de ejercicios, otro cierre —por número de ejercicios— y otro almacén).
- **Almacenamiento**: IndexedDB pasa a la versión 3 con dos almacenes nuevos para las sesiones y respuestas del diagnóstico, aparte de los intentos de práctica. Los datos existentes se conservan.
- **Entrada**: abrir la bienvenida y volver no registra nada; tras terminar, la siguiente entrada ofrece la práctica; salir a mitad reanuda el diagnóstico; quien ya tiene intentos o una actividad guardada salta el diagnóstico.

### Fuera de alcance

- Panel adulto para repetir el diagnóstico (cambio posterior; por eso la colocación se calcula del último diagnóstico completado y está pensada para recalcularse).
- Nuevas habilidades, niveles o rangos numéricos.
- Varios alumnos (RF01–RF03).
- Revisión pedagógica de las preguntas y la regla de colocación: los umbrales necesitan revisión de un especialista antes de usarse para evaluar aprendizaje.

Cubre: **RF04**. Toca RF06 (la colocación alimenta la adaptación), RF08 (guardado y recarga del diagnóstico) y RF07 (voz y accesibilidad de la bienvenida).

## Capabilities

### New Capabilities
- `initial-assessment`: diagnóstico inicial: cuándo se ofrece, preguntas y escalera, corrección amable, sesión propia recuperable y colocación explicable por habilidad.

### Modified Capabilities
- `adaptive-difficulty`: «Selección del siguiente objetivo» (el inicio sin historial pasa a depender del diagnóstico, si lo hay) y «Decisiones deterministas y recalculables» (también se derivan de las respuestas del diagnóstico).

## Impact

- `packages/shared-types`: `DecisionOutcome` añade `place`.
- `packages/adaptive-engine`: módulo `assessment` (regla, nivel de la siguiente pregunta, colocación) y `deriveState` con colocación opcional.
- `packages/exercise-engine`: la máquina admite duración y número máximo de ejercicios configurables (por defecto, igual que hoy).
- `packages/audio-engine`: frases de bienvenida, de agradecimiento y de fin; `Narrator.say` y `Narrator.acknowledged`.
- `apps/web`: pantalla de diagnóstico, elección de entrada, repositorio del diagnóstico (IndexedDB v3 y memoria), `useActivity` con dos variantes, helpers de e2e que saltan el diagnóstico donde se prueba la práctica.
