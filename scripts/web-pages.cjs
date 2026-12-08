const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { resolve, dirname, relative, isAbsolute, sep } = require('node:path');
const sass = require('sass');

const root = resolve(__dirname, '..');
const links = require('../src/app/config/platform-links.json');
const homeMetadata = require('../src/app/config/web-home-metadata.json');
const pages = require('../src/web/pages.json');
const themes = Object.keys(require('../src/assets/words.json'));
const playableLevels = ['facil', 'normal', 'avanzado'];

const readSource = path => readFileSync(resolve(root, path), 'utf8');
const escapeHtml = text => String(text).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

function renderLinks(template) {
  const html = template.replace(/{{\s*links\.(\w+)\s*}}/g, (_, key) => {
    if (!Object.hasOwn(links, key)) throw new Error(`Enlace desconocido: ${key}`);
    return escapeHtml(links[key]);
  });
  if (/{{|\[href\]|routerLink|\(click\)/.test(html)) throw new Error('La página pública contiene una plantilla sin resolver.');
  return html;
}

function documentHtml({ title, description, path, body, verification = '', noindex = false }) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${escapeHtml(new URL(path, links.web).href)}">`}
  <link rel="icon" type="image/svg+xml" href="/assets/icon/favicon.svg">
  <link rel="stylesheet" href="/web-site.css">
  ${verification}
</head>
<body class="web-document">${body}</body>
</html>
`.replace(/[\t ]+$/gm, '');
}

function articleBody(content) {
  return `<div class="web-site">
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <header class="site-header"><a class="site-brand" href="/"><span aria-hidden="true">A</span> El Ahorcado</a>
      <nav aria-label="Navegación principal"><a href="/tematicas/">Jugar</a><a href="/como-jugar.html">Reglas</a><a href="/estrategias.html">Estrategias</a><a href="/sobre-el-juego.html">El proyecto</a></nav>
    </header>
    <main id="contenido" class="article-content">${content}</main>
    <footer class="site-footer"><a href="/">Inicio</a><a href="/sobre-el-juego.html">Sobre el juego y contacto</a><a href="/politica-privacidad.html">Privacidad</a><a href="/terminos-y-condiciones/">Condiciones</a></footer>
  </div>`;
}

function termsContent() {
  const template = readSource('src/app/components/terms/terms.component.html');
  const intro = template.match(/<header class="terms-intro">([\s\S]*?)<\/header>/)?.[1];
  const article = template.match(/<article class="terms-document">([\s\S]*?)<\/article>/)?.[1];
  if (!intro || !article) throw new Error('No se puede extraer el contenido de los términos.');
  return (intro + article)
    .replace(/<ion-icon\b[^>]*><\/ion-icon>/g, '')
    .replace(/routerLink="\/politica-privacidad"/g, 'href="/politica-privacidad.html"');
}

function gameRoutes() {
  return ['tematicas', 'contrarreloj', 'reto-diario', ...themes.flatMap(theme => [
    `level/${theme}`,
    ...playableLevels.map(level => `game/${theme}/${level}`)
  ])];
}

function buildWebPages(outputDirectory) {
  const output = resolve(root, outputDirectory);
  const inside = relative(root, output);
  // Only write to the published output or a disposable build below .tmp/.
  if (output !== resolve(root, 'docs') && !(inside.startsWith(`.tmp${sep}`) && !isAbsolute(inside))) {
    throw new Error('La salida web debe estar en docs/ o en una subcarpeta de .tmp/.');
  }
  const write = (path, content) => {
    const target = resolve(output, path);
    const relativeTarget = relative(output, target);
    if (relativeTarget.startsWith('..') || isAbsolute(relativeTarget)) throw new Error('Ruta fuera de la salida web.');
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  };

  const shell = readFileSync(resolve(output, 'index.html'), 'utf8');
  if (!shell.includes('<app-root>')) throw new Error('Compila Angular antes de generar la web.');
  const appShell = shell.replace(/<app-root>[\s\S]*?<\/app-root>/, '<app-root></app-root>');
  const verification = (shell.match(/<meta\b[^>]*name="google-(?:site-verification|adsense-account)"[^>]*>/g) ?? []).join('\n  ');
  const stylesheet = ['src/app/components/web-home/web-home.component.scss', 'src/web/article.scss']
    .map(path => sass.compile(resolve(root, path), { style: 'compressed' }).css).join('\n');
  write('web-site.css', stylesheet);

  const home = renderLinks(readSource('src/app/components/web-home/web-home.component.html'));
  write('index.html', documentHtml({
    ...homeMetadata,
    path: '/', body: home, verification
  }));

  for (const page of pages) {
    write(page.file, documentHtml({ ...page, path: page.file, body: articleBody(renderLinks(readSource(`src/web/pages/${page.file}`))) }));
  }

  for (const route of gameRoutes()) {
    const routeShell = appShell
      .replace('<title>El Juego del Ahorcado</title>', '<title>Jugar al ahorcado | El Ahorcado</title>')
      .replace('</head>', '<meta name="robots" content="noindex,follow"></head>')
      .replace('<app-root></app-root>', '<app-root><p style="padding:24px;color:#e9ecfa">Cargando el juego… <a href="/" style="color:#b5f566">Volver al inicio</a></p><noscript>Activa JavaScript para jugar. Puedes consultar las <a href="/como-jugar.html">reglas</a> sin activarlo.</noscript></app-root>');
    write(`${route}/index.html`, routeShell);
  }

  write('terminos-y-condiciones/index.html', documentHtml({
    title: 'Términos y condiciones | El Ahorcado',
    description: 'Condiciones de uso de El Ahorcado y datos de contacto.',
    path: '/terminos-y-condiciones/', body: articleBody(termsContent())
  }));
  const privacy = readSource('src/politica-privacidad.html').replace('</head>', `<link rel="canonical" href="${links.web}politica-privacidad.html"></head>`);
  write('politica-privacidad.html', privacy);
  write('politica-privacidad/index.html', privacy);

  write('404.html', documentHtml({
    title: 'Página no encontrada | El Ahorcado', description: 'No encontramos esta página.', path: '/404.html', noindex: true,
    body: articleBody('<p class="site-kicker">ERROR 404</p><h1>No encontramos esta página</h1><p>Puede que el enlace haya cambiado. Vuelve al inicio o elige una temática para empezar otra partida.</p><div class="site-actions"><a class="site-button primary" href="/">Volver al inicio</a><a class="site-button secondary" href="/tematicas/">Jugar</a></div>')
  }));
  const publicPaths = ['/', ...pages.map(page => `/${page.file}`), '/politica-privacidad.html', '/terminos-y-condiciones/'];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map(path => `  <url><loc>${escapeHtml(new URL(path, links.web).href)}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${links.web}sitemap.xml\n`);
  write('.nojekyll', '');
  write('CNAME', `${new URL(links.web).hostname}\n`);
}

module.exports = { buildWebPages, gameRoutes, renderLinks };
