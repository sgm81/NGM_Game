# Proposal

## Why

Hoy practicar no deja ningún rastro que la niña pueda tocar: no hay nada que ganar ni nada que elegir. RF15 pide registrar puntos ganados y gastados y permitir personalizar con el saldo. Una recompensa pequeña y siempre positiva (estrellas por el esfuerzo, no por no fallar) da a la niña un motivo para volver y una forma de hacer suyo el circo, y a la familia un libro de cuentas claro y de solo lectura.

## What Changes

- **Estrellas (puntos)**. Se ganan y nunca se pierden por fallar: **+1 por cada ejercicio respondido** (esfuerzo), **+1 más si se acierta a la primera** y **+5 al completar una actividad de 10 minutos**. Las respuestas del diagnóstico inicial no dan estrellas. Las estrellas se **derivan** de los intentos y las sesiones guardados con una función pura y determinista; cada movimiento tiene un identificador estable y se cuenta una sola vez (recargar, reintentar o repetir un guardado no suma dos veces). Los intentos anteriores a este cambio se cuentan igual, así que la niña no pierde lo que ya practicó.
- **Libro de estrellas (ledger)**. Un movimiento es una línea con día, concepto, variación (+/−) y saldo resultante. Las ganancias se agrupan por actividad (una línea por «ejercicios de la actividad» y otra por «actividad completada»); cada compra es una línea de gasto. Función pura `buildLedger` y `balanceOf`.
- **Camerino**. Pantalla infantil a la que se llega desde la bienvenida y desde la pantalla de actividad completada (nunca durante un ejercicio, ni en pausa ni en el diagnóstico). Muestra el saldo, a la bailarina y a Nubo con lo que llevan puesto y un catálogo de objetos originales, con precio: colores de tutú, accesorios de pelo (pasador de estrella, corona de flores, lacito) y colores de zapatillas para la bailarina; colores de lazo y una tiara o una estrellita para Nubo. Se compra con un toque y se equipa o se quita con otro. Los precios son bajos: una actividad normal alcanza para comprar algo.
- **Compra sin saldo**. No se registra: no cambia el saldo ni lo que se posee. La niña ve un mensaje amable y apto para leer en voz alta («Aún te faltan 4 estrellas. ¡Con otra actividad lo consigues!»), sin sonido de error ni castigo. Comprar algo que ya se tiene tampoco cobra.
- **Lo equipado se ve en las actividades**: la bailarina de la franja inferior y Nubo llevan los objetos equipados en la bienvenida, los ejercicios, la pausa y el final. Se guarda en el dispositivo.
- **Panel de la familia: sección «Estrellas»** (solo lectura): saldo actual y la lista de movimientos, el más reciente primero, con día, concepto, variación y saldo.
- **Arte original** en SVG por código con los tokens de color y la guía de arte; registrado en `assets/REGISTRO.md`. Con movimiento reducido no hay animación nueva.
- **Datos**: IndexedDB pasa a la versión 4 con dos almacenes nuevos (`purchases`, `wardrobe`); lo guardado antes no se toca.
- **Módulo puro `@nubo/points-engine`**: reglas de ganancia, saldo, catálogo, compra y libro, sin React ni IndexedDB.

### Regla de ganancia: pendiente de revisión pedagógica

Los valores (+1, +1, +5) y los precios son una decisión de producto provisional. Un especialista debe revisarlos antes de darlos por buenos (por ejemplo, que «+1 por ejercicio» no incentive responder sin pensar). Por eso viven en constantes con nombre de un solo sitio, y el cambio de la regla se hará con una versión de regla (el libro se recalcula de los intentos, no está congelado).

### Fuera de alcance

- Retos (RF13), mensajes motivadores (RF14), diplomas y recursos por materia (RF16) y el entorno posterior a la práctica y el buzón (RF17).
- Ajustes para desactivar la tienda o el Camerino (RF11) y cualquier control parental sobre el gasto más allá de que el libro es visible en el panel.
- Varios alumnos (RF01–RF03): todo es del alumno local.
- Dinero real, compras reales, enlaces o anuncios: los objetos son solo virtuales y no sale nada de la aplicación (RF18 prohíbe activar una compra desde la vista infantil).
- Ganar estrellas por otra cosa que la práctica (retos, rachas) y regalar o devolver objetos.
- Cambios en el motor de actividad, el envío de respuestas y los renderizadores (cambio paralelo `add-answer-submission`).

Cubre: **RF15**.

## Capabilities

### New Capabilities
- `points-ledger`: reglas de ganancia, libro de movimientos con saldo, idempotencia y sección «Estrellas» del panel de la familia.
- `costume-shop`: Camerino, catálogo, compra con y sin saldo, equipar y que lo equipado se vea en las pantallas.

### Modified Capabilities

Ninguna. Las identidades de la mascota y de la bailarina (`visual-identity`) no cambian de requisito: lo equipado se añade como capacidad nueva y los estados existentes siguen igual.

## Impact

- Nuevo paquete `packages/points-engine` (puro).
- `packages/ui`: `Mascot`, `Ballerina` y `SkyBackground` aceptan un atuendo opcional; piezas de arte nuevas; dos tokens de color; `assets/REGISTRO.md`.
- `apps/web`: `storage` (v4, repositorio del guardarropa), `wardrobe/` (proveedor, Camerino cargado de forma diferida, enlaces), sección «Estrellas» en `family/`, cambios mínimos y enfocados en `ActivityScreen` (solo bienvenida y pantalla final) y en `Shell`.
- IndexedDB: versión 4, solo añade almacenes.
