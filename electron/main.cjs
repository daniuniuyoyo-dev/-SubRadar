const { app, BrowserWindow, ipcMain, session, shell, Menu, dialog } = require('electron');
const path = require('path');
const net = require('net');
const { pathToFileURL } = require('url');

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

let mainWindow = null;
let serverPort = 0;
let loginWindow = null;
let loginPending = null;
let loginResolve = null;
let loginPoll = null;
let kuaishouSession = null;
let loginCompleted = false;

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

async function waitForHealth(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (res.ok) return true;
    } catch {
      /* ignore */
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

async function startServer() {
  serverPort = await freePort();
  process.env.PORT = String(serverPort);
  process.env.SUBRADAR_DATA = path.join(app.getPath('userData'), 'data');
  const serverPath = app.isPackaged
    ? path.join(process.resourcesPath, 'server.mjs')
    : path.join(__dirname, '..', 'server.mjs');
  await import(pathToFileURL(serverPath).href);
  if (!(await waitForHealth(serverPort, 20000))) {
    throw new Error('本地服务未能在 20 秒内启动');
  }
}

function appIcon() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'app.ico')
    : path.join(__dirname, '..', 'desktop-src', 'app.ico');
}

function createMainWindow() {
  const preload = path.join(__dirname, 'preload.cjs');
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: '订阅雷达 SubRadar',
    icon: appIcon(),
    backgroundColor: '#ffffff',
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.setUserAgent(USER_AGENT);
  mainWindow.loadURL(`http://127.0.0.1:${serverPort}/?app=1`);
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(`http://127.0.0.1:${serverPort}`)) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function readKuaishouCookies() {
  if (!kuaishouSession) {
    return { cookie: '', hasSession: false };
  }
  const cookies = await kuaishouSession.cookies.get({ url: 'https://www.kuaishou.com' });
  const parts = [];
  let hasSession = false;
  for (const cookie of cookies) {
    if (!cookie.name) continue;
    if (
      cookie.name === 'kuaishou.server.web_st' ||
      cookie.name === 'kuaishou.web.cp.api_st' ||
      cookie.name === 'kuaishou.server.web_ph' ||
      cookie.name === 'kuaishou.web.cp.api_ph'
    ) {
      hasSession = true;
    }
    parts.push(`${cookie.name}=${cookie.value}`);
  }
  return { cookie: parts.join('; '), hasSession };
}

function settleLogin(cookie) {
  if (loginCompleted) return;
  loginCompleted = true;
  if (loginPoll) {
    clearInterval(loginPoll);
    loginPoll = null;
  }
  const resolve = loginResolve;
  loginResolve = null;
  loginPending = null;
  if (resolve) resolve(cookie || null);
  const win = loginWindow;
  loginWindow = null;
  if (win && !win.isDestroyed()) {
    win.close();
  }
}

async function openKuaishouLogin() {
  if (loginPending) {
    if (loginWindow && !loginWindow.isDestroyed()) loginWindow.focus();
    return loginPending;
  }

  kuaishouSession = session.fromPartition('persist:subradar-kuaishou');
  loginCompleted = false;
  loginPending = new Promise((resolve) => {
    loginResolve = resolve;
  });

  loginWindow = new BrowserWindow({
    width: 1040,
    height: 820,
    minWidth: 820,
    minHeight: 640,
    parent: mainWindow || undefined,
    title: '快手登录 - 扫码后自动读取 Cookie',
    icon: appIcon(),
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'kuaishou-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      session: kuaishouSession,
    },
  });
  loginWindow.setMenuBarVisibility(false);
  loginWindow.webContents.setUserAgent(USER_AGENT);
  loginWindow.loadURL('https://www.kuaishou.com/');

  loginWindow.webContents.on('did-finish-load', () => {
    const script = `(function () {
      if (document.getElementById('subradar-cookie-btn')) return;
      const button = document.createElement('button');
      button.id = 'subradar-cookie-btn';
      button.textContent = '我已登录，读取 Cookie';
      button.style.cssText = 'position:fixed;z-index:2147483647;right:18px;bottom:18px;padding:12px 18px;border:0;border-radius:10px;background:#101828;color:#fff;font:14px "Microsoft YaHei",sans-serif;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.35)';
      button.onclick = async function () {
        button.disabled = true;
        button.textContent = '正在读取…';
        try {
          const cookie = await window.subradarLogin.read();
          if (!cookie) {
            button.disabled = false;
            button.textContent = '还没有读到 Cookie，请先扫码登录';
          }
        } catch (err) {
          button.disabled = false;
          button.textContent = '读取失败，请重试';
        }
      };
      document.body.appendChild(button);
    })();`;
    loginWindow.webContents.executeJavaScript(script).catch(() => {});
  });

  loginWindow.on('closed', () => {
    if (!loginCompleted) {
      settleLogin(null);
    }
    loginWindow = null;
  });

  loginPoll = setInterval(async () => {
    if (!loginWindow || loginWindow.isDestroyed()) return;
    try {
      const result = await readKuaishouCookies();
      if (result.hasSession) settleLogin(result.cookie);
    } catch {
      /* ignore */
    }
  }, 1200);

  return loginPending;
}

ipcMain.handle('kuaishou-login', async () => openKuaishouLogin());
ipcMain.handle('kuaishou-read-now', async () => {
  const result = await readKuaishouCookies();
  if (result.cookie) settleLogin(result.cookie);
  return result.cookie || null;
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);
    try {
      await startServer();
      createMainWindow();
    } catch (error) {
      dialog.showErrorBox('订阅雷达启动失败', String(error && error.stack ? error.stack : error));
      app.quit();
    }
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
