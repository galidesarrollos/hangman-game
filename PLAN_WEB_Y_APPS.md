# Plan de adaptación de la web y las apps

Fecha: 8 de diciembre de 2026.

## Objetivo y alcance

Mantener un único repositorio y el juego compartido en Angular/Ionic. Adaptar la entrada web para ofrecer contenido público útil y accesible, conservando el inicio compacto de Android/iOS. Añadir enlaces entre la web y las aplicaciones. No implementar PWA, service workers ni funcionamiento sin conexión.

La mejora de contenido y accesibilidad no garantiza la aprobación de AdSense. No se publicará la web, no se enviarán versiones a las tiendas y no se solicitará otra revisión de Google durante este trabajo.

## 1. Confirmar enlaces y comportamiento actual

- [x] Verificar la web canónica: `https://elahorcadojuego.com/`.
- [x] Verificar Google Play para el paquete `io.ahorcado.juego`.
- [x] Verificar App Store mediante el bundle `io.ahorcado.juego`, sin utilizar un enlace de búsqueda ni inventar un identificador.
- [x] Revisar las reglas implementadas antes de redactar instrucciones: errores, letras repetidas, tildes, Ñ, puntuación, dificultades y contrarreloj.

## 2. Separar las entradas sin duplicar el juego

- [x] Mantener compartidos los servicios de palabras, partidas, audio y estadísticas y las pantallas de selección y partida.
- [x] Conservar el componente de inicio móvil con su navegación y ciclo de vida de AdMob.
- [x] Crear una portada web específica, con estilos propios y enlaces HTML a las páginas y al juego.
- [x] Elegir la portada según la plataforma real de Capacitor; una visita desde el navegador de un móvil seguirá mostrando la web.

## 3. Preparar contenido útil para la web

- [x] Crear una portada con explicación del juego, modalidades, reglas básicas, categorías y acceso directo para jugar.
- [x] Ampliar la guía de reglas con un ejemplo revisado y aclaraciones sobre tildes, Ñ, puntuación y diferencias entre web y apps.
- [x] Añadir una guía de estrategia con ejemplos razonados que ayuden a tomar decisiones durante una partida.
- [x] Añadir información sobre el proyecto y un contacto real, sin inventar autores, estadísticas ni características.
- [x] Enlazar las páginas entre sí y mantener disponibles privacidad y condiciones.
- [x] Servir el mismo contenido público a visitantes y rastreadores, sin contenido exclusivo para bots ni páginas de relleno.

## 4. Enlazar web, Android e iOS

- [x] Centralizar los enlaces verificados para evitar divergencias entre la aplicación y las páginas estáticas.
- [x] Añadir en el inicio de Android/iOS un aviso discreto «También puedes jugar desde la web» y un enlace «Jugar en la web» acorde con el estilo actual.
- [x] Abrir la web desde la app en el navegador externo, sin sustituir el contenido del WebView del juego.
- [x] Incluir en la portada web un bloque de descarga con un enlace para Google Play y otro para App Store, ambos visibles también en escritorio.
- [x] Aclarar que el progreso se guarda localmente y no se sincroniza entre navegador y apps.
- [x] Comprobar foco de teclado, nombres accesibles, contraste y distribución de los botones en pantallas estrechas.

## 5. Generar páginas estáticas y corregir rutas

- [x] Generar HTML completo de las páginas públicas durante la compilación web, reutilizando su contenido con la portada Angular.
- [x] Mantener el despliegue estático de GitHub Pages; no introducir un servidor de producción.
- [x] Generar índices para las rutas válidas del juego para que las visitas directas respondan HTTP 200 en GitHub Pages.
- [x] Conservar HTTP 404 para direcciones inexistentes y ofrecer una página de error útil, sin anuncios ni redirección indiscriminada al inicio.
- [x] Añadir títulos, descripciones, URL canónica y enlaces coherentes en las páginas públicas.
- [x] Generar sitemap y robots.txt con las páginas públicas apropiadas, sin incluir todas las combinaciones de partidas como contenido editorial.
- [x] Dejar las páginas editoriales fuera de la compilación móvil; la compilación nativa seguirá usando `www/`.
- [x] Validar la salida web en una carpeta temporal sin modificar manualmente ni versionar paquetes generados.

## 6. Revisar la publicidad web

- [x] Retirar el bloque de display de la pantalla móvil/antigua portada de navegación.
- [x] Mantener desactivadas las solicitudes de anuncios web durante la adaptación y hasta decidir ubicaciones adecuadas; conservar la verificación de cuenta y `ads.txt`.
- [x] Evitar anuncios en selectores, ajustes, partidas, errores y páginas legales en esta propuesta.
- [x] Conservar la integración y el consentimiento nativo de AdMob.
- [x] Actualizar la documentación de AdSense con el estado real y el ajuste manual pendiente de anuncios automáticos en la cuenta, sin tocarla sin autorización.

## 7. Validar y documentar

- [x] Ejecutar pruebas específicas de elección de portada, enlaces por plataforma, aislamiento de publicidad y generación de rutas/contenido público.
- [x] Ejecutar `npm test -- --watch=false`, `npm run lint` y `npm run build`; documentar cualquier limitación o fallo preexistente.
- [x] Compilar la web en una carpeta temporal y comprobar enlaces internos, índices, canonicals, sitemap y página 404.
- [x] Revisar visualmente portada y páginas públicas en escritorio y móvil; guardar capturas de la interfaz.
- [x] Comprobar acceso al juego y que Android/iOS no muestran las secciones editoriales de la web.
- [x] Actualizar README y el estado de este plan con cambios, resultados y pasos de publicación.

## Criterios de aceptación

1. Web y apps utilizan el mismo juego y servicios; no se mantiene una segunda copia de las reglas.
2. La web entrega contenido útil en HTML inicial y permite jugar sin instalar nada.
3. Las apps conservan su inicio y muestran un acceso externo a la web.
4. La web ofrece los dos enlaces reales de las tiendas.
5. Las rutas válidas generadas funcionan por acceso directo; una ruta desconocida mantiene su estado 404.
6. No se incorpora PWA y no se publican cambios automáticamente.

## Estado

Documento creado antes de modificar la aplicación. Implementación completada localmente; publicación y validación en dispositivos reales pendientes.

## Resultado de la implementación

- Portada web específica y estática al acceder directamente; la misma plantilla se utiliza al volver al inicio desde Angular. Los enlaces de descarga y los metadatos están centralizados.
- Inicio nativo conservado con aviso «También puedes jugar desde la web» y enlace externo. Se utiliza el manejo de enlaces HTTPS de Capacitor; no se añade un plugin ni se modifican permisos o configuraciones nativas.
- Reglas, estrategia y página de proyecto/contacto generadas desde `src/web/`. Las reglas y los servicios del juego no se duplican.
- Generación de 35 rutas del juego con índices de directorio, páginas legales accesibles, sitemap, robots.txt y 404 independiente sin anuncios.
- AdSense web desactivado; AdMob nativo conservado. Las pistas con anuncio se muestran únicamente en las apps, donde están disponibles.
- Sin PWA, service worker ni sincronización de progreso entre plataformas.

## Validación realizada

- `npm test -- --watch=false`: 112 pruebas de Angular correctas, incluidas selección de portada por plataforma y suspensión de anuncios web.
- `npm run test:web-pages`: 2 pruebas correctas de generación, rutas, enlaces internos y límites del directorio de salida.
- `npm run lint`: correcto.
- `npm run build`: correcto; las guías editoriales no se copian a `www/`.
- `npm run build:web:preview`: correcto, con salida en `.tmp/web-preview/`.
- Se mantienen avisos de tamaño CSS por encima del umbral de advertencia de 2 kB; ningún componente supera el límite de error de 4 kB. La portada web ocupa aproximadamente 3,61 kB de CSS compilado. También aparece el aviso de antigüedad de `baseline-browser-mapping`.
- Navegador: portada y guías con anchos de 320 y 390 píxeles, sin desbordamientos; escritorio revisado a 1440 píxeles. Portada accesible con JavaScript desactivado.
- Vista previa HTTP: `/tematicas/`, `/level/animales/`, `/game/animales/facil/` y `/contrarreloj/` responden 200; una ruta inventada responde 404.
- Partida real en navegador: selección de animales/fácil, uso de una letra y regreso a la portada compartida, sin errores JavaScript.
- Android e iOS simulados en navegador: inicio nativo, enlace web externo con `target="_blank"`, sin secciones editoriales ni solicitudes AdSense. Esto no sustituye una prueba en dispositivos reales.
- Tiendas verificadas: Google Play corresponde a `io.ahorcado.juego`; la consulta de Apple por ese bundle devuelve el ID `6832989586` y el sitio del proyecto.

Capturas locales, fuera de Git:

- `.tmp/web-review/home-desktop.png`
- `.tmp/web-review/home-mobile.png`
- `.tmp/web-review/home-angular.png`
- `.tmp/web-review/native-android.png`
- `.tmp/web-review/native-ios.png`
- `.tmp/web-review/strategies.png`

## Pendiente antes de publicar

- [ ] Revisar el texto y la interfaz desde la vista previa local (`npm run preview:web`).
- [ ] Comprobar la apertura del navegador externo en dispositivos Android e iOS reales después de compilar y sincronizar con Capacitor.
- [ ] Regenerar `docs/` con `npm run build:pages` cuando se decida publicar; revisar y completar el proceso de despliegue. Esta tarea no modifica la versión pública.
- [ ] Revisar los anuncios automáticos y el estado del sitio en la cuenta de AdSense antes de habilitar publicidad y solicitar otra revisión. No se ha accedido ni cambiado la cuenta.
