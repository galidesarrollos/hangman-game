# Publicidad web y revisión de AdSense

## Estado actual

La publicidad web está desactivada en `src/app/config/web-ads.config.ts` mediante `enabled: false`. La portada y las guías públicas no cargan el script de AdSense; tampoco se solicitan anuncios en los selectores, las partidas, los ajustes, los errores ni las páginas legales.

Se mantienen el ID de editor, la etiqueta `google-adsense-account` y `src/ads.txt` para verificar el sitio. El identificador existente del bloque `home` se conserva como configuración inactiva y no representa una ubicación aprobada para volver a mostrar anuncios.

Android e iOS siguen utilizando AdMob y su consentimiento nativo. Este cambio no modifica sus bloques ni sus identificadores. No se integra publicidad recompensada web ni Juegos H5 en este trabajo.

## Cambios realizados para mejorar la web

- Portada específica para navegador, generada como HTML completo y con acceso al juego compartido.
- Guía de reglas con un ejemplo, estrategia con ejercicios y página sobre el proyecto/contacto.
- Enlaces reales a Google Play y App Store; aviso de que las estadísticas no se sincronizan.
- Índices de directorio para visitas directas a rutas válidas del juego en GitHub Pages.
- Páginas públicas con títulos, descripciones, URL canónica y enlaces internos; sitemap y robots.txt.
- Página 404 útil, sin anuncios y sin redirección indiscriminada al inicio.

Estas mejoras no garantizan la aprobación de AdSense. Corregir el acceso técnico y ofrecer contenido original son trabajos distintos; la revisión final corresponde a Google.

## Configuración pendiente en la cuenta

Antes de volver a habilitar anuncios, revisar en AdSense **Anuncios → Por sitio web → Editar** que los anuncios automáticos estén desactivados para `elahorcadojuego.com`. Esto requiere acceso a la cuenta y no se ha cambiado durante esta tarea. Mantener el código desactivado evita solicitudes desde esta versión, pero no cambia la configuración guardada en Google ni una versión antigua que siga publicada.

Si se decide utilizar publicidad más adelante:

1. Revisar el estado de la cuenta y del sitio. El ID de editor del proyecto es `pub-6536506161156686`; comprobar que coincide con la cuenta.
2. Elegir ubicaciones en páginas con contenido sustancial, sin confundirlas con botones del juego o navegación. No reactivar el antiguo bloque solo por tener un identificador disponible.
3. Configurar y publicar una CMP certificada para el consentimiento aplicable. La integración web conserva el método para volver a abrir las opciones de Google; no sustituye al consentimiento nativo de AdMob.
4. Añadir los componentes publicitarios solo en las ubicaciones revisadas y habilitar la configuración cuando corresponda. Actualizar los textos de privacidad si cambia el tratamiento real de datos.
5. Publicar mediante el proceso del repositorio y comprobar el contenido de la versión desplegada antes de solicitar otra revisión.

Tener acceso a Juegos H5 no sustituye a la aprobación de AdSense ni resuelve automáticamente un rechazo por contenido de poco valor.

## Compilación y comprobación

Para revisar sin modificar la salida publicada:

```sh
npm run build:web:preview
npm run preview:web
```

La vista previa se abre en `http://127.0.0.1:4173` y los archivos se generan en `.tmp/web-preview/`. Revisar portada, guías, enlaces, acceso directo a `/tematicas/` y `/contrarreloj/` y una dirección inexistente que debe responder 404. La ausencia de `robots.txt` o de un sitemap no era por sí misma la causa confirmada del rechazo; se añaden para organizar el rastreo.

Cuando se autorice publicar, `npm run build:pages` regenera `docs/` para el despliegue actual de GitHub Pages. Compilar no actualiza el sitio público hasta completar el proceso de publicación.

Comprobar que `https://elahorcadojuego.com/ads.txt` contiene:

```text
google.com, pub-6536506161156686, DIRECT, f08c47fec0942fa0
```

`app-ads.txt` es independiente y corresponde a las aplicaciones móviles.

## Referencias oficiales

- [Pantallas sin contenido del editor](https://support.google.com/publisherpolicies/answer/11112688?hl=es)
- [Preparar un sitio para AdSense](https://support.google.com/adsense/answer/7299563?hl=es)
- [Conectar un sitio a AdSense](https://support.google.com/adsense/answer/7584263?hl=es)
- [Requisitos de CMP](https://support.google.com/adsense/answer/13554116?hl=es)
- [Anuncios en Juegos H5](https://support.google.com/adsense/answer/1705831?hl=es)
