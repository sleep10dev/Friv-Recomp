import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.swf': 'application/x-shockwave-flash',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.fnt': 'text/plain; charset=utf-8',
  '.atlas': 'text/plain; charset=utf-8', '.plist': 'application/xml', '.bin': 'application/octet-stream',
  '.zip': 'application/zip', '.dat': 'application/octet-stream'
};

async function remote(urlPath, res, cacheRoot) {
  try {
    const r = await fetch('https://www.friv.com/z' + urlPath, { headers: { 'user-agent': 'FrivClassicReborn/1.0' } });
    if (!r.ok) { res.writeHead(404, { 'content-type': 'text/plain' }).end('404'); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    if (cacheRoot) {
      const dest = path.join(cacheRoot, urlPath.replace(/^\//, ''));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(urlPath).toLowerCase()] || 'application/octet-stream', 'content-length': buf.length, 'cache-control': 'public, max-age=86400', 'access-control-allow-origin': '*' });
    res.end(buf);
  } catch (err) {
    res.writeHead(502, { 'content-type': 'text/plain' }).end('502 ' + err.message);
  }
}

const CACHE = process.env.FCR_CACHE || path.join(ROOT, '.cache');

const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = path.join(ROOT, url === '/' ? 'index.html' : url);
    if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      const cached = path.join(CACHE, url.replace(/^\//, ''));
      if (fs.existsSync(cached) && fs.statSync(cached).isFile()) {
        res.writeHead(200, { 'content-type': MIME[path.extname(cached).toLowerCase()] || 'application/octet-stream', 'content-length': fs.statSync(cached).size, 'access-control-allow-origin': '*' });
        fs.createReadStream(cached).pipe(res);
        return;
      }
      if (url.startsWith('/games/')) return remote(url, res, CACHE);
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('404 ' + url);
      return;
    }
    const stat = fs.statSync(file);
    const ext = path.extname(file).toLowerCase();
    const etag = 'W/"' + stat.size.toString(16) + '-' + Math.floor(stat.mtimeMs).toString(16) + '"';
    const revalidate = /^\.(html|js|mjs|json|webmanifest|css)$/.test(ext);
    const head = {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': revalidate ? 'no-cache' : 'public, max-age=31536000',
      'access-control-allow-origin': '*',
      'etag': etag,
      'last-modified': stat.mtime.toUTCString()
    };
    if (revalidate && req.headers['if-none-match'] === etag) {
      res.writeHead(304, head);
      return res.end();
    }
    head['content-length'] = stat.size;
    res.writeHead(200, head);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain' }).end('500 ' + err.message);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Friv Classic Reborn → http://friv.com.localhost:' + PORT + '/');
  console.log('  (use este endereço: vários SWFs do Friv são amarrados ao domínio e mostram');
  console.log('   "The game is sitelocked" quando abertos por 127.0.0.1)');
});
