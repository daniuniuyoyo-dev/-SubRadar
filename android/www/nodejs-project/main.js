const cordova = require('cordova-bridge');
const path = require('path');

process.env.PORT = '4317';
process.env.SUBRADAR_DATA = path.join(cordova.getDataDir(), 'subradar-data');

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch('http://127.0.0.1:4317/api/health');
      if (response.ok) return true;
    } catch {
      /* not ready */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

import('./server.mjs')
  .then(async () => {
    const ready = await waitForServer();
    if (ready) {
      cordova.channel.post('started');
    } else {
      cordova.channel.post('startup-error', '本地服务启动超时');
    }
  })
  .catch((error) => {
    cordova.channel.post('startup-error', String((error && error.stack) || error));
  });
