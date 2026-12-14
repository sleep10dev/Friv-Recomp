import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = path.join(ROOT, 'web');
const ASSETS = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'web');
const SKIP = new Set(['games', '.cache']);

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, e.name);
    const d = path.join(to, e.name);
    if (e.isDirectory()) copyTree(s, d);
    else fs.copyFileSync(s, d);
  }
}

fs.rmSync(ASSETS, { recursive: true, force: true });
fs.mkdirSync(ASSETS, { recursive: true });
for (const e of fs.readdirSync(WEB, { withFileTypes: true })) {
  if (SKIP.has(e.name)) continue;
  const s = path.join(WEB, e.name);
  const d = path.join(ASSETS, e.name);
  if (e.isDirectory()) copyTree(s, d);
  else fs.copyFileSync(s, d);
}

const packFile = path.join(ROOT, 'android', 'starter-pack.txt');
const pack = fs.existsSync(packFile)
  ? fs.readFileSync(packFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'))
  : [];

let bundled = 0;
let bytes = 0;
const size = (dir) => {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? size(p) : fs.statSync(p).size;
  }
  return total;
};

for (const id of pack) {
  const src = path.join(WEB, 'games', id);
  if (!fs.existsSync(src)) { console.log('aviso: jogo do pacote ausente:', id); continue; }
  const dest = path.join(ASSETS, 'games', id);
  copyTree(src, dest);
  bundled++;
  bytes += size(dest);
}

console.log('assets sincronizados em', ASSETS);
console.log('jogos embutidos:', bundled, '(' + (bytes / 1e6).toFixed(1) + ' MB)');
