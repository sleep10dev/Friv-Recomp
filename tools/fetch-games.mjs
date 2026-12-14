import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web');
const GAMES_DIR = path.join(WEB, 'games');
const REMOTE = 'https://www.friv.com';
const UA = { 'user-agent': 'FrivClassicReborn/1.0 (mirror tool)' };

const only = process.argv.slice(2);
const txt = fs.readFileSync(path.join(WEB, 'data', 'games.js'), 'utf8');
const catalog = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
const targets = only.length ? catalog.filter(g => only.includes(g.id)) : catalog;

const stats = { downloaded: 0, skipped: 0, failed: [] };

function localPath(g) { return path.join(GAMES_DIR, g.file); }

async function save(url, dest) {
  try {
    const r = await fetch(url, { headers: UA });
    if (!r.ok) return { ok: false, status: r.status };
    const buf = Buffer.from(await r.arrayBuffer());
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    return { ok: true, buf };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function collectRefs(text, base) {
  const out = new Set();
  const push = (u) => {
    if (!u) return;
    u = u.trim().replace(/^['"]|['"]$/g, '');
    if (!u || u.startsWith('data:') || u.startsWith('http') || u.startsWith('//') || u.startsWith('#')) return;
    try { out.add(new URL(u, base).href); } catch {}
  };
  for (const m of text.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) push(m[1]);
  for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) push(m[1]);
  for (const m of text.matchAll(/["']([^"'\s()]+\.(?:js|json|xml|png|jpe?g|gif|webp|svg|mp3|ogg|wav|m4a|fnt|atlas|plist|txt|bin|swf|mp4|webm|ttf|woff2?))["']/gi)) push(m[1]);
  return [...out];
}

async function mirrorHtmlFolder(g) {
  const folder = path.dirname(localPath(g));
  const baseUrl = REMOTE + '/z/games/' + g.id + '/';
  const queue = [new URL(path.basename(g.file), baseUrl).href];
  const seen = new Set();
  let count = 0;
  while (queue.length && count < 800) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    count++;
    const rel = url.startsWith(baseUrl) ? url.slice(baseUrl.length).split('?')[0] : null;
    if (!rel) continue;
    const dest = path.join(folder, decodeURIComponent(rel));
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
    const r = await save(url, dest);
    if (!r.ok) continue;
    stats.downloaded++;
    const ext = path.extname(rel).toLowerCase();
    if (['.html', '.htm', '.css', '.js', '.xml', '.json'].includes(ext)) {
      for (const u of collectRefs(r.buf.toString('utf8'), url)) {
        if (u.startsWith(baseUrl)) queue.push(u);
      }
    }
  }
}

async function fetchGame(g) {
  if (fs.existsSync(localPath(g))) { stats.skipped++; return; }
  if (g.kind === 'html') {
    await mirrorHtmlFolder(g);
    if (fs.existsSync(localPath(g))) { console.log('ok   ', g.id); return; }
    stats.failed.push(g.id);
    console.log('falha', g.id);
    return;
  }
  const r = await save(REMOTE + '/z/games/' + g.file, localPath(g));
  if (r.ok) { stats.downloaded++; console.log('ok   ', g.id); }
  else { stats.failed.push(g.id + ':' + (r.status || r.error)); console.log('falha', g.id, r.status || r.error); }
}

console.log('jogos no catálogo:', targets.length);
const queue = [...targets];
async function worker() {
  while (queue.length) {
    const g = queue.shift();
    try { await fetchGame(g); } catch (e) { stats.failed.push(g.id + ':' + e.message); }
  }
}
await Promise.all(Array.from({ length: 5 }, worker));

console.log('\nbaixados:', stats.downloaded, '| já existiam:', stats.skipped, '| falhas:', stats.failed.length);
if (stats.failed.length) {
  console.log('sem arquivo no servidor original:', stats.failed.join(', '));
  process.exitCode = 1;
}
