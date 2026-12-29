const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('bubblesDesktop', {
  setOpen: (open) => ipcRenderer.send('bowl-open', !!open),
  look: (q) => ipcRenderer.invoke('look', q)
});
