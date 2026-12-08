const http = require('node:http');
const { readFile, stat } = require('node:fs/promises');
const { resolve, relative, extname, isAbsolute } = require('node:path');

const output = resolve(__dirname, '../.tmp/web-preview');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    const pathname = decodeURIComponent(url.pathname);
    let target = resolve(output, `.${pathname}`);
    const inside = relative(output, target);
    if (inside.startsWith('..') || isAbsolute(inside)) {
      response.writeHead(403).end();
      return;
    }
    let status = 200;
    try {
      if ((await stat(target)).isDirectory()) {
        if (!pathname.endsWith('/')) {
          response.writeHead(301, { Location: `${pathname}/${url.search}` }).end();
          return;
        }
        target = resolve(target, 'index.html');
      }
      await stat(target);
    } catch {
      target = resolve(output, '404.html');
      status = 404;
    }
    const body = await readFile(target);
    response.writeHead(status, { 'Content-Type': types[extname(target)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(500).end('Primero ejecuta npm run build:web:preview.');
  }
}).listen(4173, '127.0.0.1', () => console.log('Vista previa local: http://127.0.0.1:4173'));
