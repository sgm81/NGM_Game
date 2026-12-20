# family-resources Specification

## Purpose

Define las secciones «Diplomas» y «Recursos» del panel de la familia, agrupadas por materia. (RF16)

## ADDED Requirements

### Requirement: El panel agrupa diplomas por materia
El panel SHALL tener una sección «Diplomas» con selector de materia que muestra cuántos hitos se han ganado sobre el total, la fecha de cada uno, su regla en palabras y el avance de los pendientes. Es de solo lectura. (RF16)

#### Scenario: Cambiar de materia
- **GIVEN** dos materias registradas
- **WHEN** el adulto elige la otra
- **THEN** ve los hitos de esa materia y no los de la anterior

#### Scenario: Hitos ganados y pendientes
- **GIVEN** tres diplomas ganados de once
- **THEN** ve «3 de 11», cada fecha, y los pendientes con su regla y avance

### Requirement: Recursos escritos para ayudar en casa
La sección «Recursos» SHALL mostrar por materia una guía por objetivo (qué practica, cómo ayudar en casa, qué observar) y guías generales, en castellano, solo texto, sin enlaces externos ni contenido de terceros. (RF16)

#### Scenario: Guía de un objetivo
- **WHEN** el adulto abre Recursos de Matemáticas
- **THEN** ve para «contar (nivel 1)» qué practica y cómo ayudar

#### Scenario: Sin enlaces externos
- **WHEN** se muestran los recursos
- **THEN** no hay enlaces ni elementos incrustados
