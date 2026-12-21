# family-backup Specification

## Purpose

Define la sección «Copia de seguridad» del panel de la familia: guardar, restaurar con confirmación y recordatorio. Solo para adultos, sin interfaz infantil.

## ADDED Requirements

### Requirement: Guardar copia desde el panel
La sección «Copia de seguridad» del panel SHALL ofrecer «Guardar copia», que entrega el archivo `nubo-copia-AAAA-MM-DD.json` con la Web Share API con archivo si existe y, si no, como descarga. No SHALL usar la red.

#### Scenario: Descarga
- **WHEN** el adulto pulsa «Guardar copia» en un navegador sin compartir archivos
- **THEN** se descarga un archivo con la fecha del día y se anota la fecha de la última copia

#### Scenario: Compartir cancelado
- **WHEN** el adulto cancela el cuadro de compartir
- **THEN** no se anota ninguna copia ni se muestra un error

### Requirement: Restaurar con resumen y confirmación
«Restaurar copia» SHALL pedir un archivo, validarlo, mostrar un resumen (fecha, número de actividades y estrellas) y exigir una confirmación explícita de que reemplaza los datos actuales antes de aplicarlo.

#### Scenario: Confirmar el reemplazo
- **GIVEN** un archivo válido seleccionado
- **WHEN** el adulto ve el resumen y confirma
- **THEN** los datos del dispositivo pasan a ser los de la copia y la app se recarga

#### Scenario: Cancelar
- **WHEN** el adulto cancela tras ver el resumen
- **THEN** no cambia ningún dato

### Requirement: No restaurar durante una actividad
El sistema SHALL impedir restaurar mientras exista una actividad o un diagnóstico en curso con un ejercicio presentado, e indicar que se termine antes.

#### Scenario: Actividad a medias
- **GIVEN** una actividad en curso con un ejercicio presentado
- **WHEN** el adulto intenta restaurar
- **THEN** se explica el bloqueo y no se aplica nada

### Requirement: Recordatorio de la última copia
El panel SHALL mostrar la fecha de la última copia guardada y, si hay práctica y la copia falta o tiene más de 14 días, una sugerencia amable que no bloquea nada.

#### Scenario: Sin copia previa
- **GIVEN** práctica registrada y ninguna copia
- **THEN** se ve «Todavía no hay ninguna copia» y la sugerencia de guardar una
