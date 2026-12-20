# motivational-messages Specification

## Purpose

Define cómo el adulto programa mensajes motivadores con vigencia, cómo consulta su estado y vencimiento y cómo los ve y los oye la niña mientras están vigentes. (RF14)

## ADDED Requirements

### Requirement: Programar un mensaje con fecha de fin
El panel de la familia SHALL permitir programar un mensaje de hasta 140 caracteres con día de inicio (por defecto hoy) y fecha de fin obligatoria, inclusive, no anterior a hoy ni al inicio y a lo sumo 366 días después, con vista previa. Un mensaje no válido SHALL NOT guardarse y SHALL indicar el error junto al campo. (RF14)

#### Scenario: Programar un mensaje
- **WHEN** el adulto abre «Mensajes», escribe «¡Qué bien bailas!», elige fin el viernes, ve la vista previa y guarda
- **THEN** el mensaje aparece en la lista como vigente hasta el viernes

#### Scenario: Mensaje no válido
- **WHEN** intenta guardar sin texto, sin fecha de fin o con un fin anterior al inicio
- **THEN** no se guarda nada y cada campo erróneo muestra su error en texto

### Requirement: Estado y vencimiento visibles para el adulto
La sección «Mensajes» SHALL mostrar de cada mensaje su texto, su vigencia y su estado, con icono y texto: «Programado» antes del inicio, «Vigente» entre inicio y fin, ambos inclusive, «Vencido» después y «Cancelado». SHALL permitir editar y cancelar lo no vencido ni cancelado. (RF14)

#### Scenario: Estados según el día
- **GIVEN** un mensaje del martes al jueves
- **THEN** el lunes está «Programado», de martes a jueves «Vigente» y el viernes «Vencido» con «Venció el jueves»

#### Scenario: Cancelar
- **WHEN** el adulto cancela un mensaje vigente y confirma
- **THEN** pasa a «Cancelado» y la niña deja de verlo

### Requirement: La niña ve el mensaje mientras está vigente
La bienvenida SHALL mostrar el mensaje vigente (el más reciente si hay varios) en la tarjeta «Para ti» y SHALL dejar de mostrarlo cuando venza o se cancele. Los mensajes programados y los vencidos SHALL NOT mostrarse. (RF14)

#### Scenario: Vigente
- **GIVEN** un mensaje vigente hoy
- **THEN** la bienvenida muestra su texto con un altavoz

#### Scenario: Último día entero
- **WHEN** hoy es el día de fin, a las 23:59
- **THEN** el mensaje se sigue viendo, y al día siguiente ya no

#### Scenario: Varios vigentes
- **GIVEN** dos mensajes vigentes
- **THEN** se ve solo el creado más tarde

### Requirement: El mensaje se lee en voz alta sin añadir decisiones
Con el sonido activado y una voz disponible, el mensaje vigente SHALL leerse con la voz de `audio-engine` una vez al mostrarse, y el altavoz SHALL permitir oírlo de nuevo. Pulsar «Empezar» SHALL cortar la lectura. La tarjeta SHALL NOT tener otro botón principal. (RF14)

#### Scenario: Lectura y repetición
- **GIVEN** sonido activo, voz española y un mensaje vigente
- **THEN** se lee una vez y al pulsar el altavoz se lee otra vez

#### Scenario: Empezar corta la lectura
- **WHEN** pulsa «Empezar» mientras se lee
- **THEN** la lectura se cancela y la pregunta del ejercicio se lee sin esperar

#### Scenario: Sin voz o sin sonido
- **GIVEN** el sonido desactivado o ninguna voz española instalada
- **THEN** no hay altavoz, el texto se sigue viendo y no hay errores

### Requirement: Mensajes guardados en el dispositivo
Los mensajes SHALL guardarse solo en IndexedDB del dispositivo (versión 5). Guardar dos veces el mismo mensaje SHALL dejar uno solo y recargar SHALL conservarlo. (RF14)

#### Scenario: Recargar
- **WHEN** se programa un mensaje y se recarga
- **THEN** sigue en la lista con el mismo estado y la niña lo sigue viendo
