# family-settings Specification

## Purpose

Define la pestaña «Ajustes» del panel de la familia (RF11): qué puede activar o cerrar el adulto para el niño de este dispositivo, cómo se guarda y cómo se aplica en las pantallas infantiles. Solo para adultos; sin envíos fuera del dispositivo.

## ADDED Requirements

### Requirement: Pestaña «Ajustes» tras la puerta adulta
El panel de la familia SHALL ofrecer una pestaña «Ajustes», accesible solo tras la puerta adulta, con grupos para el rincón del circo, las funciones del niño, el sonido y la voz, los resultados y el idioma. Cada cambio SHALL guardarse al momento y aplicarse en la pantalla infantil sin recargar. (RF11)

#### Scenario: Cambiar un ajuste
- **GIVEN** el panel abierto en «Ajustes» tras superar la puerta
- **WHEN** el adulto desactiva el Camerino y vuelve a la pantalla infantil
- **THEN** el botón del Camerino no aparece, sin recargar la página

#### Scenario: Sin puerta no hay ajustes
- **WHEN** se abre `#/familia/ajustes` sin haber superado la puerta
- **THEN** solo se ve la pregunta de la puerta

### Requirement: Ajustes guardados en el dispositivo sin pérdida de datos
Los ajustes SHALL guardarse en IndexedDB con la clave del alumno, sobrevivir a una recarga y SHALL incluirse en la copia de seguridad y su restauración. Añadir el almacén SHALL NOT modificar los datos existentes. Un valor ausente o ilegible SHALL caer al predeterminado, sin errores. (RF11)

#### Scenario: Migración
- **GIVEN** una base de la versión anterior con práctica, compras y retos
- **WHEN** la app la abre
- **THEN** todos los datos siguen igual y los ajustes tienen sus valores por defecto

#### Scenario: Ida y vuelta por la copia
- **GIVEN** ajustes cambiados y una copia guardada
- **WHEN** se restaura en un dispositivo vacío
- **THEN** los ajustes son los de la copia

### Requirement: Rincón del circo: activación, días y visita
El adulto SHALL poder activar o desactivar el rincón del circo, elegir los días de la semana en que se abre y la duración de la visita entre 3, 5 y 8 minutos (el máximo diario es el doble). Con los valores por defecto SHALL abrirse como hoy: todos los días, tras la actividad, 5 y 10 minutos. (RF11, RF17)

#### Scenario: Día no permitido
- **GIVEN** el circo sin el martes y hoy es martes, con la actividad hecha
- **WHEN** el niño toca el candado del circo
- **THEN** el circo no se abre y se explica con el mensaje de día cerrado

#### Scenario: Circo desactivado
- **GIVEN** el circo desactivado
- **WHEN** el niño ve la bienvenida o abre `#/mundo`
- **THEN** no hay botón del circo y la dirección directa muestra un mensaje amable con «Volver»

#### Scenario: Visita más corta
- **GIVEN** la visita de 3 minutos
- **WHEN** el niño entra en el circo
- **THEN** la visita acaba a los 3 minutos con la despedida

### Requirement: Funciones del niño que se pueden cerrar
El adulto SHALL poder desactivar el Camerino, la galería de diplomas y la tarjeta «Para ti». Una función desactivada SHALL ser inaccesible para el niño (sin botón y con la dirección directa cerrada con un mensaje amable y «Volver») y SHALL NOT borrar datos; el panel SHALL seguir mostrándolos. (RF11)

#### Scenario: Diplomas desactivados
- **GIVEN** diplomas ganados y la galería desactivada
- **WHEN** el niño abre `#/diplomas`
- **THEN** ve el mensaje de función cerrada y «Volver», y el panel sigue listando los diplomas

#### Scenario: Reactivar recupera todo
- **GIVEN** el Camerino desactivado tras comprar un objeto
- **WHEN** el adulto lo vuelve a activar
- **THEN** el niño lo abre y conserva sus compras y su saldo

### Requirement: Sonido al empezar y lectura automática
El adulto SHALL poder fijar el sonido inicial y activar o desactivar la lectura automática. La lectura automática desactivada SHALL callar el enunciado, la corrección y la tarjeta «Para ti» al presentarse, y los altavoces SHALL seguir leyendo al pulsarlos. Con el sonido apagado SHALL NOT sonar nada. (RF07, RF11)

#### Scenario: Cambiar el sonido inicial
- **GIVEN** un niño que no ha tocado el interruptor de sonido
- **WHEN** el adulto desactiva «Sonido al empezar»
- **THEN** la bienvenida muestra el sonido desactivado

### Requirement: Resumen semanal en lugar de avisos
Con «Avisos de resultados» activado, el panel SHALL mostrar al abrirlo un resumen de los últimos 7 días (actividades, días con práctica y aciertos), calculado con el reloj del dispositivo. SHALL NOT enviar nada fuera del dispositivo, y la pantalla SHALL indicar que los avisos al móvil o al correo llegarán con la nube. (RF11)

#### Scenario: Resumen visible
- **GIVEN** el aviso activado y dos actividades completadas esta semana
- **WHEN** el adulto abre el panel
- **THEN** ve «2 actividades» en el resumen semanal y ninguna petición de red

### Requirement: Idioma fijo y funciones inexistentes
El idioma SHALL mostrarse como «Español» sin control para cambiarlo, con una nota de que es el único disponible. «Pozo», «Club Social» y el acceso libre a programas SHALL NOT aparecer como controles mientras no existan. (RF11)

#### Scenario: Idioma
- **WHEN** el adulto abre «Ajustes»
- **THEN** ve «Español» y la nota, sin selector
