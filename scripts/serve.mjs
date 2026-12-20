import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT_DIR, 'site');
const PORT = Number(process.env.PORT) || 4173;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Resolve a request URL pathname safely inside SITE_DIR.
 * @param {string} rawUrl
 * @returns {string | null}
 */
function resolveSafePath(rawUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent((rawUrl || '/').split('?')[0]);
  } catch {
    return null;
  }

  if (pathname.includes('\0') || pathname.includes('\\')) {
    return null;
  }

  const segments = pathname.split('/').filter(Boolean);
  if (segments.some((seg) => seg === '..' || seg === '.')) {
    return null;
  }

  const relPath = segments.join(path.sep);
  const candidate = path.resolve(SITE_DIR, relPath);
  const relative = path.relative(SITE_DIR, candidate);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }

  return candidate;
}

/**
 * Send a 404 response using site/404.html if available.
 * @param {http.ServerResponse} res
 * @param {string} method
 */
function sendNotFound(res, method) {
  const notFoundFile = path.join(SITE_DIR, '404.html');
  res.setHeader('Cache-Control', 'no-store');
  if (fs.existsSync(notFoundFile)) {
    const body = fs.readFileSync(notFoundFile);
    res.writeHead(404, { 'Content-Type': MIME_TYPES['.html'] });
    res.end(method === 'HEAD' ? undefined : body);
    return;
  }
  res.writeHead(404, { 'Content-Type': MIME_TYPES['.txt'] });
  res.end(method === 'HEAD' ? undefined : '404 Not Found');
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': MIME_TYPES['.txt'], 'Cache-Control': 'no-store' });
    res.end('Method Not Allowed');
    return;
  }

  const target = resolveSafePath(req.url);
  if (!target) {
    res.writeHead(403, { 'Content-Type': MIME_TYPES['.txt'], 'Cache-Control': 'no-store' });
    res.end(method === 'HEAD' ? undefined : 'Forbidden');
    return;
  }

  let filePath = target;
  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
  } catch {
    sendNotFound(res, method);
    return;
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    sendNotFound(res, method);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = fs.readFileSync(filePath);

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  res.end(method === 'HEAD' ? undefined : data);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`RISC-V Visual Lab server berjalan di http://localhost:${PORT}/`);
});
