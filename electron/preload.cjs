const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('subradarDesktop', {
  loginKuaishou: () => ipcRenderer.invoke('kuaishou-login'),
});
