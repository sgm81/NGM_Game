# Proposal

## Why

Nubo es para niños de 5 años que todavía no leen: hoy cada enunciado («¿Cuántas setas mágicas hay?») y cada corrección solo aparecen escritos, así que el niño necesita que un adulto se los lea y no puede practicar solo. RF07 pide que un niño complete una actividad de conteo sin leer instrucciones; la voz es la pieza que falta.

## What Changes

- Cada enunciado se lee en voz alta automáticamente al presentarse el ejercicio, y un botón grande con un altavoz permite volver a oírlo tantas veces como se quiera.
- El mensaje de corrección también se lee («¡Magia!», «¡Casi! Era el diez»), y nunca se corta: el siguiente enunciado espera a que termine.
- Efectos sonoros breves y originales, sintetizados en el navegador con la Web Audio API: acierto, error (suave, nunca de castigo) y actividad completada.
- La voz de esta versión es la síntesis de voz en castellano del propio dispositivo (Web Speech API). Todo lo que se dice se describe como una secuencia de fragmentos con clave de catálogo («cuántas-f», «objeto-setas-mágicas», «hay»…), de modo que más adelante se podrán sustituir por audios grabados sin tocar las plantillas ni la pantalla.
- Si el dispositivo no tiene voz en castellano o el audio está bloqueado, la actividad funciona igual en silencio y el botón del altavoz no se muestra.
- Un interruptor de sonido (sí/no) en la pantalla de bienvenida y en la de pausa, que se recuerda entre visitas.
- El sonido se detiene al pausar, al ocultar la pestaña y al terminar la actividad.

### Fuera de alcance

- Voz grabada o generada de antemano (Stack-Nubo.md propone locuciones pregeneradas): queda para un cambio posterior; este deja preparado el catálogo de fragmentos que usará.
- Teclado en pantalla y resto de RF07 (ratón, tacto y foco ya existen).
- Registrar cuántas veces se repite un enunciado: repetir un enunciado visible no es una ayuda según RF22 (solo lo es repetir un estímulo oculto, que aún no existe), así que no cambia `firstTryUnaided` ni el contenido del intento.
- Pantalla de ajustes de adulto (volumen, voz, velocidad) y música de fondo.
- Ilustraciones (cambio aparte, con temática de bailarinas).

Cubre: RF07 (sonido repetible; parcial). Respeta RF05 y RF22 (el sonido no altera el tiempo activo y se detiene en pausa).

## Capabilities

### New Capabilities
- `spoken-prompts`: lectura en voz alta de enunciados y correcciones, repetición a demanda, efectos sonoros, interruptor de sonido y comportamiento sin voz disponible.

### Modified Capabilities
<!-- Ninguna: el motor de actividad, la generación y la presentación mantienen sus requisitos. -->

## Impact

- Nuevo paquete `packages/audio-engine` (Stack-Nubo.md ya lo prevé): catálogo de fragmentos, construcción de frases a partir de los parámetros del ejercicio, puerto de voz con implementación Web Speech, efectos con Web Audio. Sin React.
- `apps/web`: `ActivityScreen` (botón de altavoz, interruptor), un hook que conecta el estado de la actividad con el audio, desbloqueo del audio en las pulsaciones de «Empezar» y «Continuar».
- `packages/ui`: componente `SpeakerButton` e icono de altavoz con los tokens existentes.
- Sin cambios en `exercise-engine`, `exercise-generators`, `adaptive-engine` ni en el almacenamiento. Sin dependencias externas nuevas (APIs del navegador).
