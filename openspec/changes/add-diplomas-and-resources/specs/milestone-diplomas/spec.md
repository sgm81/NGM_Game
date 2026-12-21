# milestone-diplomas Specification

## Purpose

Define las materias, los hitos que dan diploma y cómo se derivan de forma idempotente y con fecha. (RF16)

## ADDED Requirements

### Requirement: Materias agrupan objetivos, hitos y recursos
El sistema SHALL organizar diplomas y recursos por materia mediante un registro extensible. Hoy SHALL existir solo «Matemáticas», con los seis objetivos de contar, comparar y sumar. Añadir una materia SHALL requerir solo una entrada nueva en el registro. (RF16)

#### Scenario: Registro coherente
- **WHEN** se revisa el registro de materias
- **THEN** cada materia tiene id único, nombre, hitos con id único y una guía por cada objetivo

### Requirement: Hitos propuestos, explicables y pendientes de revisión
El sistema SHALL conceder en Matemáticas un diploma por cada objetivo consolidado, al completar 1, 5 y 10 actividades, y al practicar 3 y 7 días seguidos (un día cuenta si tiene una actividad completada, fecha local). Los umbrales SHALL estar en un solo sitio, con versión de regla, marcados como pendientes de revisión pedagógica. (RF16)

#### Scenario: Objetivo consolidado
- **GIVEN** una ronda de cinco respuestas con cuatro aciertos al primer intento en contar (nivel 1)
- **THEN** existe el diploma de ese objetivo con la fecha de esa decisión

#### Scenario: Actividades completadas
- **GIVEN** cinco actividades completadas
- **THEN** existen los diplomas de 1 y 5 actividades y no el de 10

#### Scenario: Racha de días
- **GIVEN** actividades completadas el día 1, 2 y 3 en fecha local
- **THEN** existe el diploma de racha de 3 días con la fecha del día 3

#### Scenario: Racha rota
- **GIVEN** actividades completadas los días 1, 2 y 4
- **THEN** no existe el diploma de racha de 3 días

### Requirement: Los diplomas se derivan y se ganan una sola vez con fecha
El sistema SHALL calcular los diplomas con una función pura de los intentos y sesiones guardados, sin almacenes nuevos. Cada diploma SHALL tener id estable, fecha y sesión de origen y SHALL existir una sola vez aunque se recargue, haya intentos repetidos o cambie el orden de entrada. La práctica anterior SHALL contar. (RF16)

#### Scenario: Mismo resultado siempre
- **WHEN** se calculan los diplomas dos veces con los mismos datos en distinto orden
- **THEN** el resultado es idéntico

#### Scenario: Recargar no repite
- **GIVEN** un diploma ya ganado
- **WHEN** se recarga la aplicación
- **THEN** sigue habiendo un solo diploma con la misma fecha

#### Scenario: Datos existentes
- **GIVEN** una base de datos con práctica guardada antes de este cambio
- **WHEN** se abre con la versión nueva
- **THEN** no se pierde nada y los diplomas correspondientes ya existen
