import fs from 'node:fs';
import path from 'node:path';

const MAX_HISTORY = 12000;
const MIN_INTERVAL = 0.1;
const MAX_INTERVAL = 3600;

export class Store {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.file = path.join(dataDir, 'db.json');
    fs.mkdirSync(dataDir, { recursive: true });
    this.data = this.load();
    // 把旧版本迁移结果写回磁盘
    try {
      this.save();
    } catch (err) {
      console.error(`[store] 迁移保存失败：${err.message}`);
    }
  }

  load() {
    const fallback = {
      version: 1,
      settings: { interval: 30 },
      accounts: [],
    };
    if (!fs.existsSync(this.file)) return fallback;
    try {
      const parsed = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      const data = {
        version: 1,
        settings: {
          interval: clampInterval(parsed?.settings?.interval),
        },
        accounts: Array.isArray(parsed?.accounts) ? parsed.accounts.map(normalizeAccount).filter(Boolean) : [],
      };
      return data;
    } catch (err) {
      const backup = `${this.file}.corrupt-${Date.now()}`;
      try {
        fs.copyFileSync(this.file, backup);
      } catch {
        /* ignore */
      }
      console.error(`[store] 数据文件损坏，已备份到 ${backup}：${err.message}`);
      return fallback;
    }
  }

  save() {
    const json = JSON.stringify(this.data, null, 2);
    const tmp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, json, 'utf8');
    try {
      fs.renameSync(tmp, this.file);
    } catch {
      // Windows 上目标存在时 rename 可能失败
      fs.rmSync(this.file, { force: true });
      fs.renameSync(tmp, this.file);
    }
  }

  get accounts() {
    return this.data.accounts;
  }

  get settings() {
    return this.data.settings;
  }

  setInterval(seconds) {
    this.data.settings.interval = clampInterval(seconds);
    return this.data.settings.interval;
  }

  findById(id) {
    return this.data.accounts.find((a) => a.id === id) || null;
  }

  add(account) {
    this.data.accounts.push(account);
    return account;
  }

  remove(id) {
    const index = this.data.accounts.findIndex((a) => a.id === id);
    if (index === -1) return null;
    const [removed] = this.data.accounts.splice(index, 1);
    return removed;
  }

  has(platform, identifier) {
    return this.data.accounts.some((a) => a.platform === platform && a.identifier === identifier);
  }
}

function clampInterval(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 30;
  return Math.min(MAX_INTERVAL, Math.max(MIN_INTERVAL, Math.round(n * 10) / 10));
}

function optionalNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizeAccount(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const platform = raw.platform;
  if (!['bilibili', 'douyin', 'kuaishou'].includes(platform)) return null;
  const identifier = String(raw.identifier || '').trim();
  if (!identifier) return null;

  const history = Array.isArray(raw.history)
    ? raw.history
        .map((p) => ({ t: Number(p?.t), v: Number(p?.v) }))
        .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v) && p.t > 0)
        .sort((a, b) => a.t - b.t)
    : [];

  let status = typeof raw.status === 'string' ? raw.status : 'pending';
  let statusMessage = typeof raw.statusMessage === 'string' ? raw.statusMessage : '';
  if (platform === 'kuaishou' && (raw.manual || status === 'manual')) {
    status = raw.cookie ? 'pending' : 'auth';
    statusMessage = raw.cookie ? '' : '需要快手 Cookie 才能自动同步';
  }

  return {
    id: String(raw.id || cryptoRandomId()),
    platform,
    identifier,
    input: String(raw.input || ''),
    name: String(raw.name || ''),
    alias: String(raw.alias || ''),
    avatar: String(raw.avatar || ''),
    handle: String(raw.handle || ''),
    profileUrl: String(raw.profileUrl || ''),
    followers: optionalNumber(raw.followers),
    prevFollowers: optionalNumber(raw.prevFollowers),
    metrics: raw.metrics && typeof raw.metrics === 'object' ? raw.metrics : {},
    cookie: typeof raw.cookie === 'string' ? raw.cookie : '',
    status,
    statusMessage,
    addedAt: Number(raw.addedAt) || Date.now(),
    lastUpdated: Number(raw.lastUpdated) || 0,
    lastAttempt: Number(raw.lastAttempt) || 0,
    history: history.slice(-MAX_HISTORY),
  };
}

function cryptoRandomId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
