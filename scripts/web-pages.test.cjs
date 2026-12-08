const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } = require('node:fs');
const { resolve, relative } = require('node:path');
const { buildWebPages, gameRoutes, renderLinks } = require('./web-pages.cjs');
const links = require('../src/app/config/platform-links.json');

test('generates public HTML, game directory indexes and a real error document', () => {
  const temporary = resolve(__dirname, '../.tmp');
  mkdirSync(temporary, { recursive: true });
  const output = mkdtempSync(resolve(temporary, 'web-pages-test-'));
  writeFileSync(resolve(output, 'index.html'), '<html><head><title>El Juego del Ahorcado</title><base href="/"><meta name="google-adsense-account" content="ca-pub-test"></head><body><app-root></app-root><script src="main.js"></script></body></html>');
  buildWebPages(relative(resolve(__dirname, '..'), output));
  const read = path => readFileSync(resolve(output, path), 'utf8');
  const home = read('index.html');
  assert.match(home, /Una palabra oculta/);
  assert.match(home, /google-adsense-account/);
  assert.ok(home.includes(links.ios));
  assert.ok(home.includes(links.android));
  assert.doesNotMatch(home, /<script|adsbygoogle|{{|serviceWorker/);
  assert.match(home, /rel="canonical" href="https:\/\/elahorcadojuego.com\/"/);
  for (const route of gameRoutes()) {
    const shell = read(`${route}/index.html`);
    assert.match(shell, /<base href="\/">/);
    assert.match(shell, /src="main.js"/);
    assert.match(shell, /noindex,follow/);
  }
  for (const page of ['como-jugar.html', 'estrategias.html', 'sobre-el-juego.html', 'terminos-y-condiciones/index.html']) {
    assert.match(read(page), /<h1>/);
    assert.doesNotMatch(read(page), /{{|routerLink|<ion-icon|<script/);
  }
  assert.match(read('404.html'), /ERROR 404/);
  assert.doesNotMatch(read('404.html'), /<script|http-equiv="refresh"|adsbygoogle/);
  assert.equal(existsSync(resolve(output, 'ruta-inventada/index.html')), false);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/elahorcadojuego.com\/sitemap.xml/);
  assert.match(read('sitemap.xml'), /estrategias.html/);
  assert.doesNotMatch(read('sitemap.xml'), /\/game\/|\/level\/|404.html/);

  // Every internal page link in the new public content must resolve in the output.
  for (const page of ['index.html', 'como-jugar.html', 'estrategias.html', 'sobre-el-juego.html', 'terminos-y-condiciones/index.html']) {
    for (const match of read(page).matchAll(/href="(\/[^"#]*)"/g)) {
      const path = match[1];
      if (path.startsWith('/assets/')) continue;
      const target = resolve(output, `.${path}`, path.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(target), `Enlace roto en ${page}: ${path}`);
    }
  }
});

test('rejects unknown template links and outputs outside the build directories', () => {
  assert.throws(() => renderLinks('{{ links.unknown }}'), /Enlace desconocido/);
  assert.throws(() => buildWebPages('src'), /salida web/);
  assert.throws(() => buildWebPages('../outside'), /salida web/);
});
