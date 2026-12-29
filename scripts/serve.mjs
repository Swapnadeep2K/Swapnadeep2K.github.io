// Serves the built site (_site/) at http://localhost:8000 to preview exactly what gets deployed.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '_site');
const port = Number(process.env.PORT) || 8000;

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.vtt': 'text/vtt; charset=utf-8',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
};

if (!existsSync(siteDir)) {
  console.error('_site/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  let file = normalize(join(siteDir, pathname));
  if (file !== siteDir && !file.startsWith(siteDir + sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  // Clean URLs, in the same order as GitHub Pages: /writing serves writing.html before the writing/ folder.
  if (!pathname.endsWith('/') && !extname(file) && existsSync(`${file}.html`)) {
    file += '.html';
  } else if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, 'index.html');
  }
  if (!existsSync(file)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
    return;
  }
  response.writeHead(200, { 'Content-Type': MIME_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(port, () => {
  console.log(`Serving _site/ at http://localhost:${port}`);
});
