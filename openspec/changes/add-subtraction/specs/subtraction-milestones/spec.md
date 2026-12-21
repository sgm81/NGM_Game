# subtraction-milestones Specification

## Purpose

Reconocimientos, recursos para la familia y progreso visible de los objetivos de restar. (RF16, RF10)

## ADDED Requirements

### Requirement: Un diploma por objetivo de restar consolidado
El sistema SHALL conceder en Matemáticas un diploma por cada objetivo de restar consolidado (restar 1 y restar 2), derivado como los demás, una sola vez y con la fecha de la decisión, con un dibujo propio. (RF16)

#### Scenario: Consolidar restar 1
- **GIVEN** una ronda de cinco respuestas de restar 1 con cuatro aciertos al primer intento
- **THEN** existe el diploma «Objetivo consolidado: restar (nivel 1)» con la fecha de esa decisión

### Requirement: Una guía en castellano por objetivo de restar
Recursos SHALL incluir para restar 1 y restar 2 una guía original en castellano (qué practica, cómo ayudar en casa y qué observar), sin enlaces ni contenido de terceros. (RF16)

#### Scenario: Guías de restar
- **WHEN** se abre Recursos de Matemáticas
- **THEN** hay una guía para restar 1 y otra para restar 2 con texto no vacío

### Requirement: El progreso muestra la habilidad de restar
El panel SHALL mostrar el grupo «Restar» con sus dos objetivos y su estado, y el total de objetivos SHALL ser 12. (RF10)

#### Scenario: Sin respuestas de restar
- **GIVEN** un alumno sin respuestas de restar
- **THEN** el panel muestra «Restar» con restar 1 y restar 2 «Sin evaluar» y un total de 0 de 12
