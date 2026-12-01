/*
 * A minimal static server for dist/, behaving like GitHub Pages (text is gzipped): a folder
 * serves its index.html, a path without a trailing slash redirects to the
 * folder, and anything missing gets 404.html with status 404. Used by the
 * browser tests and the screenshot script, so they need no extra package.
 *
 *   node tests/e2e/serve.mjs [port]
 */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const DIST = resolve(fileURLToPath(new URL('../../dist', import.meta.url)));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

export function startServer(port = Number(process.env.PORT ?? 4173)) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
    let file = join(DIST, path);
    if (!file.startsWith(DIST)) {
      response.writeHead(403).end();
      return;
    }
    if (path.endsWith('/')) file = join(file, 'index.html');
    else if (!(await isFile(file)) && (await isFile(join(file, 'index.html')))) {
      response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    if (await isFile(file)) {
      const type = TYPES[extname(file)] ?? 'application/octet-stream';
      const body = await readFile(file);
      const packed =
        /text|json|javascript|xml|svg/.test(type) &&
        /gzip/.test(request.headers['accept-encoding'] ?? '');
      response.writeHead(200, {
        'Content-Type': type,
        ...(packed ? { 'Content-Encoding': 'gzip' } : {}),
      });
      response.end(packed ? gzipSync(body) : body);
      return;
    }
    response.writeHead(404, { 'Content-Type': TYPES['.html'] });
    response.end(await readFile(join(DIST, '404.html')));
  });
  return new Promise((done) => server.listen(port, () => done(server)));
}

if (import.meta.main) {
  const server = await startServer();
  console.log(`Serving dist/ on http://localhost:${server.address().port}`);
}
