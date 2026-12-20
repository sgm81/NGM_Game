# Spec Delta

## Purpose

Define cómo se publica Nubo para usarlo en la tablet: una copia compilada en GitHub Pages, servida por HTTPS bajo una subruta, que solo se actualiza cuando la CI de `main` está en verde.

## ADDED Requirements

### Requirement: Publicación tras una CI en verde
El sistema SHALL publicar la app compilada en GitHub Pages cuando la CI termina con éxito para un push a `main`, y SHALL NOT publicar si la CI falla o si el evento es un pull request.

#### Scenario: Merge con la CI en verde
- **WHEN** se fusiona un PR en `main` y la CI de ese push termina con éxito
- **THEN** se publica esa misma versión en `https://sgm81.github.io/NGM_Game/`

#### Scenario: CI en rojo
- **WHEN** la CI de un push a `main` falla
- **THEN** no se publica nada y sigue disponible la versión anterior

### Requirement: La app funciona bajo la subruta
La app publicada SHALL cargar todos sus recursos, su manifiesto y su service worker bajo la subruta de Pages, y SHALL seguir siendo instalable y utilizable sin conexión desde esa dirección. La compilación local y la de la CI SHALL seguir usando la raíz.

#### Scenario: Recursos bajo la subruta
- **WHEN** se compila con la subruta `/NGM_Game/`
- **THEN** todas las rutas absolutas de `index.html` empiezan por `/NGM_Game/`, y existen `sw.js`, `manifest.webmanifest` y los iconos

#### Scenario: Instalar en la tablet
- **GIVEN** la app publicada
- **WHEN** se abre `https://sgm81.github.io/NGM_Game/` en la tablet, se añade a la pantalla de inicio y se activa el modo avión
- **THEN** la app abre a pantalla completa y se puede completar una actividad

### Requirement: Solo se publica la app
La publicación SHALL contener únicamente la app compilada; los datos del niño SHALL permanecer en el dispositivo y SHALL NOT enviarse a ningún servidor.

#### Scenario: Contenido publicado
- **WHEN** se publica una versión
- **THEN** el artefacto publicado es solo el contenido de `apps/web/dist`
