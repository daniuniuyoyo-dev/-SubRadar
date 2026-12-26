import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Store } from './lib/store.mjs';
import { AdapterError } from './lib/net.mjs';
import { PLATFORMS, detectPlatform, fetchProfile, isPlatform, parseAccountInput } from './lib/platforms.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = process.env.SUBRADAR_DATA ? path.resolve(process.env.SUBRADAR_DATA) : path.join(__dirname, 'data');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 4317;
const MAX_HISTORY = 12000;
const HISTORY_MIN_GAP = 2 * 60 * 1000;
const HISTORY_MAX_GAP = 10 * 60 * 1000;
const VERSION = '2.6.0';

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const store = new Store(DATA_DIR);
const sseClients = new Set();
const inflight = new Map();
let refreshTimer = null;
let nextRefreshAt = 0;
let cycleRunning = false;
let cycleQueued = false;
let lastCycleAt = 0;
let saveTimer = null;
let shuttingDown = false;

/* ------------------------------------------------------------------ */
/* 实时推送                                                            */
/* ------------------------------------------------------------------ */

function broadcast(event, data) {
  if (!sseClients.size) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function setupSse(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 3000\n\n');
  res.write(`event: state\ndata: ${JSON.stringify(statePayload())}\n\n`);
  sseClients.add(res);
  const ping = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      /* ignore */
    }
  }, 25000);
  req.on('close', () => {
    clearInterval(ping);
    sseClients.delete(res);
  });
}

/* ------------------------------------------------------------------ */
/* 数据序列化                                                          */
/* ------------------------------------------------------------------ */

function serializeAccount(account, options = {}) {
  const now = Date.now();
  const history = options.historyLimit ? account.history.slice(-options.historyLimit) : account.history;
  const first = account.history[0] || null;
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const ref = account.history.find((p) => p.t >= dayAgo) || first;
  const hasCount = Number.isFinite(account.followers);
  return {
    id: account.id,
    platform: account.platform,
    identifier: account.identifier,
    name: account.name || PLATFORMS[account.platform]?.name || '未命名账号',
    alias: account.alias || '',
    avatar: account.avatar || '',
    handle: account.handle || '',
    profileUrl: account.profileUrl || '',
    followers: hasCount ? account.followers : null,
    prevFollowers: Number.isFinite(account.prevFollowers) ? account.prevFollowers : null,
    delta24h: hasCount && ref ? account.followers - ref.v : null,
    deltaTotal: hasCount && first ? account.followers - first.v : null,
    history: history.map((p) => ({ t: p.t, v: p.v })),
    metrics: account.metrics || {},
    status: account.status || 'pending',
    statusMessage: account.statusMessage || '',
    hasCookie: Boolean(account.cookie),
    addedAt: account.addedAt,
    lastUpdated: account.lastUpdated || 0,
    lastAttempt: account.lastAttempt || 0,
    trackedForMs: now - account.addedAt,
  };
}

function statePayload() {
  return {
    version: VERSION,
    serverTime: Date.now(),
    nextRefreshAt,
    interval: store.settings.interval,
    accounts: store.accounts.map(serializeAccount),
    cycleRunning,
    lastCycleAt,
  };
}

/* ------------------------------------------------------------------ */
/* 刷新引擎                                                            */
/* ------------------------------------------------------------------ */

function touchSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      store.save();
    } catch (err) {
      console.error('[store] 保存失败：', err.message);
    }
  }, 400);
}

async function refreshOne(account) {
  if (inflight.has(account.id)) return inflight.get(account.id);
  const task = (async () => {
    account.lastAttempt = Date.now();
    try {
      const previousFollowers = account.followers;
      const previousStatus = account.status;
      const info = await fetchProfile(account.platform, account.identifier, { cookie: account.cookie });
      if (!store.findById(account.id)) return account;
      const now = Date.now();
      account.prevFollowers = account.followers;
      account.followers = info.followers;
      if (info.name) account.name = info.name;
      if (info.avatar) account.avatar = info.avatar;
      if (info.handle) account.handle = info.handle;
      if (info.profileUrl) account.profileUrl = info.profileUrl;
      if (info.metrics) account.metrics = info.metrics;
      account.status = 'ok';
      account.statusMessage = '';
      account.lastUpdated = now;

      const last = account.history[account.history.length - 1];
      if (
        !last ||
        now - last.t >= HISTORY_MAX_GAP ||
        (last.v !== info.followers && now - last.t >= HISTORY_MIN_GAP)
      ) {
        account.history.push({ t: now, v: info.followers });
        if (account.history.length > MAX_HISTORY) {
          account.history.splice(0, account.history.length - MAX_HISTORY);
        }
      }
      touchSave();
      if (
        previousFollowers !== account.followers ||
        previousStatus !== 'ok' ||
        now - (account.lastBroadcast || 0) >= 1000
      ) {
        account.lastBroadcast = now;
        broadcast('account', serializeAccount(account, { historyLimit: 200 }));
      }
      return account;
    } catch (err) {
      const e = err instanceof AdapterError ? err : new AdapterError('error', err?.message || '未知错误');
      if (!store.findById(account.id)) return account;
      const now = Date.now();
      const statusChanged = account.status !== (e.code || 'error');
      account.status = e.code || 'error';
      account.statusMessage = e.message;
      touchSave();
      if (statusChanged || now - (account.lastBroadcast || 0) >= 1000) {
        account.lastBroadcast = now;
        broadcast('account', serializeAccount(account, { historyLimit: 200 }));
      }
      return account;
    }
  })();
  inflight.set(account.id, task);
  try {
    return await task;
  } finally {
    inflight.delete(account.id);
  }
}

function scheduleNext(delay = store.settings.interval * 1000) {
  clearTimeout(refreshTimer);
  if (shuttingDown) return;
  const interval = Number(store.settings.interval);
  nextRefreshAt = Date.now() + delay;

  if (interval <= 1) {
    refreshTimer = setTimeout(() => {
      for (const account of [...store.accounts]) {
        refreshOne(account);
      }
      lastCycleAt = Date.now();
      scheduleNext(interval * 1000);
    }, Math.max(50, delay));
    return;
  }

  refreshTimer = setTimeout(() => {
    runCycle('auto');
  }, delay);
  broadcast('schedule', { nextRefreshAt, interval });
}

async function runCycle(reason = 'auto') {
  if (cycleRunning) {
    cycleQueued = true;
    return;
  }
  cycleRunning = true;
  cycleQueued = false;
  clearTimeout(refreshTimer);
  broadcast('cycle', { phase: 'start', reason, at: Date.now() });
  try {
    const accounts = [...store.accounts];
    for (const account of accounts) {
      if (shuttingDown) break;
      await refreshOne(account);
      if (accounts.length > 1) await sleep(220 + Math.random() * 320);
    }
  } finally {
    cycleRunning = false;
    lastCycleAt = Date.now();
    broadcast('cycle', { phase: 'end', reason, at: lastCycleAt });
    scheduleNext();
    if (cycleQueued) {
      cycleQueued = false;
      runCycle('queued');
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ------------------------------------------------------------------ */
/* HTTP 工具                                                           */
/* ------------------------------------------------------------------ */

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function sendError(res, err) {
  let status = 500;
  let code = 'internal';
  if (err instanceof HttpError) {
    status = err.status;
    code = err.code;
  } else if (err instanceof AdapterError) {
    status = err.code === 'invalid' ? 400 : err.code === 'not_found' ? 404 : 502;
    code = err.code;
  }
  if (status >= 500) console.error('[api]', err);
  sendJson(res, status, { error: err.message || '服务器错误', code });
}

async function readJson(req, limit = 128 * 1024) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'too_large', '请求内容过大');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!parsed || typeof parsed !== 'object') throw new Error('not object');
    return parsed;
  } catch {
    throw new HttpError(400, 'bad_json', '请求格式错误');
  }
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

async function handleApi(req, res, url) {
  const { pathname } = url;
  const method = req.method || 'GET';

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, version: VERSION, uptime: process.uptime() });
  }

  if (pathname === '/api/state' && method === 'GET') {
    return sendJson(res, 200, statePayload());
  }

  if (pathname === '/api/stream' && method === 'GET') {
    return setupSse(req, res);
  }

  if (pathname === '/api/accounts' && method === 'POST') {
    const body = await readJson(req);
    const input = String(body.input || '').trim();
    if (!input) throw new HttpError(400, 'invalid', '请先粘贴账号主页链接或 ID');
    const platform = body.platform ? String(body.platform) : detectPlatform(input);
    if (!isPlatform(platform)) {
      throw new HttpError(400, 'invalid', '无法识别平台，请手动选择 B站 / 抖音 / 快手');
    }
    const alias = String(body.alias || '').trim().slice(0, 40);
    const cookie = String(body.cookie || '').trim().slice(0, 8000);

    const parsed = await parseAccountInput(platform, input);
    if (store.has(platform, parsed.identifier)) {
      throw new HttpError(409, 'duplicate', '这个账号已经绑定过了');
    }

    if (platform === 'kuaishou' && !cookie) {
      throw new HttpError(400, 'invalid', '快手需要 Cookie，请先点击“扫码登录”自动获取');
    }

    let info = null;
    let fetchError = null;
    try {
      info = await fetchProfile(platform, parsed.identifier, { cookie });
    } catch (err) {
      fetchError = err instanceof AdapterError ? err : new AdapterError('error', err?.message || '读取账号失败');
    }

    const canAddWithoutData =
      platform === 'kuaishou' && Boolean(cookie) && ['auth', 'upstream', 'network'].includes(fetchError?.code);
    if (fetchError && !canAddWithoutData) {
      const status =
        fetchError.code === 'not_found'
          ? 404
          : fetchError.code === 'rate_limited'
            ? 429
            : fetchError.code === 'network' || fetchError.code === 'upstream'
              ? 502
              : 400;
      throw new HttpError(status, fetchError.code, fetchError.message);
    }

    const now = Date.now();
    const account = {
      id: crypto.randomUUID(),
      platform,
      identifier: parsed.identifier,
      input,
      name: info?.name || parsed.fallbackName,
      alias,
      avatar: info?.avatar || '',
      handle: info?.handle || '',
      profileUrl: info?.profileUrl || parsed.profileUrl,
      followers: info ? info.followers : null,
      prevFollowers: null,
      metrics: info?.metrics || {},
      cookie,
      status: info ? 'ok' : fetchError?.code || 'pending',
      statusMessage: info ? '' : fetchError?.message || '',
      addedAt: now,
      lastUpdated: info ? now : 0,
      lastAttempt: now,
      history: info ? [{ t: now, v: info.followers }] : [],
    };
    store.add(account);
    store.save();
    const serialized = serializeAccount(account);
    broadcast('account', serialized);
    return sendJson(res, 201, { account: serialized });
  }

  const accountMatch = pathname.match(/^\/api\/accounts\/([a-zA-Z0-9-]+)$/);
  if (accountMatch) {
    const account = store.findById(accountMatch[1]);
    if (!account) throw new HttpError(404, 'not_found', '账号不存在');
    if (method === 'DELETE') {
      store.remove(account.id);
      store.save();
      broadcast('account-removed', { id: account.id });
      return sendJson(res, 200, { ok: true });
    }
    if (method === 'PATCH') {
      const body = await readJson(req);
      if (body.alias !== undefined) account.alias = String(body.alias || '').trim().slice(0, 40);
      let cookieChanged = false;
      if (body.clearCookie === true) {
        cookieChanged = Boolean(account.cookie);
        account.cookie = '';
      } else if (body.cookie !== undefined) {
        const next = String(body.cookie || '').trim().slice(0, 8000);
        cookieChanged = next !== account.cookie && next !== '';
        if (next) account.cookie = next;
      }
      if (cookieChanged) {
        if (account.cookie) {
          account.status = 'pending';
          account.statusMessage = '';
        } else {
          account.status = 'auth';
          account.statusMessage = '需要快手 Cookie 才能自动同步';
        }
      }
      store.save();
      broadcast('account', serializeAccount(account));
      if (cookieChanged) refreshOne(account);
      return sendJson(res, 200, { account: serializeAccount(account) });
    }
    if (method === 'GET') {
      return sendJson(res, 200, { account: serializeAccount(account) });
    }
  }

  const refreshMatch = pathname.match(/^\/api\/accounts\/([a-zA-Z0-9-]+)\/refresh$/);
  if (refreshMatch && method === 'POST') {
    const account = store.findById(refreshMatch[1]);
    if (!account) throw new HttpError(404, 'not_found', '账号不存在');
    const updated = await refreshOne(account);
    return sendJson(res, 200, { account: serializeAccount(updated) });
  }

  if (pathname === '/api/refresh' && method === 'POST') {
    if (cycleRunning) {
      cycleQueued = true;
      return sendJson(res, 202, { ok: true, running: true });
    }
    runCycle('manual');
    return sendJson(res, 202, { ok: true, running: false });
  }

  if (pathname === '/api/settings' && method === 'PATCH') {
    const body = await readJson(req);
    if (body.interval !== undefined) {
      store.setInterval(body.interval);
      store.save();
      scheduleNext();
      broadcast('settings', { interval: store.settings.interval, nextRefreshAt });
    }
    return sendJson(res, 200, { settings: store.settings, nextRefreshAt });
  }

  if (pathname === '/api/export' && method === 'GET') {
    const format = (url.searchParams.get('format') || 'csv').toLowerCase();
    if (format === 'json') {
      return sendJson(res, 200, statePayload());
    }
    const rows = [
      ['平台', '昵称', '备注', '账号标识', '粉丝数', '24小时净增', '状态', '最后更新', '主页'],
      ...store.accounts.map((a) => {
        const s = serializeAccount(a);
        return [
          PLATFORMS[a.platform]?.name || a.platform,
          s.name,
          s.alias,
          a.identifier,
          s.followers ?? '',
          s.delta24h ?? '',
          s.status,
          s.lastUpdated ? new Date(s.lastUpdated).toLocaleString('zh-CN', { hour12: false }) : '',
          s.profileUrl,
        ];
      }),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="subradar-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    });
    return res.end(csv);
  }

  throw new HttpError(404, 'not_found', '接口不存在');
}

function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/* ------------------------------------------------------------------ */
/* 静态文件                                                            */
/* ------------------------------------------------------------------ */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};

function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    throw new HttpError(405, 'method_not_allowed', '不支持的请求方法');
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    throw new HttpError(400, 'bad_path', '路径格式错误');
  }
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    throw new HttpError(403, 'forbidden', '禁止访问');
  }
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    throw new HttpError(404, 'not_found', '页面不存在');
  }
  if (!stat.isFile()) throw new HttpError(404, 'not_found', '页面不存在');

  const ext = path.extname(filePath).toLowerCase();
  const body = fs.readFileSync(filePath);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  };
  if (ext === '.html') headers['Clear-Site-Data'] = '"cache"';
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

/* ------------------------------------------------------------------ */
/* 启动                                                                */
/* ------------------------------------------------------------------ */

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      serveStatic(req, res, url);
    }
  } catch (err) {
    if (res.headersSent) {
      try {
        res.end();
      } catch {
        /* ignore */
      }
      return;
    }
    sendError(res, err);
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，请关闭占用程序，或设置环境变量 PORT 使用其他端口。`);
  } else {
    console.error('[server]', err);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  订阅雷达 SubRadar 已启动');
  console.log(`  → http://${HOST}:${PORT}`);
  console.log(`  数据保存在 ${path.join(DATA_DIR, 'db.json')}`);
  console.log('');
  if (store.accounts.length) {
    setTimeout(() => runCycle('boot'), 700);
  } else {
    scheduleNext();
  }
});

function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  clearTimeout(refreshTimer);
  clearTimeout(saveTimer);
  try {
    store.save();
  } catch (err) {
    console.error('[store] 退出保存失败：', err.message);
  }
  for (const res of sseClients) {
    try {
      res.end();
    } catch {
      /* ignore */
    }
  }
  sseClients.clear();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
