const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require('electron');
const path = require('path');

let win, bowl;
function create() {
  win = new BrowserWindow({ width: 1000, height: 720, title: 'Bubbles', backgroundColor: '#f4f7f9' });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

function createBowl() {
  const { x, width } = screen.getPrimaryDisplay().bounds;
  bowl = new BrowserWindow({
    width: 420, height: 320,
    x: Math.round(x + width / 2 - 210), y: 0,
    frame: false, transparent: true, resizable: false, movable: false,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: false, focusable: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  bowl.setAlwaysOnTop(true, 'screen-saver');
  bowl.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  bowl.setIgnoreMouseEvents(true, { forward: true });
  bowl.loadFile(path.join(__dirname, 'app', 'bowl.html'));
}

ipcMain.on('bowl-open', (e, open) => {
  if (bowl && !bowl.isDestroyed()) bowl.setIgnoreMouseEvents(!open, { forward: true });
});

app.whenReady().then(() => {
  create();
  createBowl();
  globalShortcut.register('Control+Alt+B', () => {
    if (!win || win.isDestroyed()) create();
    win.show();
    win.focus();
  });
  app.on('activate', () => { if (!win || win.isDestroyed()) create(); });
});

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
