# Design

## Context

- Los enunciados los construyen las plantillas de `packages/exercise-generators` (`counting.ts`, `comparison.ts`, `addition.ts`) a partir de los parámetros del ejercicio y de `THEME_OBJECTS` (plural y género de cada objeto). La corrección la construye `ActivityScreen` con `strings.correct` y `strings.incorrect(solución)`.
- El motor (`exercise-engine`) expone el estado por un actor XState: `idle`, `loading`, `running.presenting`, `running.feedback` (1500 ms, `feedbackMs`), `paused`, `hidden`, `completed`. La pantalla se suscribe en `useActivity`.
- Toda entrada a una actividad pasa por una pulsación: «Empezar» o, tras recargar, «Continuar» (la actividad recuperada siempre arranca en pausa). Eso permite desbloquear el audio, que Safari en iPad y Chrome solo permiten tras un gesto del usuario.
- `openspec/config.yaml` fija la Web Audio API (no HTML Audio) para el audio, y Stack-Nubo.md prevé `packages/audio-engine` con el catálogo de locuciones. El usuario ha decidido usar ahora la voz del dispositivo (Web Speech API) y grabar más adelante.

## Goals / Non-Goals

**Goals:**
- Un niño que no lee completa una actividad oyendo enunciados y correcciones.
- Un único catálogo de fragmentos con claves estables, listo para sustituir la voz del dispositivo por audios grabados cambiando solo el reproductor.
- Ningún cambio en el motor, los generadores, la adaptación ni el almacenamiento; el sonido es una capa de presentación.
- Pruebas deterministas sin altavoces: el reproductor es un puerto con una implementación falsa que registra lo que se habría dicho.

**Non-Goals:**
- Voz grabada, elección de voz, volumen o velocidad configurables, música de fondo.
- Leer otros textos de la interfaz (bienvenida, pausa, fin) más allá del efecto de fin: se puede añadir después con el mismo catálogo.

## Decisions

### D1. Paquete `packages/audio-engine`, sin React

Contiene: catálogo (D2), construcción de frases (D3), el puerto `Speaker` y su implementación Web Speech (D4), los efectos con Web Audio (D5) y el coordinador de cola (D6). Prueba de independencia como en los otros paquetes: no importa React ni toca el DOM fuera de las implementaciones de navegador, que se inyectan. Depende de `@nubo/shared-types` y de `@nubo/exercise-generators` solo para leer `objectInfo` (plural y género), de modo que plural y género tienen una sola fuente.

Alternativa descartada: que las plantillas devuelvan los fragmentos junto al enunciado. Garantiza la igualdad por construcción, pero mezcla la voz con la generación y obliga a cambiar las plantillas cuando cambie la locución.

### D2. Catálogo de fragmentos

```ts
interface Segment { key: SegmentKey; text: string }   // text: lo que dice la voz del dispositivo
type Phrase = readonly Segment[];
```

Claves en kebab-case, agrupadas por prefijo: `q-` preguntas y conectores («q-cuantas-f» → «¿Cuántas», «q-cuantos-m», «q-hay», «q-donde-hay-mas», «q-toca-el-grupo», «q-juntamos-las», «q-juntamos-los», «q-en-total»), `obj-` objetos en plural («obj-mushroom» → «setas mágicas»), `num-` números en palabras («num-10» → «diez»), `fb-` correcciones («fb-magia» → «¡Magia!», «fb-casi-era-el», «fb-grupo-izquierda», «fb-grupo-derecha»). El catálogo es un objeto `as const` en un único fichero, para que una futura grabación sea «un audio por clave». Cuando haya audios, cada clave tendrá además un `clip` opcional; el reproductor de clips no se implementa ahora.

### D3. Construcción de frases

- `promptPhrase(exercise): Phrase` según `exercise.params.template` y `objectKind`, reproduciendo exactamente el texto de la plantilla.
- `feedbackPhrase(exercise, result): Phrase`: acierto «¡Magia!»; error «¡Casi! Era el» + número en palabras, o «grupo de la izquierda/derecha» en comparar.
- Prueba de igualdad: para 100 variantes de cada plantilla, nivel y tema, `phrase.map(s => s.text).join(' ')` normalizado (espacios) es igual a `exercise.prompt`. Si una plantilla cambia su texto sin actualizar el catálogo, esta prueba falla.
- La corrección escrita sigue mostrando cifras («Era el 10.») y la hablada dice palabras («Era el diez»). Es intencionado: la prueba de igualdad aplica al enunciado.

### D4. Puerto `Speaker` y voz del dispositivo

```ts
interface Speaker {
  readonly available: boolean;            // hay voz en castellano
  speak(phrase: Phrase): Promise<void>;   // resuelve al terminar o al cancelarse
  cancel(): void;
  unlock(): void;                         // llamar dentro de una pulsación
}
```

`createWebSpeechSpeaker(window)`: elige la primera voz cuyo `lang` empiece por `es-ES`, si no `es`; espera a `voiceschanged` (con un límite de 1 s) porque las voces cargan en diferido; `rate` 0.9, `pitch` 1.1. Une los textos de la frase en una sola `SpeechSynthesisUtterance` (la voz del dispositivo entona mejor la frase entera). `unlock()` habla una frase vacía dentro del gesto (necesario en iOS). Si `speechSynthesis` no existe o no hay voz `es`, `available` es falso y `speak` resuelve en el acto. Errores de la utterance (`error`, `interrupted`) resuelven la promesa sin lanzar.

`createFakeSpeaker()` para pruebas: registra las claves de cada frase y permite terminar la lectura en curso a mano.

### D5. Efectos con Web Audio

Tres efectos sintetizados con osciladores y envolventes, sin ficheros: acierto (arpegio ascendente de tres notas, ~400 ms), error (dos notas descendentes suaves de onda senoidal, ~300 ms, volumen menor que el acierto) y fin (arpegio más largo, ~1 s). Un único `AudioContext` creado perezosamente y reanudado en `unlock()`. Puerto `Effects { play(name): void; stop(): void; unlock(): void }` con implementación falsa para pruebas. Son originales y generados por código, así que se registran en `assets/REGISTRO.md` como «Original, sintetizado por código para Nubo».

### D6. Coordinador: qué suena y cuándo

`createNarrator({ speaker, effects })` recibe eventos de alto nivel y decide la cola:

| Evento | Acción |
|---|---|
| `presented(exercise)` | encola `promptPhrase`; si hay una corrección leyéndose, espera a que termine (no la corta) |
| `replay(exercise)` | cancela la lectura del enunciado en curso y lo vuelve a leer desde el principio; no afecta a una corrección en curso (el botón no se muestra durante la corrección) |
| `answered(exercise, result)` | efecto + encola `feedbackPhrase` |
| `stopped()` (pausa, oculto) | cancela voz, efectos y cola |
| `completed()` | cancela todo y reproduce una vez el efecto de fin |
| `setEnabled(false)` | como `stopped()` y no acepta nada más hasta `setEnabled(true)` |

En la web, `useNarration(snapshot)` traduce transiciones del actor a estos eventos comparando el estado anterior con el actual: entrar en `running.presenting` con un `currentExercise.id` distinto, o volver a él desde `paused` (Continuar), dispara `presented`; entrar en `running.feedback` dispara `answered` con `context.lastAnswer`; `paused`/`hidden` disparan `stopped`; `done` dispara `completed`. Las pulsaciones de «Empezar» y «Continuar» llaman a `unlock()` de voz y efectos antes de `send`.

La corrección dura 1500 ms en el motor y su lectura puede durar algo más; por eso el siguiente enunciado espera en cola en lugar de cortar la corrección. El motor no cambia: el tiempo activo corre igual que sin sonido.

### D7. Interruptor y preferencia

`SoundToggle` (en `packages/ui`) muestra un icono de altavoz con o sin ondas y el texto «Sonido: sí» / «Sonido: no» (no depende del color), `aria-pressed`. Se muestra en el panel de bienvenida y en el de pausa. La preferencia se guarda en `localStorage` (`nubo.sound`, por defecto activado); es una preferencia del dispositivo, no del alumno, y no merece la base de datos. El altavoz (`SpeakerButton`, ≥64×64 px, `aria-label="Escuchar otra vez"`) se coloca dentro del panel del enunciado, a su izquierda, y solo se muestra si el sonido está activado y `speaker.available`.

### D8. Pruebas

- Vitest en `audio-engine`: catálogo completo (todas las combinaciones del espacio de generación), igualdad enunciado/frase, determinismo, cola del narrador con `FakeSpeaker`/`FakeEffects` (corrección no cortada, repetir reinicia, pausa vacía la cola, fin suena una vez, desactivado no suena), Web Speech con un `speechSynthesis` falso (sin voz `es` ⇒ `available=false`; espera a `voiceschanged`).
- Prueba de componente en la web: el altavoz aparece/desaparece según preferencia y disponibilidad; repetir no cambia el intento registrado (`firstTryUnaided` sigue verdadero).
- Playwright (Chromium): se inyecta con `page.addInitScript` un `speechSynthesis` falso con una voz `es-ES` que registra en `window.__spoken` las frases y termina cada una tras 200 ms del reloj de la página; escenarios: leer al presentar, repetir, error con «Era el diez» y siguiente enunciado después, pausa calla, interruptor recordado tras recargar, navegador sin voz (sin altavoz y actividad normal). Las capturas de revisión visual incluyen el altavoz y el interruptor.

## Risks / Trade-offs

- **Calidad de la voz del dispositivo** variable y algo robótica; en algunos Android puede no haber voz en castellano descargada. → Funciona en silencio sin altavoz (requisito), y el catálogo deja lista la sustitución por audios grabados.
- **Bloqueo de reproducción automática** si el primer gesto no desbloquea el audio en algún navegador. → `unlock()` en las dos únicas entradas; si falla, el niño aún puede pulsar el altavoz (otro gesto).
- **Desfase texto/voz** si alguien cambia un enunciado en una plantilla y no el catálogo. → La prueba de igualdad lo detecta en la CI.
- **Corrección más larga que 1500 ms** retrasa el siguiente enunciado un instante mientras el ejercicio ya está en pantalla. → Aceptable; la alternativa (alargar la corrección en el motor) cambia el ritmo y los requisitos del motor.
- **Pruebas e2e con voz real** no son fiables en CI. → Voz falsa inyectada; la prueba con voz real queda como verificación manual en la tablet.
