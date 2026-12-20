# child-diplomas Specification

## Purpose

Define el momento de celebración, la galería infantil y el arte de los diplomas. (RF16)

## ADDED Requirements

### Requirement: Celebración amable al ganar un diploma
Al terminar una actividad que gana un diploma, el sistema SHALL mostrar el diploma en la pantalla final y decir con la voz del dispositivo «¡Tienes un diploma nuevo!» una sola vez, solo si el sonido está activado. Recargar la pantalla final SHALL NOT repetir la voz. (RF16)

#### Scenario: Diploma al terminar
- **WHEN** la actividad termina y ha ganado un diploma
- **THEN** se ve el diploma y suena la frase una vez

#### Scenario: Sonido apagado
- **GIVEN** el sonido desactivado
- **THEN** se ve el diploma y no suena nada

#### Scenario: Recarga
- **WHEN** se recarga la pantalla final
- **THEN** el diploma se ve y la voz no se repite

### Requirement: Galería «Mis diplomas»
El sistema SHALL ofrecer una galería infantil en `#/diplomas`, accesible desde un botón pequeño junto al Camerino en la bienvenida y la pantalla final, nunca durante un ejercicio, una pausa o el diagnóstico. Muestra los ganados a color y los pendientes como siluetas, sin texto necesario para disfrutarla. (RF16)

#### Scenario: Galería
- **GIVEN** dos diplomas ganados
- **THEN** se ven dos a color y el resto como siluetas con etiqueta accesible

#### Scenario: Sin acceso durante un ejercicio
- **WHEN** hay un ejercicio en curso
- **THEN** no hay enlace a la galería, y entrar por dirección pausa la actividad

### Requirement: Diplomas originales y registrados
Los diplomas SHALL ser SVG original con la identidad de circo y ballet, con solo colores de tokens, sin marcas y registrados en `assets/REGISTRO.md`. (RF16)

#### Scenario: Registro
- **WHEN** se ejecuta la prueba del registro
- **THEN** el archivo del arte de los diplomas aparece registrado
