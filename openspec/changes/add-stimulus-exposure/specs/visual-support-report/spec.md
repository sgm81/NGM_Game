# visual-support-report Specification

## Purpose

Muestra a la familia, de solo lectura, qué parte de la práctica se hizo mirando el estímulo y cuál de memoria, y cuántas veces el niño pidió ayuda para volver a verlo. (RF21, RF22)

## ADDED Requirements

### Requirement: Informe con y sin apoyo visual
La sección «Progreso» del panel de la familia SHALL incluir una tabla «Con y sin apoyo visual» con, para cada grupo, las respuestas, los aciertos al primer intento y sin ayuda y las ayudas «volver a ver». Una respuesta SHALL contar sin apoyo visual si el estímulo estaba tapado al contestar; el resto, con apoyo, incluidas las anteriores a este cambio. (RF21)

#### Scenario: El informe reparte las respuestas
- **GIVEN** 6 respuestas con el estímulo a la vista (4 aciertos sin ayuda) y 4 con el estímulo tapado (1 acierto sin ayuda, 2 con «volver a ver»)
- **WHEN** un adulto abre «Progreso»
- **THEN** la fila con apoyo visual muestra 6 respuestas y 4 aciertos, y la fila sin apoyo muestra 4 respuestas, 1 acierto y 2 ayudas

#### Scenario: Aún no hay respuestas de memoria
- **GIVEN** solo respuestas con el estímulo a la vista
- **WHEN** se abre «Progreso»
- **THEN** la fila sin apoyo visual muestra 0 y un texto indica que todavía no se ha practicado de memoria

#### Scenario: Sin práctica y sin conexión
- **WHEN** no hay práctica o se abre sin conexión
- **THEN** la tabla aparece con ceros, funciona igual y no ofrece ninguna acción que cambie datos

#### Scenario: Cabe en pantalla
- **WHEN** se muestra en 1280×800 y 820×1180 px CSS
- **THEN** no hay desbordamiento horizontal
