# series-milestones Specification

## Purpose

Reconocimientos, recursos para la familia y progreso visible de los objetivos de series. (RF16, RF10)

## ADDED Requirements

### Requirement: Un diploma por objetivo de series consolidado
El sistema SHALL conceder en Matemáticas un diploma por cada objetivo de series consolidado (series 1 y series 2), derivado como los demás, una sola vez y con la fecha de la decisión, con un dibujo propio de series. (RF16)

#### Scenario: Consolidar series 1
- **GIVEN** una ronda de cinco respuestas de series 1 con cuatro aciertos al primer intento
- **THEN** existe el diploma «Objetivo consolidado: series (nivel 1)» con la fecha de esa decisión

### Requirement: Una guía en castellano por objetivo de series
Recursos SHALL incluir para series 1 y series 2 una guía original en castellano (qué practica, cómo ayudar en casa y qué observar), sin enlaces ni contenido de terceros. (RF16)

#### Scenario: Guías de series
- **WHEN** se abre Recursos de Matemáticas
- **THEN** hay una guía para series 1 y otra para series 2 con texto no vacío

### Requirement: El progreso muestra la habilidad de series
El panel SHALL mostrar el grupo «Series» con sus dos objetivos y su estado, y el total de objetivos SHALL ser 10. (RF10)

#### Scenario: Sin respuestas de series
- **GIVEN** un alumno sin respuestas de series
- **THEN** el panel muestra «Series» con series 1 y series 2 «Sin evaluar» y un total de 0 de 10
