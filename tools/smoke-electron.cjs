const { app, BrowserWindow } = require('electron');
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1280, height: 800 });
  try {
    await win.loadURL('http://friv.com.localhost:4180/index.html');
    const title = await win.webContents.executeJavaScript('document.title');
    const cards = await win.webContents.executeJavaScript("document.querySelectorAll('#grid .card').length");
    const ruffle = await win.webContents.executeJavaScript("!!(window.RufflePlayer && window.RufflePlayer.version)");
    console.log('SMOKE title=' + title + ' cards=' + cards + ' ruffle=' + ruffle);
  } catch (e) { console.log('SMOKE FAIL ' + e.message); }
  app.quit();
});
