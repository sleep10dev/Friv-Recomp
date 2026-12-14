import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'node_modules', 'electron', 'dist');
const OUT = path.join(ROOT, 'dist', 'desktop', 'Friv Classic Reborn');
const APP = path.join(OUT, 'resources', 'app');

function rm(p) { fs.rmSync(p, { recursive: true, force: true }); }
function copyDir(from, to, filter) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (filter && !filter(e.name, from)) continue;
    const s = path.join(from, e.name), d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

console.log('> limpando dist');
rm(path.join(ROOT, 'dist', 'desktop'));

console.log('> copiando runtime Electron');
copyDir(SRC, OUT);

const isWin = process.platform === 'win32';
const exe = path.join(OUT, isWin ? 'electron.exe' : 'electron');
const branded = path.join(OUT, isWin ? 'Friv Classic Reborn.exe' : 'friv-classic-reborn');
if (fs.existsSync(exe)) fs.renameSync(exe, branded);
if (!isWin && fs.existsSync(branded)) fs.chmodSync(branded, 0o755);

const rcedit = path.join(ROOT, 'tools', 'bin', 'rcedit.exe');
const ico = path.join(ROOT, 'assets', 'icon.ico');
if (isWin && fs.existsSync(rcedit) && fs.existsSync(ico) && fs.existsSync(branded)) {
  try {
    const { execFileSync } = await import('node:child_process');
    execFileSync(rcedit, [branded, '--set-icon', ico,
      '--set-version-string', 'ProductName', 'Friv Classic Reborn',
      '--set-version-string', 'FileDescription', 'Friv Classic Reborn',
      '--set-file-version', '1.0.0.0', '--set-product-version', '1.0.0']);
    console.log('> icone aplicado');
  } catch (e) { console.log('> aviso: icone nao aplicado (' + e.message + ')'); }
}

console.log('> montando resources/app');
fs.mkdirSync(APP, { recursive: true });
copyDir(path.join(ROOT, 'desktop'), path.join(APP, 'desktop'));
fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(APP, 'package.json'));
rm(path.join(OUT, 'resources', 'default_app.asar'));

console.log('> copiando biblioteca web (1.7 GB, aguarde)');
copyDir(path.join(ROOT, 'web'), path.join(OUT, 'resources', 'web'));

const size = (dir) => {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? size(p) : fs.statSync(p).size;
  }
  return total;
};
console.log('> pronto:', OUT, (size(OUT) / 1e9).toFixed(2) + ' GB');
