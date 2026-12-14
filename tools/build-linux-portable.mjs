import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Monta o pacote portátil Linux (tar.gz) sem depender de uma máquina Linux:
 * baixa o runtime Electron linux-x64, junta o app + web + jogos do pacote inicial
 * e grava dist/FrivClassicReborn-1.0.0-linux-x64.tar.gz com as permissões corretas.
 */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'dist', 'linux-portable', 'Friv Classic Reborn');
const CACHE = path.join(ROOT, 'dist', '.cache-electron');
const ZIP = path.join(CACHE, 'electron-v33.4.11-linux-x64.zip');
const TAR = path.join(ROOT, 'dist', 'FrivClassicReborn-1.0.0-linux-x64.tar.gz');
const ELECTRON_VERSION = '33.4.11';

function sevenZip() {
  const win = path.join(ROOT, 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
  if (fs.existsSync(win)) return win;
  return '7z';
}

async function ensureRuntime() {
  fs.mkdirSync(CACHE, { recursive: true });
  if (fs.existsSync(ZIP) && fs.statSync(ZIP).size > 50e6) return;
  const url = `https://github.com/electron/electron/releases/download/v${ELECTRON_VERSION}/electron-v${ELECTRON_VERSION}-linux-x64.zip`;
  console.log('> baixando runtime Electron linux-x64');
  const r = await fetch(url);
  if (!r.ok) throw new Error('download falhou: ' + r.status);
  fs.writeFileSync(ZIP, Buffer.from(await r.arrayBuffer()));
}

function copyTree(from, to, skip = new Set()) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const s = path.join(from, e.name);
    const d = path.join(to, e.name);
    if (e.isDirectory()) copyTree(s, d, skip);
    else fs.copyFileSync(s, d);
  }
}

await ensureRuntime();

console.log('> extraindo');
fs.rmSync(path.join(ROOT, 'dist', 'linux-portable'), { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
execFileSync(sevenZip(), ['x', ZIP, `-o${OUT_DIR}`, '-y'], { stdio: 'ignore' });

fs.renameSync(path.join(OUT_DIR, 'electron'), path.join(OUT_DIR, 'friv-classic-reborn'));

console.log('> app + web');
const APP = path.join(OUT_DIR, 'resources', 'app');
const WEB_OUT = path.join(OUT_DIR, 'resources', 'web');
fs.mkdirSync(APP, { recursive: true });
copyTree(path.join(ROOT, 'desktop'), path.join(APP, 'desktop'));
fs.copyFileSync(path.join(ROOT, 'package.json'), path.join(APP, 'package.json'));
copyTree(path.join(ROOT, 'web'), WEB_OUT, new Set(['games', '.cache']));

const pack = fs.readFileSync(path.join(ROOT, 'android', 'starter-pack.txt'), 'utf8')
  .split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
let bundled = 0;
for (const id of pack) {
  const src = path.join(ROOT, 'web', 'games', id);
  if (!fs.existsSync(src)) continue;
  copyTree(src, path.join(WEB_OUT, 'games', id));
  bundled++;
}

fs.writeFileSync(path.join(OUT_DIR, 'LEIA-ME.txt'), `Friv Classic Reborn - Linux (portatil)

Como executar:
  chmod +x friv-classic-reborn
  ./friv-classic-reborn

Se o Electron reclamar de sandbox (comum em Ubuntu 24.04+ sem user namespaces):
  ./friv-classic-reborn --no-sandbox

Os 16 jogos do pacote inicial ja funcionam offline; os outros sao baixados
do servidor original e guardados em ~/.config/Friv Classic Reborn/remote-cache.
Para os 341 offline, extraia o zip da release games-1.0 em resources/web/.
`, 'utf8');

console.log('> empacotando (tar.gz com permissões)');
const script = `
import os, tarfile
OUT = r"${OUT_DIR}"
TAR = r"${TAR}"
execs = {"friv-classic-reborn", "chrome_crashpad_handler"}
def filt(ti):
    base = os.path.basename(ti.name)
    if ti.isdir(): ti.mode = 0o755
    elif base == "chrome-sandbox": ti.mode = 0o4755
    elif base in execs or base.endswith((".so", ".so.1")): ti.mode = 0o755
    else: ti.mode = 0o644
    ti.uid = ti.gid = 0; ti.uname = ti.gname = "root"
    return ti
with tarfile.open(TAR, "w:gz") as t:
    t.add(OUT, arcname="Friv Classic Reborn", filter=filt)
print("tar.gz:", round(os.path.getsize(TAR)/1e6, 1), "MB")
`;
execFileSync('python', ['-c', script], { stdio: 'inherit' });

console.log(`> pronto: ${TAR} (${bundled} jogos embutidos)`);
