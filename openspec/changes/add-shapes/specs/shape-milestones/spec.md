# shape-milestones Specification

## Purpose

Reconocimientos, recursos para la familia y progreso visible de los objetivos de formas. (RF16, RF10)

## ADDED Requirements

### Requirement: Un diploma por objetivo de formas consolidado
El sistema SHALL conceder en Matemáticas un diploma por cada objetivo de formas consolidado (formas 1 y formas 2), derivado como los demás, una sola vez y con la fecha de la decisión, con un dibujo propio de formas. (RF16)

#### Scenario: Consolidar formas 1
- **GIVEN** una ronda de cinco respuestas de formas 1 con cuatro aciertos al primer intento
- **THEN** existe el diploma «Objetivo consolidado: formas (nivel 1)» con la fecha de esa decisión

### Requirement: Una guía en castellano por objetivo de formas
Recursos SHALL incluir para formas 1 y formas 2 una guía original en castellano (qué practica, cómo ayudar en casa y qué observar), sin enlaces ni contenido de terceros. (RF16)

#### Scenario: Guías de formas
- **WHEN** se abre Recursos de Matemáticas
- **THEN** hay una guía para formas 1 y otra para formas 2 con texto no vacío

### Requirement: El progreso muestra la habilidad de formas
El panel SHALL mostrar el grupo «Formas» con sus dos objetivos y su estado, y el total de objetivos SHALL ser 8. (RF10)

#### Scenario: Sin respuestas de formas
- **GIVEN** un alumno sin respuestas de formas
- **THEN** el panel muestra «Formas» con formas 1 y formas 2 «Sin evaluar» y un total de 0 de 8
