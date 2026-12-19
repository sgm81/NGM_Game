# Nubo

Aplicación web (PWA) de aprendizaje adaptativo en la que un niño practica de forma autónoma en actividades de 10 minutos y la familia sigue su progreso. Los requisitos están en [Requisitos-Smartick.md](Requisitos-Smartick.md) y la arquitectura en [Stack-Nubo.md](Stack-Nubo.md). Las specs y los cambios planificados se gestionan con [OpenSpec](https://github.com/Fission-AI/OpenSpec) en `openspec/`.

## Puesta en marcha

Requisitos: Node **22.20 o superior** (ver `.nvmrc`) y pnpm, cuya versión fija el repositorio mediante Corepack.

```sh
corepack enable        # una vez por máquina; activa la versión de pnpm fijada
pnpm install
```

Si tu máquina no permite `corepack enable`, ejecuta cualquiera de los comandos siguientes como `corepack pnpm <comando>`.

## Comandos habituales

| Comando | Qué hace |
|---|---|
| `pnpm --filter @nubo/web dev` | Arranca la aplicación en http://localhost:5173 |
| `pnpm typecheck` | Comprueba los tipos de todos los paquetes |
| `pnpm test` | Pruebas unitarias y de componentes (Vitest) |
| `pnpm build` | Comprueba tipos y compila la aplicación web |
| `pnpm --filter @nubo/web exec playwright install chromium` | Descarga el navegador para las pruebas de extremo a extremo (una vez) |
| `pnpm check:bundle` | Suma el peso comprimido de la carga inicial (tras `pnpm build`) y falla por encima de 500 KB |
| `pnpm e2e` | Pruebas de extremo a extremo (Playwright). Compila y sirve la aplicación por sí mismo |

## Estructura

| Ruta | Contenido |
|---|---|
| `apps/web/` | PWA en React: pantalla de actividad y almacenamiento en IndexedDB |
| `packages/ui/` | Sistema de diseño de Nubo: tokens, componentes, mascota y fondos (ver «Identidad visual») |
| `assets/REGISTRO.md` | Registro de origen, autor y licencia de cada recurso gráfico o tipográfico |
| `scripts/` | Utilidades de CI, como `check-bundle-size.mjs` |
| `packages/exercise-generators/` | Generadores de ejercicios (contar, comparar, sumar): puros, deterministas por semilla y validados. Sin React, DOM ni almacenamiento |
| `packages/exercise-renderers/` | Escenas SVG de cada plantilla y los objetos y fondos de los tres temas. Dibuja un ejercicio solo a partir de sus parámetros |
| `packages/exercise-engine/` | Máquina de estados de la sesión y reloj de tiempo activo. Sin dependencias de React ni de almacenamiento |
| `packages/shared-types/` | Tipos compartidos por el motor y la aplicación |
| `openspec/` | Specs (`specs/`) y cambios planificados (`changes/`) |

## Identidad visual

Nubo vive en un universo propio de magia y fantasía. Todo el arte es original: no se usa ningún personaje, nombre, logotipo, tipografía ni silueta de una marca ajena.

`packages/ui/src/` contiene:

| Ruta | Contenido |
|---|---|
| `tokens.css` | Tokens de diseño para Tailwind v4 (`@theme`): colores, radios, sombras, tipografía y duraciones. Es la única fuente de valores de la interfaz |
| `tokens.ts` | Los mismos valores para código y pruebas (contraste). `tokens.test.ts` falla si no coinciden con `tokens.css` |
| `components/` | `MagicButton`, `Panel`, `Notice`, `OptionCard`, `Mascot`, `SkyBackground`, `StarPath`, `Sparkles` y `UiProvider` |
| `assets/` | Arte SVG original (mascota, cielo, iconos). Está tras componentes estables, así que un ilustrador puede sustituirlo sin tocar la aplicación |
| `base.css` | Tipografía base, anillo de foco, animaciones y maquetación de pantalla |

Reglas automáticas (`pnpm test` y `pnpm e2e`): contraste WCAG de los pares declarados en `tokens.ts`, ningún color escrito a mano fuera de los tokens, registro de recursos, ninguna petición fuera del origen de la app y presupuesto de 500 KB.

**Cómo añadir un recurso (registro obligatorio).** Guarda el archivo en `packages/ui/src/assets/` (o en `apps/web/public/`) y añade en `assets/REGISTRO.md` una fila con su ruta entre comillas invertidas, autor, origen, licencia y fecha. Si falta la fila, `pnpm test` falla indicando el archivo. Las fuentes que vengan de un paquete npm también se registran, con su licencia.

**Cómo revisar las capturas.** `pnpm e2e` guarda en `apps/web/test-results/visual/` una captura de cada pantalla (inicio, ejercicio, acierto, error, pausa y fin) en tableta vertical (820×1180) y escritorio (1280×800). En cada pull request, la CI las publica como artefacto `visual-review` (pestaña *Summary* de la ejecución, apartado *Artifacts*). Revísalas a ojo antes de fusionar: no se comparan píxel a píxel, y hay que comprobar que nada recuerda a una marca ajena.

## Notas

- El progreso se guarda en el navegador (IndexedDB). Borrar los datos del sitio lo elimina. Si IndexedDB no está disponible, la aplicación sigue funcionando pero avisa de que una recarga perderá el progreso.
- La habilidad de cada ejercicio rota por ahora (contar, comparar, sumar) y siempre en el nivel 1 de partida; elegir el nivel según el rendimiento llegará con la adaptación de dificultad.

## Ejercicios generados

Cada ejercicio sale de `createGeneratedExerciseSource()` (`packages/exercise-generators`). Se genera con una semilla (`<sesión>:<posición>:<intento>`), así que la misma semilla da siempre el mismo ejercicio. El ejercicio guarda sus parámetros (cantidades y posición de cada objeto), el tema, las opciones y la solución, y la escena se dibuja solo a partir de eso: una recarga recupera exactamente la misma escena. Cada variante pasa validadores (opciones distintas y en rango, una única correcta, sin empates en comparar, objetos sin solaparse y dentro de márgenes); una variante inválida se regenera con `intento + 1` y nunca llega al niño.

| Plantilla | Nivel 1 | Nivel 2 | Cómo responde el niño |
|---|---|---|---|
| Contar | 1–5 objetos | 1–10 objetos | Toca la cifra (4 opciones) |
| Comparar | 1–5, diferencia de al menos 2 | 1–10, diferencia de al menos 1 | Toca el grupo con más objetos |
| Sumar | dos grupos, total hasta 5 | dos grupos, total hasta 10 | Toca la cifra del total (4 opciones) |

Los temas son «bosque encantado», «islas flotantes» y «mar mágico», cada uno con tres objetos propios (ver `packages/exercise-generators/src/themes.ts` y `packages/exercise-renderers/src/assets/`). El tema se elige con la semilla y no cambia la parte matemática.

**Cómo añadir una plantilla nueva.**
1. En `packages/shared-types`, añade la habilidad a `Skill` y su variante a `ExerciseParams`.
2. En `packages/exercise-generators/src/templates/`, crea la plantilla (`build` devuelve el ejercicio o `null` si no cabe), regístrala en `TEMPLATES` (`generate.ts`) y en `SKILL_ROTATION` (`source.ts`), y amplía `validate.ts` y `combinationKey` con sus reglas. Sube su `version` cuando la cambies.
3. En `packages/exercise-renderers/src/`, crea la escena (usa `SceneSvg`, `ObjectsLayer` y `NumberOptions` de `scene.tsx`), añádela al `switch` de `ExerciseScene.tsx` y, si hace falta, ajusta `scene.css`. Cada objeto debe llevar `data-object`.
4. Añade pruebas de propiedades (100 variantes por nivel) y de componente, y la plantilla a `FULLEST` de `e2e/visual-review.spec.ts` y a las pruebas de `e2e/scenes.spec.ts`.
5. Los objetos o fondos nuevos van en `packages/exercise-renderers/src/assets/` con su fila en `assets/REGISTRO.md`.

**Revisión visual.** `pnpm e2e` guarda además en `apps/web/test-results/visual/` una captura de cada plantilla y tema (`<tamaño>-escena-<plantilla>-<tema>.png`, con la variante de diez objetos, la más llena) y una con respuesta equivocada por plantilla (`…-error.png`), en tableta vertical y escritorio. La CI las publica en el artefacto `visual-review`.
