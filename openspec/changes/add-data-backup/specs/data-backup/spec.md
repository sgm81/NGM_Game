# data-backup Specification

## Purpose

Define el archivo de copia de seguridad de los datos del dispositivo, su exportación completa y su restauración estricta y atómica. Estado previo: Stack-Nubo.md, «Límite de esta fase».

## ADDED Requirements

### Requirement: La copia contiene todos los datos del dispositivo
El sistema SHALL exportar un único archivo JSON con el contenido de cada almacén de IndexedDB, recorridos de forma genérica, junto con la versión de formato, la versión de la base de datos, la versión de la app, la fecha de exportación y una suma de control.

#### Scenario: Ida y vuelta de todos los almacenes
- **GIVEN** datos en todos los almacenes
- **WHEN** se exporta y se restaura en una base vacía
- **THEN** cada almacén contiene exactamente los mismos registros

#### Scenario: Un almacén nuevo se incluye solo
- **GIVEN** un esquema con un almacén añadido
- **WHEN** se exporta
- **THEN** el archivo incluye ese almacén sin cambios en el exportador

### Requirement: El archivo se valida de forma estricta
Antes de cualquier cambio, el sistema SHALL rechazar un archivo que no sea JSON, tenga otro formato, estructura inválida, almacenes desconocidos o ausentes, claves repetidas o una suma de control distinta, con un mensaje en castellano.

#### Scenario: Archivo corrupto
- **WHEN** se elige un archivo alterado o truncado
- **THEN** se muestra el motivo y los datos actuales no cambian

### Requirement: Versiones de base de datos
El sistema SHALL rechazar un archivo cuya versión de base de datos sea mayor que la de la app y SHALL migrar uno más antiguo con los mismos pasos de actualización del esquema que usa la app.

#### Scenario: Archivo de una versión más nueva
- **WHEN** el archivo declara una versión de base de datos mayor que la actual
- **THEN** se rechaza indicando que viene de una versión más nueva de Nubo

#### Scenario: Archivo de una versión antigua
- **GIVEN** una copia con la versión 1 de la base de datos
- **WHEN** se restaura
- **THEN** sus sesiones e intentos se conservan y el esquema queda en la versión actual

### Requirement: Restauración atómica
La restauración SHALL reemplazar el contenido de todos los almacenes en una sola transacción, de modo que ante cualquier error no cambie ningún dato.

#### Scenario: Fallo a mitad de la restauración
- **WHEN** falla la escritura de un registro durante el reemplazo
- **THEN** los datos anteriores siguen intactos en todos los almacenes
