const { app, BrowserWindow, globalShortcut, ipcMain, screen, desktopCapturer } = require('electron');
const path = require('path');

let win, bowl;
function create() {
  win = new BrowserWindow({ width: 1000, height: 720, title: 'Bubbles', backgroundColor: '#f4f7f9', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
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

ipcMain.handle('look', async (e, q) => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return 'set ANTHROPIC_API_KEY first, then restart me c:';
  const { width, height } = screen.getPrimaryDisplay().size;
  const [src] = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(width / 2), height: Math.round(height / 2) } });
  if (!src) return "i couldn't see your screen. check screen recording permission.";
  const img = src.thumbnail.toPNG().toString('base64');
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 300, system: 'You are Bubbles, a friendly sea buddy. Answer in 1-3 short lowercase sentences about what is on the screen.', messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: img } }, { type: 'text', text: q }] }] }) });
  const j = await r.json();
  return j.content?.[0]?.text || 'hmm, something went wrong: ' + (j.error?.message || r.status);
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
