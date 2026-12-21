# virtual-world Specification

## Purpose

Define el rincón del circo: un espacio tranquilo y hablado al que la niña entra después de practicar, con una regla de acceso configurable y una visita corta con final natural. Cubre la parte local de RF17; el buzón de dudas moderado queda para la sincronización en la nube. (RF17, RF11, RF07)

## ADDED Requirements

### Requirement: El mundo se abre tras la actividad del día
El mundo virtual SHALL poder abrirse solo cuando hay una actividad completada en el día local. La pantalla de actividad completada y la bienvenida de práctica SHALL mostrar su acceso; ningún ejercicio, pausa ni diagnóstico SHALL mostrarlo. Cerrado, el acceso SHALL verse cerrado con un símbolo además del color y SHALL dar y leer un motivo amable. La dirección directa SHALL mostrar el mismo motivo, no el juego. (RF17)

#### Scenario: Cerrado antes de practicar
- **GIVEN** un día sin actividad completada
- **WHEN** se abre la bienvenida y se toca el acceso al mundo
- **THEN** no se entra, se ve y se oye que el circo abre al terminar la actividad y no se registra ningún tiempo

#### Scenario: Abierto al completar la actividad
- **WHEN** se completa una actividad de 10 minutos
- **THEN** la pantalla final ofrece entrar al mundo y la bienvenida de ese día también

#### Scenario: Dirección directa sin actividad
- **GIVEN** un día sin actividad completada
- **WHEN** se escribe la dirección del mundo
- **THEN** se muestra el motivo y «Volver», sin la bailarina interactiva ni los objetos

#### Scenario: Sin acceso durante un ejercicio
- **GIVEN** una actividad en marcha con un ejercicio en pantalla
- **THEN** no hay ningún control que lleve al mundo

### Requirement: La regla de acceso es configurable en código
La decisión de acceso SHALL ser una función pura de una configuración (`requireActivity` y días de la semana permitidos), del día local, de los días con actividad completada y del tiempo usado hoy. El valor por defecto SHALL permitir todos los días tras completar la actividad. La aplicación SHALL aceptar otra configuración sin cambios en las pantallas, y SHALL NOT ofrecer ningún ajuste al adulto en este cambio. (RF11, RF17)

#### Scenario: Valor por defecto
- **GIVEN** la configuración por defecto, un día con actividad y sin tiempo usado
- **THEN** el acceso está abierto; sin actividad, cerrado por falta de actividad

#### Scenario: Día no permitido
- **GIVEN** una configuración que solo permite el sábado y el domingo y un martes con actividad
- **THEN** el acceso está cerrado por día no permitido

#### Scenario: Sin exigir actividad
- **GIVEN** una configuración con `requireActivity` falso y un día sin actividad
- **THEN** el acceso está abierto

#### Scenario: Mismo resultado siempre
- **WHEN** se evalúa la regla dos veces con las mismas entradas, con el reloj inyectado
- **THEN** el resultado es idéntico y no depende de la hora real

### Requirement: Visita corta y tiempo diario limitado
Una visita SHALL durar como máximo 5 minutos y el mundo SHALL ofrecer como máximo 10 minutos al día; con el tiempo del día agotado el acceso SHALL cerrarse con un motivo amable. El tiempo restante SHALL mostrarse como camino de estrellas, y en los últimos 30 s SHALL avisarse con calma. Ocultar la pestaña SHALL NOT parar el reloj. Los valores SHALL estar en un solo sitio, marcados como pendientes de revisión pedagógica. (RF17)

#### Scenario: Duración de la visita
- **GIVEN** un día sin tiempo usado
- **THEN** la visita dura 5 minutos; con 7 minutos usados dura 3; con 10 usados el acceso está cerrado por tiempo agotado

#### Scenario: Aviso al final
- **WHEN** quedan 30 segundos
- **THEN** Nubo se adormece, se muestra y se oye un aviso corto y el juego sigue disponible

#### Scenario: El reloj no se para
- **WHEN** la pestaña queda oculta 6 minutos durante una visita
- **THEN** al volver la visita ha terminado y se ve la despedida

#### Scenario: Tiempo de otro día
- **GIVEN** 10 minutos usados ayer
- **THEN** hoy el uso es cero

### Requirement: Final natural con despedida
Al agotarse la visita el mundo SHALL dejar de aceptar toques, mostrar y decir una despedida amable y ofrecer un único botón «Volver» a la pantalla de la que se entró. SHALL NOT reiniciar ni prolongar la visita. Salir antes con «Volver», disponible siempre, SHALL cobrar solo el tiempo usado y SHALL cortar cualquier lectura. (RF17)

#### Scenario: Final y vuelta
- **WHEN** se agota la visita
- **THEN** se oye la despedida, desaparecen los objetos interactivos, queda «Volver» y al pulsarlo se vuelve a la pantalla desde la que se entró (la bienvenida o la pantalla final)

#### Scenario: Salir antes
- **WHEN** se pulsa «Volver» a los 90 segundos
- **THEN** se vuelve a la pantalla anterior y el uso del día suma 90 segundos, sin más

#### Scenario: Un segundo rato el mismo día
- **GIVEN** una visita de 5 minutos terminada
- **WHEN** se vuelve a entrar desde la bienvenida
- **THEN** la nueva visita dura como máximo los 5 minutos que quedan del día

### Requirement: Juego con toques, sin leer y sin presión
El mundo SHALL ofrecer a la bailarina, a Nubo y a tres objetos de circo (tambor, campana y globos) como controles táctiles de al menos 44×44 px; cada toque SHALL dar una respuesta visible y otra sonora y SHALL ser repetible. Cada toque a la bailarina SHALL pasar a una pose distinta. SHALL NOT haber puntuación, estrellas nuevas, fallos, compras, anuncios, enlaces externos ni formularios. Cada control SHALL tener nombre accesible. (RF17, RF07)

#### Scenario: Poses de la bailarina
- **WHEN** se toca a la bailarina cuatro veces
- **THEN** pasa por vuelta, brazos arriba, saludo y reverencia, cada una dicha en voz alta, y vuelve al reposo sola

#### Scenario: Nubo y los objetos
- **WHEN** se toca a Nubo y a cada objeto
- **THEN** cada uno se anima y suena, y un toque rápido repetido reinicia la reacción sin acumularla

#### Scenario: Cerrado al exterior
- **WHEN** se recorre el mundo
- **THEN** no hay enlaces externos, campos de texto, botones de compra ni de envío

#### Scenario: Estrellas intactas
- **GIVEN** un saldo de estrellas
- **WHEN** se juega una visita completa
- **THEN** el saldo y el libro de movimientos no cambian

### Requirement: Voz y sonido con el interruptor de sonido
Las frases del mundo (bienvenida, poses, objetos, aviso, despedida y motivos de acceso cerrado) SHALL construirse con fragmentos del catálogo de audio. Los efectos de los objetos SHALL ser suaves y sintetizados. Con el sonido desactivado SHALL NOT sonar nada; sin voz o sin Web Audio el mundo SHALL funcionar igual sin mostrar errores. (RF07, RF17)

#### Scenario: Catálogo completo
- **WHEN** se construyen todas las frases del mundo
- **THEN** cada fragmento existe en el catálogo con texto no vacío

#### Scenario: Bienvenida y toque hablados
- **GIVEN** voz disponible y sonido activado
- **WHEN** se entra y se toca la campana
- **THEN** se oye la bienvenida una sola vez y después un sonido de campana con su frase

#### Scenario: Sin sonido
- **GIVEN** el sonido desactivado
- **WHEN** se tocan los objetos
- **THEN** no suena nada y siguen animándose

### Requirement: Lo equipado se ve y el movimiento se reduce
La bailarina y Nubo SHALL llevar lo equipado en el Camerino. Con `prefers-reduced-motion` la bailarina SHALL mostrar posturas quietas y Nubo y los objetos SHALL responder con un halo que se desvanece, sin desplazamientos ni destellos en movimiento. (RF17, RF07)

#### Scenario: Atuendo en el mundo
- **GIVEN** unas zapatillas equipadas en el Camerino
- **WHEN** se abre el mundo
- **THEN** la bailarina lleva esas zapatillas

#### Scenario: Movimiento reducido
- **GIVEN** `prefers-reduced-motion: reduce`
- **WHEN** se toca a Nubo y a un objeto
- **THEN** no se desplazan ni hay partículas, y se ve el halo y se oye el sonido

### Requirement: Maquetación sin desplazamiento ni solapes
El mundo SHALL mostrarse a 1280×800 y 820×1180 sin desplazamiento de la pantalla y sin que se solapen la cabecera, los mensajes, Nubo, la bailarina y los objetos, con foco visible en todos los controles. (RF07)

#### Scenario: Escritorio y tableta vertical
- **WHEN** se abre el mundo a 1280×800 y a 820×1180, jugando y con el mensaje de despedida
- **THEN** no hay desplazamiento y los rectángulos de los controles y de los mensajes no se cortan entre sí

### Requirement: Datos en el dispositivo, carga diferida y arte original
El único dato nuevo SHALL ser el tiempo usado hoy, guardado en el dispositivo; el mundo SHALL NOT enviar nada fuera ni abrir conexiones. El mundo SHALL cargarse como un trozo aparte, sin superar los 500 KB comprimidos de la carga inicial. Todo su arte SHALL ser original, con tokens de color, y figurar en el registro de recursos. (RF17)

#### Scenario: Carga inicial
- **WHEN** se compila la aplicación
- **THEN** el mundo está en un trozo aparte y la comprobación de peso de la carga inicial pasa

#### Scenario: Sin red
- **WHEN** se juega una visita completa
- **THEN** no se hace ninguna petición de red

#### Scenario: Recurso sin registrar
- **WHEN** se añade el arte del mundo
- **THEN** la comprobación del registro lo encuentra con origen y licencia
