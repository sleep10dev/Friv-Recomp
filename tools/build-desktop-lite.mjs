import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'node_modules', 'electron', 'dist');
const OUT = path.join(ROOT, 'dist', 'desktop-lite', 'Friv Classic Reborn');
const APP = path.join(OUT, 'resources', 'app');
const WEB_OUT = path.join(OUT, 'resources', 'web');

function rm(p) { fs.rmSync(p, { recursive: true, force: true }); }
function copyDir(from, to, skip = new Set()) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const s = path.join(from, e.name);
    const d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

console.log('> limpando');
rm(path.join(ROOT, 'dist', 'desktop-lite'));

console.log('> runtime Electron');
copyDir(SRC, OUT);
const isWin = process.platform === 'win32';
const exe = path.join(OUT, isWin ? 'electron.exe' : 'electron');
const branded = path.join(OUT, isWin ? 'Friv Classic Reborn.exe' : 'friv-classic-reborn');
if (fs.existsSync(exe)) fs.renameSync(exe, branded);
if (!isWin && fs.existsSync(branded)) fs.chmodSync(branded, 0o755);
rm(path.join(OUT, 'resources', 'default_app.asar'));

console.log('> app');
fs.mkdirSync(APP, { recursive: true });
copyDir(path.join(ROOT, 'desktop'), path.join(APP, 'desktop'));
fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(APP, 'package.json'));

console.log('> web (sem a biblioteca completa)');
copyDir(path.join(ROOT, 'web'), WEB_OUT, new Set(['games', '.cache']));

const packFile = path.join(ROOT, 'android', 'starter-pack.txt');
const pack = fs.readFileSync(packFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
let bundled = 0;
for (const id of pack) {
  const src = path.join(ROOT, 'web', 'games', id);
  if (!fs.existsSync(src)) continue;
  copyDir(src, path.join(WEB_OUT, 'games', id));
  bundled++;
}

console.log('> icone');
const rcedit = path.join(ROOT, 'tools', 'bin', 'rcedit.exe');
const ico = path.join(ROOT, 'assets', 'icon.ico');
if (isWin && fs.existsSync(rcedit) && fs.existsSync(ico)) {
  try {
    execFileSync(rcedit, [branded, '--set-icon', ico,
      '--set-version-string', 'ProductName', 'Friv Classic Reborn',
      '--set-version-string', 'FileDescription', 'Friv Classic Reborn',
      '--set-file-version', '1.0.0.0', '--set-product-version', '1.0.0']);
  } catch (e) { console.log('aviso: icone nao aplicado'); }
}

const size = (dir) => {
  let t = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    t += e.isDirectory() ? size(p) : fs.statSync(p).size;
  }
  return t;
};
console.log('> pronto:', OUT, '| jogos embutidos:', bundled, '|', (size(OUT) / 1e6).toFixed(0) + ' MB');
