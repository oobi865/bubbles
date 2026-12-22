const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('path');

let win;
function create() {
  win = new BrowserWindow({ width: 1000, height: 720, title: 'Bubbles', backgroundColor: '#f4efe6' });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

app.whenReady().then(() => {
  create();
  globalShortcut.register('Control+Alt+B', () => {
    if (!win || win.isDestroyed()) create();
    win.show();
    win.focus();
  });
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
