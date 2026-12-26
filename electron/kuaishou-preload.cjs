const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('subradarLogin', {
  read: () => ipcRenderer.invoke('kuaishou-read-now'),
});
