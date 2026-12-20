## 1. Tokens y fondo de circo

- [x] 1.1 Añadir los tokens `circus-berry` y `circus-cream` (`tokens.ts` y `tokens.css`) con sus pares de contraste; verificar con las pruebas de tokens, contraste y colores a mano
- [x] 1.2 Crear `CircusArt` (carpa, banderines, luces) en sustitución de `SkyArt` y la pista con sus decoraciones en la franja; registrar; verificar con una prueba de componente que `SkyBackground` muestra carpa y pista y ninguna isla, y que `BALLERINA_SPOT` queda dentro de la franja
- [x] 1.3 Colocar la bailarina sobre la pista; verificar «La bailarina no tapa nada» con las pruebas de solapamiento existentes

## 2. Nubo, nube bailarina

- [x] 2.1 Añadir tutú, lazo, zapatillas y brazos por estado a `MascotArt`; verificar con pruebas de componente los cinco estados, que sigue siendo decorativa y con movimiento reducido
- [x] 2.2 Regenerar los iconos de la PWA si existe el script `icons` en la rama (tras fusionar main); si no, anotarlo en la PR

## 3. Dibujos corregidos

- [x] 3.1 Redibujar la zapatilla de ballet (D4); verificar con captura y con la prueba de objetos existente
- [x] 3.2 Redibujar los brazos de la bailarina contable (D4); verificar con captura y con la prueba de objetos existente

## 4. Recorridos, capturas y documentación

- [x] 4.1 Ajustar o ampliar los e2e: sin solapamientos en los seis estados y los dos tamaños, mensaje de error más largo sin scroll; verificar que los e2e existentes pasan
- [x] 4.2 Ampliar las capturas de revisión visual (Nubo en cada estado, zapatilla y bailarina contable); mirarlas en 1280×800 y 820×1180 y repetir hasta que se lea como carpa de circo, Nubo como nube bailarina, el texto sea legible, nada se solape y nada se parezca a un personaje conocido
- [x] 4.3 Actualizar `assets/REGISTRO.md` y `Readme.md`; verificar `pnpm typecheck`, `pnpm test`, `pnpm build`, la comprobación de tamaño del bundle y `pnpm e2e`

## Workflow follow-up

- Revisión humana de las capturas antes del merge (idealmente con la niña) y prueba en la tablet real.
