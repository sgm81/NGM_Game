# Tasks

## 1. Catálogo y frases (`packages/audio-engine`)

- [x] 1.1 Crear `packages/audio-engine` con Vitest y la prueba de independencia copiada de los otros paquetes (sin React ni DOM fuera de las implementaciones de navegador inyectadas); verificar que la prueba falla al importar `react`
- [x] 1.2 Definir `Segment`, `Phrase` y el catálogo único de D2 (preguntas, objetos de los tres temas, números en palabras hasta `maxValue` del nivel más alto, correcciones); verificar con Vitest que todas las claves están en kebab-case con prefijo válido y texto no vacío
- [x] 1.3 Implementar `promptPhrase` y `feedbackPhrase` (D3) usando `objectInfo` de los generadores; verificar «Lo que se oye coincide con lo escrito» con 100 variantes de cada plantilla, nivel y tema, «Catálogo completo» recorriendo todas las combinaciones y soluciones, y «La misma frase para el mismo ejercicio»

## 2. Reproducción

- [x] 2.1 Definir los puertos `Speaker` y `Effects` y sus implementaciones falsas (`createFakeSpeaker`, `createFakeEffects`) que registran lo reproducido y permiten terminar una lectura a mano
- [x] 2.2 Implementar `createWebSpeechSpeaker` (D4): elección de voz `es-ES`/`es`, espera a `voiceschanged` con límite de 1 s, una utterance por frase, `unlock`, errores que resuelven sin lanzar; verificar con un `speechSynthesis` falso que sin voz en castellano `available` es falso y `speak` resuelve en el acto, y que con la voz cargada en diferido se usa
- [x] 2.3 Implementar los tres efectos con Web Audio (D5) y registrarlos en `assets/REGISTRO.md` como originales sintetizados por código; verificar con un `AudioContext` falso que cada efecto programa osciladores, que el de error tiene menor volumen que el de acierto y que la prueba de registro de recursos pasa
- [x] 2.4 Implementar `createNarrator` con la tabla de D6; verificar con los falsos: «Error con la solución en voz alta» (el siguiente enunciado espera al final de la corrección), «Repetir tres veces», «Pausa en mitad de la lectura», «Fin de la actividad» (efecto una sola vez) y que desactivado no suena nada

## 3. Interfaz

- [x] 3.1 Añadir a `packages/ui` el icono de altavoz, `SpeakerButton` (≥64×64 px, `aria-label`) y `SoundToggle` (texto «Sonido: sí/no», `aria-pressed`) con los tokens existentes; verificar con pruebas de componente el tamaño mínimo, el nombre accesible y que el estado no depende solo del color
- [x] 3.2 Añadir los textos nuevos a `strings.ts` («Escuchar otra vez», «Sonido: sí», «Sonido: no»)

## 4. Integración en la web

- [x] 4.1 Crear la preferencia de sonido en `localStorage` (`nubo.sound`, activada por defecto) y `useNarration` (D6), que traduce las transiciones del actor a eventos del narrador; inyectables en pruebas
- [x] 4.2 Conectar en `ActivityScreen`: `unlock()` en «Empezar» y «Continuar», `SpeakerButton` en el panel del enunciado solo con sonido activado y voz disponible, `SoundToggle` en bienvenida y pausa; verificar con pruebas de componente que el altavoz aparece y desaparece según preferencia y disponibilidad, y «Repetir no es ayuda» (el intento queda con `firstTryUnaided` verdadero)
- [x] 4.3 Verificar que el diseño sigue cabiendo sin scroll en 1280×800 y 820×1180 con el altavoz y el interruptor, y que las pruebas de solapamiento con la franja decorativa siguen pasando

## 5. Pruebas de recorrido y documentación

- [x] 5.1 Añadir en `e2e/helpers.ts` la voz falsa de D8 (`page.addInitScript` con una voz `es-ES` que registra en `window.__spoken` y termina cada frase a los 200 ms del reloj de la página) y una variante sin voces
- [x] 5.2 Añadir e2e con reloj pausado: «Una actividad de conteo sin leer», «Repetir tres veces», «Error con la solución en voz alta», «Pausa en mitad de la lectura», «Reanudar vuelve a leer el enunciado» tras recargar, «La elección se recuerda» y «Navegador sin voz en castellano»; verificar que los e2e existentes siguen pasando
- [x] 5.3 Añadir a las capturas de revisión visual una del ejercicio con el altavoz y otra de la pausa con el interruptor, en los dos tamaños; mirarlas y corregir lo que se vea mal
- [x] 5.4 Documentar en `Readme.md` cómo funciona la voz, cómo probarla en un dispositivo y cómo se sustituirá por audios grabados (un audio por clave del catálogo); verificar que `pnpm typecheck`, `pnpm test`, `pnpm build`, la comprobación de tamaño del bundle y `pnpm e2e` pasan

## Workflow follow-up

- Probar a mano en la tablet real que se oye la voz y los efectos (no se puede comprobar en la CI).
- Archivar el cambio cuando el PR esté fusionado y la CI de `main` en verde.
