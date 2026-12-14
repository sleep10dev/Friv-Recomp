'use strict';

const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const WEB_ROOT = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', 'web');
let CACHE_ROOT = '';
let appPort = 0;
const REMOTE = process.env.FCR_REMOTE || 'https://www.friv.com';
const HOST = 'friv.com.localhost';

app.setName('Friv Classic Reborn');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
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
  '.atlas': 'text/plain; charset=utf-8', '.plist': 'application/xml',
  '.bin': 'application/octet-stream', '.zip': 'application/zip', '.dat': 'application/octet-stream'
};

function send(res, status, headers, body) {
  res.writeHead(status, headers);
  if (body) res.end(body); else res.end();
}

async function fetchRemote(urlPath, res) {
  const url = REMOTE + urlPath;
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'FrivClassicReborn/1.0 (desktop)' } });
    if (!r.ok) { send(res, 404, { 'content-type': 'text/plain' }, '404'); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    const cachePath = path.join(CACHE_ROOT, urlPath.replace(/^\//, ''));
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    fs.writeFileSync(cachePath, buf);
    send(res, 200, { 'content-type': MIME[path.extname(urlPath).toLowerCase()] || 'application/octet-stream', 'cache-control': 'public, max-age=86400' }, buf);
  } catch (err) {
    send(res, 502, { 'content-type': 'text/plain' }, '502 ' + err.message);
  }
}

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer(async (req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/' ) { res.writeHead(302, { location: '/index.html' }); return res.end(); }

      const local = path.join(WEB_ROOT, urlPath);
      if (local.startsWith(WEB_ROOT) && fs.existsSync(local) && fs.statSync(local).isFile()) {
        res.writeHead(200, {
          'content-type': MIME[path.extname(local).toLowerCase()] || 'application/octet-stream',
          'content-length': fs.statSync(local).size,
          'cache-control': 'no-cache'
        });
        fs.createReadStream(local).pipe(res);
        return;
      }

      const cached = path.join(CACHE_ROOT, urlPath.replace(/^\//, ''));
      if (cached.startsWith(CACHE_ROOT) && fs.existsSync(cached) && fs.statSync(cached).isFile()) {
        res.writeHead(200, {
          'content-type': MIME[path.extname(cached).toLowerCase()] || 'application/octet-stream',
          'content-length': fs.statSync(cached).size
        });
        fs.createReadStream(cached).pipe(res);
        return;
      }

      if (urlPath.startsWith('/games/')) return fetchRemote('/z' + urlPath, res);
      send(res, 404, { 'content-type': 'text/plain' }, '404 ' + urlPath);
    });
    server.once('error', err => { console.error('servidor local falhou:', err); resolve(null); });
    const wanted = Number(process.env.FCR_PORT || 0);
    server.listen(wanted, '127.0.0.1', () => {
      appPort = server.address().port;
      console.log('servidor local em http://' + HOST + ':' + appPort);
      resolve(server);
    });
  });
}

let win = null;

async function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#2a0049',
    title: 'Friv Classic Reborn',
    autoHideMenuBar: true,
    icon: path.join(WEB_ROOT, 'assets', 'img', 'frivIcon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'Jogo',
      submenu: [
        { label: 'Início', accelerator: 'Alt+Home', click: () => win.loadURL('http://' + HOST + ':' + appPort + '/index.html') },
        { label: 'Recarregar', accelerator: 'CmdOrCtrl+R', click: () => win.webContents.reload() },
        { label: 'Tela cheia', accelerator: 'F11', click: () => win.setFullScreen(!win.isFullScreen()) },
        { type: 'separator' },
        { role: 'quit', label: 'Sair' }
      ]
    },
    {
      label: 'Ajuda',
      submenu: [
        { label: 'Abrir pasta da biblioteca', click: () => shell.openPath(WEB_ROOT) },
        { label: 'Abrir pasta de cache', click: () => shell.openPath(CACHE_ROOT) },
        { label: 'Sobre', click: () => dialog.showMessageBox(win, {
          type: 'info',
          title: 'Friv Classic Reborn',
          message: 'Friv Classic Reborn 1.0',
          detail: 'Preservação dos clássicos do Friv · Ruffle (WebAssembly) · ' + os.platform() + ' ' + os.arch()
        }) }
      ]
    }
  ]));

  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  await win.loadURL('http://' + HOST + ':' + appPort + '/index.html');

  if (process.env.FCR_SMOKE) {
    await new Promise(r => setTimeout(r, 3500));
    const game = process.env.FCR_SMOKE_GAME;
    if (game) {
      await win.webContents.executeJavaScript("location.hash = '#/jogo/" + game + "'");
      await new Promise(r => setTimeout(r, Number(process.env.FCR_SMOKE_WAIT || 9000)));
      const state = await win.webContents.executeJavaScript(
        "JSON.stringify({hash: location.hash," +
        " kind: document.querySelector('#stage ruffle-player') ? 'flash' : (document.querySelector('#stage iframe') ? 'html5' : 'none')," +
        " loading: !document.getElementById('stage-loading').hidden," +
        " error: !document.getElementById('stage-error').hidden})");
      console.log('GAME ' + state);
    }
    const image = await win.webContents.capturePage();
    fs.writeFileSync(process.env.FCR_SMOKE, image.toPNG());
    const info = await win.webContents.executeJavaScript("document.querySelectorAll('#grid .card').length + ' cards | ' + document.title");
    console.log('SMOKE ' + info);
    app.exit(0);
  }
}

app.whenReady().then(async () => {
  CACHE_ROOT = path.join(app.getPath('userData'), 'remote-cache');
  fs.mkdirSync(CACHE_ROOT, { recursive: true });
  await startServer();
  if (!appPort) {
    dialog.showErrorBox('Friv Classic Reborn', 'Não foi possível iniciar o servidor local.');
    app.exit(1);
    return;
  }
  await createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
