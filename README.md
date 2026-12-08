# hangman-game

Configuración de publicidad web: [guía de AdSense](ADSENSE.md).

Aplicación Ionic/Angular con versiones web y móvil.

Plan y validación de la adaptación: [web y apps](PLAN_WEB_Y_APPS.md). No se implementa PWA.

- `src/`: código fuente compartido.
- `src/app/components/web-home/`: portada web. Su HTML se utiliza tanto en Angular al volver desde el juego como al generar la portada estática; no se mantiene una segunda copia.
- `src/web/`: guías públicas y sus metadatos. Solo se incluyen en la salida web.
- `src/app/config/platform-links.json`: enlaces de la web y de las dos tiendas, compartidos por las páginas y el aviso móvil.
- `src/app/components/start/`: inicio de Android/iOS y su ciclo de vida de AdMob. Enlaza la web en el navegador externo.
- `scripts/web-pages.cjs`: genera páginas estáticas, índices de las rutas del juego, sitemap, robots.txt y una página 404.
- `www/`: compilación local generada con `npm run build`, utilizada por Capacitor para Android/iOS. No se guarda en Git.
- `docs/`: compilación publicada por GitHub Pages desde la rama `main`. Se guarda en Git y puede corresponder a una versión diferente de `www/`.

## Publicar la web

Antes de publicar se puede revisar todo localmente:

```sh
npm run build:web:preview
npm run preview:web
```

Abrir `http://127.0.0.1:4173`. La salida queda en `.tmp/web-preview/`, fuera de Git. Este servidor reproduce índices de directorio y respuestas 404 sin redirigir las rutas desconocidas a la portada. `npm start` sirve la aplicación Angular, pero no genera las páginas editoriales estáticas.

Ejecutar `npm run build:pages` para compilar la versión de producción en `docs/` con `<base href="/">`, adecuado para `https://elahorcadojuego.com/`.
El comando también genera la portada con HTML completo (sin cargar Angular), las guías, condiciones, alias de privacidad, índices para las rutas válidas del juego, `sitemap.xml`, `robots.txt`, `404.html`, `.nojekyll` y `CNAME`. Las páginas públicas funcionan sin JavaScript; el juego sí lo necesita. No hace falta un servidor de producción.

Los selectores y las partidas llevan `noindex,follow` y no se incluyen en el sitemap. Las páginas públicas tienen URL canónica. El 404 conserva el estado HTTP de error de GitHub Pages.

Después, guardar los cambios de `docs/` en un commit y subirlos a `main`. GitHub Pages debe mantener como origen `main` → `/docs`.

`/docs` es la carpeta de publicación del repositorio; no forma parte de la URL pública. No usar `/hangman-game/` como base mientras se publique en el dominio propio.

La compilación habitual para móvil continúa siendo `npm run build`, con salida en `www/`.

La portada se elige con `Capacitor.isNativePlatform()`, no por el ancho de pantalla: Safari o Chrome en un móvil muestran la web; los paquetes Capacitor muestran el inicio de la app. El banco de palabras, las reglas, las estadísticas y las pantallas de juego siguen siendo compartidos. Las estadísticas se guardan por separado en cada navegador o app.

No se han modificado los proyectos nativos, permisos, identificadores ni configuraciones de Android/iOS para estos cambios. Para probarlos en dispositivos hay que compilar, sincronizar mediante el flujo habitual de Capacitor y comprobar la apertura externa del enlace web en cada plataforma.

## Validación

```sh
npm test -- --watch=false
npm run test:web-pages
npm run lint
npm run build
npm run build:web:preview
```

La publicidad web se mantiene desactivada mediante `WEB_ADS_CONFIG.enabled = false`. Se conserva la verificación de cuenta y `ads.txt`; no se altera AdMob móvil. Véase [ADSENSE.md](ADSENSE.md) antes de habilitar publicidad o solicitar otra revisión.
