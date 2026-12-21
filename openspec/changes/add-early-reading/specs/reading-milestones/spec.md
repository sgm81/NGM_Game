# reading-milestones Specification

## Purpose

La materia «Lectura» en diplomas, recursos y progreso del panel de la familia, junto a Matemáticas. (RF16, RF10)

## ADDED Requirements

### Requirement: Lectura es una materia con su propio selector
El panel SHALL ofrecer «Lectura» junto a «Matemáticas» en el selector de materia de Diplomas y de Recursos, y al elegirla SHALL mostrar sus diplomas y sus guías, y no los de Matemáticas. (RF16)

#### Scenario: Cambiar de materia
- **WHEN** la persona adulta elige «Lectura» en Diplomas o en Recursos
- **THEN** se muestran solo los hitos o las guías de lectura y la dirección guarda la materia

### Requirement: Un diploma por objetivo de lectura consolidado
El sistema SHALL conceder en Lectura un diploma por cada objetivo consolidado (letras 1 y 2, sonidos 1 y 2), derivado como los demás, una sola vez y con la fecha de la decisión, con un dibujo propio. Las actividades y las rachas SHALL seguir siendo de Matemáticas. (RF16)

#### Scenario: Consolidar letras 1
- **GIVEN** una ronda de cinco respuestas de letras 1 con cuatro aciertos al primer intento
- **THEN** existe el diploma «Objetivo consolidado: letras (nivel 1)» de Lectura con la fecha de esa decisión y Matemáticas no cambia

### Requirement: Una guía en castellano por objetivo de lectura
Recursos SHALL incluir para cada objetivo de lectura una guía original en castellano (qué practica, cómo ayudar en casa y qué observar), sin enlaces ni contenido de terceros. (RF16)

#### Scenario: Guías de lectura
- **WHEN** se abre Recursos de Lectura
- **THEN** hay una guía para cada uno de los cuatro objetivos con texto no vacío

### Requirement: El progreso muestra las habilidades de lectura
El panel SHALL mostrar los grupos «Letras» y «Sonidos» con sus dos objetivos y su estado, y el total de objetivos SHALL ser 14. (RF10)

#### Scenario: Sin respuestas de lectura
- **GIVEN** un alumno sin respuestas de lectura
- **THEN** el panel muestra «Letras» y «Sonidos» con sus objetivos «Sin evaluar»
