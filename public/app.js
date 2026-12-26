const PLATFORMS = {
  bilibili: { name: 'B站', color: '#fb7299', cls: 'bilibili' },
  douyin: { name: '抖音', color: '#25f4ee', cls: 'douyin' },
  kuaishou: { name: '快手', color: '#ff7a1a', cls: 'kuaishou' },
};

const PLATFORM_ICONS = {
  bilibili: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path fill="#FB7299" d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z"/>
  </svg>`,
  douyin: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path fill="#25F4EE" transform="translate(-0.4 -0.3)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    <path fill="#FE2C55" transform="translate(0.4 0.3)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
    <path fill="#0B1020" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
  </svg>`,
  kuaishou: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path fill="#FF4906" d="M18.315 12.264c2.33 0 4.218 1.88 4.218 4.2V19.8c0 2.32-1.888 4.2-4.218 4.2h-6.202a4.218 4.218 0 0 1-4.023-2.938l-3.676 1.833a2.04 2.04 0 0 1-2.731-.903 2.015 2.015 0 0 1-.216-.907v-5.94a2.03 2.03 0 0 1 2.035-2.024 2.044 2.044 0 0 1 .919.218l3.673 1.85a4.218 4.218 0 0 1 4.02-2.925zm-.062 2.162h-6.078c-1.153 0-2.09.921-2.108 2.065v3.247c0 1.148.925 2.081 2.073 2.1h6.113c1.153 0 2.09-.922 2.109-2.065v-3.247a2.104 2.104 0 0 0-2.074-2.1zM4.18 15.72a.554.554 0 0 0-.555.542v3.734a.556.556 0 0 0 .798.496l.01-.004 3.463-1.756V17.51l-3.467-1.73a.557.557 0 0 0-.249-.06zM9.28 0a5.667 5.667 0 0 1 4.98 2.965 4.921 4.921 0 0 1 3.36-1.317c2.714 0 4.913 2.177 4.913 4.863 0 2.686-2.2 4.863-4.912 4.863a4.921 4.921 0 0 1-3.996-2.034 5.651 5.651 0 0 1-4.345 2.034c-3.131 0-5.67-2.546-5.67-5.687C3.61 2.546 6.149 0 9.28 0Zm8.34 3.926c-1.441 0-2.61 1.157-2.61 2.585s1.169 2.585 2.61 2.585c1.443 0 2.612-1.157 2.612-2.585s-1.169-2.585-2.611-2.585zM9.28 2.287a3.395 3.395 0 0 0-3.39 3.4c0 1.877 1.518 3.4 3.39 3.4a3.395 3.395 0 0 0 3.39-3.4c0-1.878-1.518-3.4-3.39-3.4z"/>
  </svg>`,
};

const STATUS = {
  ok: { label: '实时', cls: 'ok' },
  pending: { label: '等待同步', cls: 'pending' },
  auth: { label: '需要 Cookie', cls: 'auth' },
  not_found: { label: '账号失效', cls: 'error' },
  rate_limited: { label: '稍后重试', cls: 'warn' },
  network: { label: '网络异常', cls: 'error' },
  upstream: { label: '同步失败', cls: 'error' },
  error: { label: '同步失败', cls: 'error' },
};

const CLIENT_VERSION = '2.6.0';

const state = {
  loaded: false,
  accounts: [],
  interval: 30,
  nextRefreshAt: 0,
  timeOffset: 0,
  cycleRunning: false,
  lastCycleAt: 0,
  platform: readPlatform(),
  platformInitialized: false,
  addPlatform: 'bilibili',
  editId: null,
  detailId: null,
  range: '7d',
  counterRoller: null,
  connected: false,
  lastEventAt: 0,
  es: null,
};

const $ = (id) => document.getElementById(id);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const dom = {
  platformMark: $('platformMark'),
  platformSwitch: $('platformSwitch'),
  counterNumber: $('counterNumber'),
  counterSub: $('counterSub'),
  counterStatus: $('counterStatus'),
  counterStatusText: $('counterStatusText'),
  footHint: $('footHint'),
  settingsBtn: $('settingsBtn'),
  bindBtn: $('bindBtn'),

  settingsModal: $('settingsModal'),
  settingsIntervals: $('settingsIntervals'),
  settingsIntervalLabel: $('settingsIntervalLabel'),
  intervalWarning: $('intervalWarning'),
  settingsAdd: $('settingsAdd'),
  accountList: $('accountList'),

  addModal: $('addModal'),
  addForm: $('addForm'),
  addSubmit: $('addSubmit'),
  addError: $('addError'),
  platformTabs: $('platformTabs'),
  accountInput: $('accountInput'),
  aliasInput: $('aliasInput'),
  cookieDetails: $('cookieDetails'),
  cookieInput: $('cookieInput'),
  cookieSummary: $('cookieSummary'),
  cookieHelp: $('cookieHelp'),
  cookieGuide: $('cookieGuide'),
  autoCookieBtn: $('autoCookieBtn'),
  autoCookieStatus: $('autoCookieStatus'),
  inputHint: $('inputHint'),

  editModal: $('editModal'),
  editForm: $('editForm'),
  editSubmit: $('editSubmit'),
  editError: $('editError'),
  editAccountLine: $('editAccountLine'),
  editAlias: $('editAlias'),
  editCookie: $('editCookie'),
  editCookieDetails: $('editCookieDetails'),
  editCookieHelp: $('editCookieHelp'),
  editCookieGuide: $('editCookieGuide'),
  editAutoCookieBtn: $('editAutoCookieBtn'),
  editAutoCookieStatus: $('editAutoCookieStatus'),
  clearCookieRow: $('clearCookieRow'),
  clearCookie: $('clearCookie'),

  detailModal: $('detailModal'),
  detailIdentity: $('detailIdentity'),
  detailStats: $('detailStats'),
  detailChart: $('detailChart'),
  detailMetrics: $('detailMetrics'),
  detailProfile: $('detailProfile'),
  detailRefresh: $('detailRefresh'),
  detailEdit: $('detailEdit'),
  detailDelete: $('detailDelete'),
  rangeTabs: $('rangeTabs'),
  chartNote: $('chartNote'),

  toasts: $('toasts'),
};

let lastFocused = null;
let renderTimer = null;

/* ------------------------------------------------------------------ */
/* 工具函数                                                            */
/* ------------------------------------------------------------------ */

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function exact(value) {
  if (value === null || value === undefined || value === '') return '—';
  return Number.isFinite(Number(value)) ? Number(value).toLocaleString('zh-CN') : '—';
}

function trimZeros(text) {
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
}

function compact(value) {
  if (value === null || value === undefined || value === '') return '—';
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  const abs = Math.abs(number);
  if (abs >= 1e8) return `${trimZeros((number / 1e8).toFixed(2))}亿`;
  if (abs >= 1e4) return `${trimZeros((number / 1e4).toFixed(2))}万`;
  return number.toLocaleString('zh-CN');
}

function formatDelta(value) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  const number = Number(value);
  const sign = number > 0 ? '+' : number < 0 ? '-' : '';
  const abs = Math.abs(number);
  if (abs >= 1e8) return `${sign}${trimZeros((abs / 1e8).toFixed(2))}亿`;
  if (abs >= 1e4) return `${sign}${trimZeros((abs / 1e4).toFixed(1))}万`;
  return `${sign}${abs.toLocaleString('zh-CN')}`;
}

function deltaClass(value) {
  if (value == null) return '';
  return value > 0 ? 'up' : value < 0 ? 'down' : '';
}

function timeAgo(timestamp) {
  if (!timestamp) return '尚未同步';
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 5) return '刚刚';
  if (seconds < 60) return `${seconds} 秒前`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  return `${Math.floor(hours / 24)} 天前`;
}

function formatClock(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatInterval(seconds) {
  if (seconds >= 3600) return `${Math.round(seconds / 3600)} 小时`;
  if (seconds >= 60) return `${Math.round(seconds / 60)} 分钟`;
  return `${seconds} 秒`;
}

function formatDate(timestamp, mode = 'short') {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (value) => String(value).padStart(2, '0');
  if (mode === 'time') return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (mode === 'full') {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function platformOf(account) {
  return PLATFORMS[account.platform] || { name: account.platform, color: '#888888', cls: '' };
}

function statusOf(account) {
  return STATUS[account.status] || { label: '未知状态', cls: 'error' };
}

function findAccount(id) {
  return state.accounts.find((account) => account.id === id) || null;
}

function serverNow() {
  return Date.now() + state.timeOffset;
}

function readPlatform() {
  try {
    const value = localStorage.getItem('subradar.platform');
    return PLATFORMS[value] ? value : 'bilibili';
  } catch {
    return 'bilibili';
  }
}

function savePlatform(platform) {
  try {
    localStorage.setItem('subradar.platform', platform);
  } catch {
    /* ignore */
  }
}

function mergeHistories(oldHistory, newHistory) {
  if (!Array.isArray(oldHistory) || !oldHistory.length) return Array.isArray(newHistory) ? newHistory : [];
  if (!Array.isArray(newHistory) || !newHistory.length) return oldHistory;
  const map = new Map();
  for (const point of oldHistory) {
    if (point && Number.isFinite(point.t) && Number.isFinite(point.v)) map.set(point.t, point);
  }
  for (const point of newHistory) {
    if (point && Number.isFinite(point.t) && Number.isFinite(point.v)) map.set(point.t, point);
  }
  return [...map.values()].sort((a, b) => a.t - b.t).slice(-12000);
}

/* ------------------------------------------------------------------ */
/* 逐位滚轮数字                                                        */
/* ------------------------------------------------------------------ */

class DigitRoller {
  constructor(element, options = {}) {
    this.el = element;
    this.doc = element.ownerDocument;
    this.duration = options.duration || 680;
    this.value = null;
    this.text = '';
    this.columns = [];
    this.el.classList.add('rn');
    this.el.setAttribute('role', 'text');
  }

  set(value, options = {}) {
    const animate = options.animate !== false;
    const valid = value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
    const text = valid ? Math.round(Number(value)).toLocaleString('zh-CN') : '—';
    if (text === this.text) return;

    const oldText = this.text;
    this.text = text;

    if (!valid) {
      this.el.textContent = '—';
      this.el.setAttribute('aria-label', '暂无数据');
      this.columns = [];
      this.value = null;
      return;
    }

    const oldDigits = oldText.replace(/\D/g, '').length;
    const newDigits = text.replace(/\D/g, '').length;
    if (!this.columns.length || oldDigits !== newDigits) {
      this.build(text, animate && Boolean(oldText) && oldDigits > 0);
    } else {
      this.roll(text, animate, Number(this.value), Number(value));
    }

    this.value = Number(value);
    this.el.setAttribute('aria-label', text);
  }

  build(text, animate) {
    this.el.textContent = '';
    this.columns = [];

    for (const character of text) {
      if (/\d/.test(character)) {
        const digit = Number(character);
        const cell = this.doc.createElement('span');
        cell.className = 'rn-digit';
        cell.setAttribute('aria-hidden', 'true');
        const strip = this.doc.createElement('span');
        strip.className = 'rn-strip';
        for (let index = 0; index < 30; index += 1) {
          const item = this.doc.createElement('span');
          item.textContent = String(index % 10);
          strip.appendChild(item);
        }
        cell.appendChild(strip);
        this.el.appendChild(cell);
        const stripIndex = digit + 10;
        strip.style.transition = 'none';
        strip.style.transform = `translateY(-${stripIndex}em)`;
        this.columns.push({ cell, strip, digit, index: stripIndex, timer: null });
      } else if (character === ',') {
        const comma = this.doc.createElement('span');
        comma.className = 'rn-comma';
        comma.textContent = ',';
        comma.setAttribute('aria-hidden', 'true');
        this.el.appendChild(comma);
      } else if (character === '-') {
        const sign = this.doc.createElement('span');
        sign.className = 'rn-sign';
        sign.textContent = '−';
        sign.setAttribute('aria-hidden', 'true');
        this.el.appendChild(sign);
      }
    }

    void this.el.offsetWidth;
    for (const column of this.columns) column.strip.style.transition = '';

    if (animate) {
      this.el.classList.remove('rn-rebuild');
      void this.el.offsetWidth;
      this.el.classList.add('rn-rebuild');
      setTimeout(() => this.el.classList.remove('rn-rebuild'), this.duration + 80);
    }
  }

  roll(text, animate, oldValue, newValue) {
    const digits = text.replace(/\D/g, '').split('').map(Number);
    const increasing = newValue >= oldValue;

    this.columns.forEach((column, index) => {
      const nextDigit = digits[index];
      if (nextDigit === undefined || nextDigit === column.digit) return;

      let delta;
      if (increasing) delta = (nextDigit - column.digit + 10) % 10;
      else delta = (column.digit - nextDigit + 10) % 10;
      if (delta === 0) return;

      const targetIndex = increasing ? column.index + delta : column.index - delta;
      const strip = column.strip;
      column.digit = nextDigit;

      if (animate) {
        strip.style.transition = '';
        strip.style.transform = `translateY(-${targetIndex}em)`;
        column.index = targetIndex;
        clearTimeout(column.timer);
        column.timer = setTimeout(() => {
          const normalized = nextDigit + 10;
          strip.style.transition = 'none';
          strip.style.transform = `translateY(-${normalized}em)`;
          void strip.offsetHeight;
          strip.style.transition = '';
          column.index = normalized;
        }, this.duration + 60);
      } else {
        const finalIndex = nextDigit + 10;
        strip.style.transition = 'none';
        strip.style.transform = `translateY(-${finalIndex}em)`;
        void strip.offsetHeight;
        strip.style.transition = '';
        column.index = finalIndex;
      }
    });
  }
}

/* ------------------------------------------------------------------ */
/* 事件绑定                                                            */
/* ------------------------------------------------------------------ */

function init() {
  installCookieBridgeListeners();
  bindEvents();
  renderAll();
  connectSse();
  setInterval(tick, 1000);
  setInterval(fallbackSync, 9000);
  setTimeout(fallbackSync, 1200);
}

function bindEvents() {
  dom.platformSwitch.addEventListener('click', (event) => {
    const button = event.target.closest('[data-platform]');
    if (!button) return;
    setPlatform(button.dataset.platform);
  });

  dom.settingsBtn.addEventListener('click', openSettings);
  dom.bindBtn.addEventListener('click', () => openAdd(state.platform));
  dom.settingsAdd.addEventListener('click', () => openAdd(state.platform));

  dom.settingsIntervals.addEventListener('click', (event) => {
    const button = event.target.closest('[data-interval]');
    if (button) changeInterval(Number(button.dataset.interval));
  });

  dom.accountList.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (!action) return;
    const id = action.dataset.id;
    if (action.dataset.action === 'bind') {
      openAdd(state.platform);
      return;
    }
    if (!id) return;
    if (action.dataset.action === 'chart') openDetail(id);
    if (action.dataset.action === 'edit') openEdit(id);
    if (action.dataset.action === 'delete') deleteAccount(id);
  });

  $$('[data-close]').forEach((element) => {
    element.addEventListener('click', () => closeModal(element.dataset.close));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = $$('.modal.open').pop();
    if (open) closeModal(open.id);
  });

  dom.platformTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-platform]');
    if (!button) return;
    setAddPlatform(button.dataset.platform);
    dom.accountInput.focus();
  });

  dom.accountInput.addEventListener('input', () => {
    const detected = detectPlatformClient(dom.accountInput.value);
    if (detected && detected !== state.addPlatform) setAddPlatform(detected);
    updateInputHint(detected);
  });

  dom.addForm.addEventListener('submit', submitAdd);
  dom.editForm.addEventListener('submit', submitEdit);

  dom.clearCookie.addEventListener('change', () => {
    if (dom.clearCookie.checked) dom.editCookie.value = '';
  });

  dom.autoCookieBtn.addEventListener('click', () => requestKuaishouCookie('add'));
  dom.editAutoCookieBtn.addEventListener('click', () => requestKuaishouCookie('edit'));

  dom.rangeTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-range]');
    if (!button) return;
    state.range = button.dataset.range;
    $$('.range-tabs button', dom.rangeTabs).forEach((item) => item.classList.toggle('active', item === button));
    renderDetail();
  });

  dom.detailRefresh.addEventListener('click', async () => {
    if (!state.detailId) return;
    dom.detailRefresh.disabled = true;
    try {
      const { account } = await api(`/api/accounts/${state.detailId}/refresh`, { method: 'POST' });
      upsertAccount(account);
      toast(account.status === 'ok' ? '已刷新到最新数据' : account.statusMessage || '刷新失败', account.status === 'ok' ? 'success' : 'warn');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      dom.detailRefresh.disabled = false;
    }
  });

  dom.detailEdit.addEventListener('click', () => {
    if (!state.detailId) return;
    const id = state.detailId;
    closeModal('detailModal');
    openEdit(id);
  });

  dom.detailDelete.addEventListener('click', () => {
    if (state.detailId) deleteAccount(state.detailId);
  });

  dom.detailProfile.addEventListener('click', (event) => {
    if (dom.detailProfile.getAttribute('href') === '#') event.preventDefault();
  });
}

function setPlatform(platform) {
  if (!PLATFORMS[platform]) return;
  state.platform = platform;
  savePlatform(platform);
  renderCounter();
  renderPlatformSwitch();
}

/* ------------------------------------------------------------------ */
/* SSE / 轮询                                                          */
/* ------------------------------------------------------------------ */

function connectSse() {
  state.connected = false;
  try {
    state.es = new EventSource('/api/stream');
  } catch {
    state.connected = false;
    return;
  }

  const es = state.es;
  es.addEventListener('open', () => {
    state.connected = true;
    state.lastEventAt = Date.now();
    renderCounterStatus();
  });

  es.addEventListener('error', () => {
    state.connected = false;
    renderCounterStatus();
  });

  es.addEventListener('state', (event) => {
    const data = parseEvent(event);
    if (data) applyState(data);
  });

  es.addEventListener('account', (event) => {
    const account = parseEvent(event);
    if (account) {
      state.lastEventAt = Date.now();
      upsertAccount(account);
    }
  });

  es.addEventListener('account-removed', (event) => {
    const data = parseEvent(event);
    if (data) removeAccountLocal(data.id);
  });

  es.addEventListener('settings', (event) => {
    const data = parseEvent(event);
    if (!data) return;
    state.interval = Number(data.interval) || state.interval;
    state.nextRefreshAt = data.nextRefreshAt || state.nextRefreshAt;
    renderIntervals();
    renderFoot();
  });

  es.addEventListener('schedule', (event) => {
    const data = parseEvent(event);
    if (!data) return;
    state.nextRefreshAt = data.nextRefreshAt || 0;
    if (data.interval) state.interval = Number(data.interval) || state.interval;
    renderFoot();
  });

  es.addEventListener('cycle', (event) => {
    const data = parseEvent(event);
    if (!data) return;
    state.lastEventAt = Date.now();
    if (data.phase === 'start') {
      state.cycleRunning = true;
    } else {
      state.cycleRunning = false;
      state.lastCycleAt = data.at || Date.now();
      fallbackSync();
    }
    renderCounterStatus();
    renderFoot();
  });
}

function parseEvent(event) {
  try {
    return JSON.parse(event.data);
  } catch {
    return null;
  }
}

async function fallbackSync() {
  if (state.connected && Date.now() - state.lastEventAt < 12000) return;
  try {
    const data = await api('/api/state');
    applyState(data);
    state.connected = true;
    renderCounterStatus();
  } catch {
    if (!state.connected) renderCounterStatus();
  }
}

function applyState(data) {
  if (!data || !Array.isArray(data.accounts)) return;

  if (data.version && data.version !== CLIENT_VERSION) {
    try {
      const key = `subradar.reload.${data.version}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        location.replace(`/?v=${Date.now()}`);
        return;
      }
    } catch {
      /* ignore */
    }
  }

  state.accounts = data.accounts;
  state.interval = Number(data.interval) || state.interval;
  state.nextRefreshAt = Number(data.nextRefreshAt) || 0;
  state.timeOffset = (Number(data.serverTime) || Date.now()) - Date.now();
  state.cycleRunning = Boolean(data.cycleRunning);
  state.lastCycleAt = Number(data.lastCycleAt) || 0;
  state.lastEventAt = Date.now();

  if (!state.platformInitialized) {
    state.platform = chooseInitialPlatform();
    state.platformInitialized = true;
    savePlatform(state.platform);
  }

  state.loaded = true;
  renderAll();
}

function chooseInitialPlatform() {
  const saved = state.platform;
  if (state.accounts.some((account) => account.platform === saved && account.followers != null)) return saved;
  const first = ['bilibili', 'douyin', 'kuaishou'].find((platform) =>
    state.accounts.some((account) => account.platform === platform && account.followers != null),
  );
  return first || saved || 'bilibili';
}

function upsertAccount(account) {
  if (!account || !account.id) return;
  const index = state.accounts.findIndex((item) => item.id === account.id);
  const existing = index === -1 ? null : state.accounts[index];
  if (existing) {
    account.history = mergeHistories(existing.history, account.history);
    if (!account.metrics || !Object.keys(account.metrics).length) account.metrics = existing.metrics || {};
  }
  if (index === -1) state.accounts.push(account);
  else state.accounts[index] = account;

  if (!state.loaded) {
    state.loaded = true;
  }
  scheduleRender();
}

function scheduleRender() {
  if (renderTimer) return;
  renderTimer = setTimeout(() => {
    renderTimer = null;
    renderAll();
  }, 100);
}

function removeAccountLocal(id) {
  state.accounts = state.accounts.filter((account) => account.id !== id);
  if (state.detailId === id) {
    state.detailId = null;
    closeModal('detailModal');
  }
  if (state.editId === id) {
    state.editId = null;
    closeModal('editModal');
  }
  renderAll();
}

/* ------------------------------------------------------------------ */
/* 主页面                                                              */
/* ------------------------------------------------------------------ */

function renderAll() {
  renderPlatformSwitch();
  renderCounter();
  renderFoot();
  if (dom.settingsModal.classList.contains('open')) {
    renderIntervals();
    renderAccountList();
  }
  if (state.detailId && dom.detailModal.classList.contains('open')) renderDetail();
}

function renderPlatformSwitch() {
  $$('button', dom.platformSwitch).forEach((button) => {
    const active = button.dataset.platform === state.platform;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

function accountsForPlatform(platform) {
  return state.accounts.filter((account) => account.platform === platform);
}

function renderCounter() {
  const platform = PLATFORMS[state.platform] ? state.platform : 'bilibili';
  const meta = PLATFORMS[platform];
  renderPlatformSwitch();
  const all = accountsForPlatform(platform);
  const list = all.filter((account) => account.followers != null);
  const total = list.reduce((sum, account) => sum + account.followers, 0);

  dom.platformMark.innerHTML = PLATFORM_ICONS[platform] || '';
  dom.platformMark.style.setProperty('--acid', meta.color);
  dom.platformMark.setAttribute('aria-label', meta.name);

  if (!state.counterRoller) {
    dom.counterNumber.textContent = '';
    state.counterRoller = new DigitRoller(dom.counterNumber);
  }
  state.counterRoller.set(list.length ? total : null, {
    animate: state.loaded && state.counterRoller.value !== null,
  });

  if (!state.loaded) {
    dom.counterSub.textContent = '正在读取…';
    dom.counterSub.title = '';
  } else if (!all.length) {
    dom.counterSub.textContent = state.accounts.length
      ? `${meta.name} · 还没有绑定这个平台的账号`
      : '还没有绑定账号';
    dom.counterSub.title = '';
  } else if (!list.length) {
    const needsCookie = all.some((account) => account.status === 'auth');
    dom.counterSub.textContent = `${meta.name} · ${needsCookie ? '需要快手 Cookie' : '等待同步'}`;
    dom.counterSub.title = all.length === 1 ? all[0].alias || all[0].name : '';
  } else if (list.length === 1) {
    dom.counterSub.textContent = `${meta.name} · 实时粉丝数`;
    dom.counterSub.title = list[0].alias || list[0].name;
  } else {
    dom.counterSub.textContent = `${meta.name} · ${list.length} 个账号合计`;
    dom.counterSub.title = '';
  }

  renderCounterStatus();
}

function renderCounterStatus() {
  const list = accountsForPlatform(state.platform);
  const withData = list.filter((account) => account.followers != null);
  const latest = Math.max(0, ...list.map((account) => account.lastUpdated || 0));

  let text = '等待同步';
  let className = 'counter-status';

  if (!state.loaded) {
    text = '连接中…';
    className += ' is-busy';
  } else if (!state.connected) {
    text = '连接断开，重试中…';
    className += ' is-offline';
  } else if (!list.length) {
    text = '等待绑定账号';
    className += ' is-offline';
  } else if (state.cycleRunning) {
    text = '正在同步…';
    className += ' is-busy';
  } else if (!withData.length) {
    const needsCookie = list.some((account) => account.status === 'auth');
    text = needsCookie ? '需要快手 Cookie' : '等待同步';
    className += needsCookie ? ' is-offline' : ' is-busy';
  } else {
    text = latest ? `实时 · ${timeAgo(latest)}` : '等待同步';
  }

  dom.counterStatus.className = className;
  dom.counterStatusText.textContent = text;
}

function renderFoot() {
  if (!state.loaded) {
    dom.footHint.textContent = '连接中…';
    return;
  }
  if (state.cycleRunning) {
    dom.footHint.textContent = '正在刷新…';
    return;
  }
  const base = `每 ${formatInterval(state.interval)}刷新`;
  if (Number(state.interval) < 2) {
    dom.footHint.textContent = `${base} · 高频`;
    return;
  }
  if (!state.nextRefreshAt) {
    dom.footHint.textContent = base;
    return;
  }
  const remaining = state.nextRefreshAt - serverNow();
  dom.footHint.textContent = remaining > 0 ? `${base} · ${formatClock(remaining)} 后` : `${base} · 即将刷新`;
}

function tick() {
  renderCounterStatus();
  renderFoot();
  if (dom.settingsModal.classList.contains('open')) renderIntervals();
}

/* ------------------------------------------------------------------ */
/* 设置                                                                */
/* ------------------------------------------------------------------ */

function openSettings() {
  openModal('settingsModal');
  renderIntervals();
  renderAccountList();
}

function renderIntervals() {
  $$('button', dom.settingsIntervals).forEach((button) => {
    button.classList.toggle('active', Number(button.dataset.interval) === Number(state.interval));
  });
  dom.settingsIntervalLabel.textContent = `每 ${formatInterval(state.interval)}`;
  dom.intervalWarning.hidden = Number(state.interval) >= 2;
}

async function changeInterval(seconds) {
  if (!Number.isFinite(seconds)) return;
  const previous = state.interval;
  state.interval = seconds;
  renderIntervals();
  renderFoot();
  try {
    const result = await api('/api/settings', { method: 'PATCH', body: { interval: seconds } });
    state.interval = Number(result.settings?.interval) || seconds;
    state.nextRefreshAt = result.nextRefreshAt || state.nextRefreshAt;
    renderIntervals();
    renderFoot();
  } catch (error) {
    state.interval = previous;
    renderIntervals();
    renderFoot();
    toast(error.message, 'error');
  }
}

function renderAccountList() {
  if (!state.loaded) {
    dom.accountList.innerHTML = '<div class="empty-list">正在读取账号…</div>';
    return;
  }
  if (!state.accounts.length) {
    dom.accountList.innerHTML = `<div class="empty-list">
      <span>还没有绑定账号</span>
      <button type="button" class="mini-btn" data-action="bind">+ 绑定账号</button>
    </div>`;
    return;
  }

  const order = { bilibili: 0, douyin: 1, kuaishou: 2 };
  const accounts = [...state.accounts].sort((a, b) => {
    const platform = (order[a.platform] ?? 9) - (order[b.platform] ?? 9);
    if (platform !== 0) return platform;
    return (b.followers || 0) - (a.followers || 0);
  });

  dom.accountList.innerHTML = accounts
    .map((account) => {
      const meta = platformOf(account);
      const status = statusOf(account);
      const name = account.alias || account.name || '未命名账号';
      return `<div class="account-row" style="--acid:${meta.color}">
        <div class="account-mark">${PLATFORM_ICONS[account.platform] || ''}</div>
        <div class="account-info">
          <div class="account-name"><span>${escapeHtml(name)}</span></div>
          <div class="account-handle">${escapeHtml(meta.name)} · ${escapeHtml(account.handle || account.identifier)} · ${escapeHtml(status.label)}</div>
        </div>
        <div class="account-count">${escapeHtml(exact(account.followers))}<small>粉丝</small></div>
        <div class="account-actions">
          <button type="button" class="mini-icon-btn" data-action="chart" data-id="${escapeHtml(account.id)}" title="查看历史曲线" aria-label="查看历史曲线">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <button type="button" class="mini-icon-btn" data-action="edit" data-id="${escapeHtml(account.id)}" title="编辑账号" aria-label="编辑账号">
            <svg viewBox="0 0 24 24" fill="none"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m13.5 6.5 3 3" stroke="currentColor" stroke-width="1.6"/></svg>
          </button>
          <button type="button" class="mini-icon-btn danger" data-action="delete" data-id="${escapeHtml(account.id)}" title="解除绑定" aria-label="解除绑定">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
      </div>`;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* 绑定 / 编辑 / 删除                                                  */
/* ------------------------------------------------------------------ */

function detectPlatformClient(input) {
  const value = String(input || '').trim();
  if (!value) return null;
  if (/space\.bilibili\.com|bilibili\.com\/space|b23\.tv/i.test(value)) return 'bilibili';
  if (/douyin\.com|iesdouyin\.com|^MS4wLjAB/i.test(value)) return 'douyin';
  if (/kuaishou\.com|gifshow\.com|^3x[a-z0-9]{6,}$/i.test(value)) return 'kuaishou';
  if (/^\d+$/.test(value)) return 'bilibili';
  return null;
}

function hasDesktopCookieBridge() {
  if (window.subradarDesktop && typeof window.subradarDesktop.loginKuaishou === 'function') return true;
  if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {
    return true;
  }
  if (window.parent && window.parent !== window) return true;
  return false;
}

let pendingKuaishouCookie = null;

function resolveKuaishouCookie(cookie) {
  if (!pendingKuaishouCookie) return;
  const pending = pendingKuaishouCookie;
  pendingKuaishouCookie = null;
  clearTimeout(pending.timer);
  pending.resolve(cookie);
}

function rejectKuaishouCookie(message) {
  if (!pendingKuaishouCookie) return;
  const pending = pendingKuaishouCookie;
  pendingKuaishouCookie = null;
  clearTimeout(pending.timer);
  pending.reject(new Error(message || '未获取到快手 Cookie'));
}

function installCookieBridgeListeners() {
  if (window.chrome && window.chrome.webview && typeof window.chrome.webview.addEventListener === 'function') {
    window.chrome.webview.addEventListener('message', (event) => {
      const data = event.data;
      if (typeof data !== 'string') return;
      if (data.startsWith('kuaishou-cookie:')) {
        resolveKuaishouCookie(data.slice('kuaishou-cookie:'.length));
      } else if (data === 'kuaishou-cookie-failed') {
        rejectKuaishouCookie('登录窗口已关闭，未读取到 Cookie');
      }
    });
  }

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'subradar-cookie') {
      resolveKuaishouCookie(String(data.cookie || ''));
    } else if (data.type === 'subradar-cookie-failed') {
      rejectKuaishouCookie(data.message || '未获取到快手 Cookie');
    }
  });
}

async function waitForDesktopCookie(timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (pendingKuaishouCookie) {
        pendingKuaishouCookie = null;
        reject(new Error('等待登录超时，请重试'));
      }
    }, timeoutMs);
    pendingKuaishouCookie = { resolve, reject, timer };
    window.chrome.webview.postMessage('kuaishou-login');
  });
}

function waitForParentCookie(timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (pendingKuaishouCookie) {
        pendingKuaishouCookie = null;
        reject(new Error('等待登录超时，请重试'));
      }
    }, timeoutMs);
    pendingKuaishouCookie = { resolve, reject, timer };
    window.parent.postMessage({ type: 'subradar-login-kuaishou' }, '*');
  });
}

async function requestKuaishouCookie(mode) {
  const button = mode === 'edit' ? dom.editAutoCookieBtn : dom.autoCookieBtn;
  const status = mode === 'edit' ? dom.editAutoCookieStatus : dom.autoCookieStatus;
  const target = mode === 'edit' ? dom.editCookie : dom.cookieInput;

  status.classList.remove('is-error');
  if (!hasDesktopCookieBridge()) {
    status.classList.add('is-error');
    status.textContent = '网页版无法自动读取 Cookie，请按下方步骤手动粘贴。';
    if (mode === 'edit') dom.editCookieGuide.hidden = false;
    else dom.cookieGuide.hidden = false;
    return;
  }

  status.textContent = '请在弹出的登录窗口扫码登录快手…';
  setBusy(button, true);
  try {
    let cookie = '';
    if (window.subradarDesktop && typeof window.subradarDesktop.loginKuaishou === 'function') {
      cookie = await window.subradarDesktop.loginKuaishou();
    } else if (window.chrome && window.chrome.webview) {
      cookie = await waitForDesktopCookie(180000);
    } else {
      cookie = await waitForParentCookie(180000);
    }
    if (!cookie) throw new Error('未获取到快手 Cookie');
    target.value = cookie;
    status.textContent = '已自动填入 Cookie，请继续点绑定/保存。';
    toast('已自动填入快手 Cookie');
  } catch (error) {
    status.classList.add('is-error');
    status.textContent = error.message || '自动获取失败';
    if (mode === 'edit') dom.editCookieGuide.hidden = false;
    else dom.cookieGuide.hidden = false;
  } finally {
    setBusy(button, false);
  }
}

function setAddPlatform(platform) {
  if (!PLATFORMS[platform]) return;
  state.addPlatform = platform;
  $$('button', dom.platformTabs).forEach((button) => button.classList.toggle('active', button.dataset.platform === platform));
  const kuaishou = platform === 'kuaishou';
  dom.cookieDetails.open = kuaishou;
  dom.cookieSummary.textContent = kuaishou ? '快手登录 Cookie（自动同步需要）' : '高级：登录 Cookie（可选）';
  dom.cookieHelp.textContent = kuaishou
    ? '点击上方按钮扫码登录，Cookie 会自动填入；也可以手动粘贴。Cookie 只保存在本机。'
    : 'B站、抖音一般不需要 Cookie。';
  dom.cookieGuide.hidden = !kuaishou || hasDesktopCookieBridge();
  dom.autoCookieBtn.hidden = !kuaishou || !hasDesktopCookieBridge();
  dom.autoCookieStatus.textContent = '';
  dom.autoCookieStatus.classList.remove('is-error');
  dom.accountInput.placeholder =
    platform === 'bilibili'
      ? 'https://space.bilibili.com/2'
      : platform === 'douyin'
        ? 'https://www.douyin.com/user/MS4wLjAB…'
        : 'https://www.kuaishou.com/profile/3x…';
  dom.inputHint.textContent =
    platform === 'bilibili'
      ? '支持空间链接、UID，例如 space.bilibili.com/2'
      : platform === 'douyin'
        ? '支持主页链接、分享链接，或 MS4wLjAB… 开头的 sec_uid'
        : '支持主页链接、作品链接，或 3x… 快手号；自动同步需要快手 Cookie';
  dom.inputHint.classList.remove('detected');
}

function updateInputHint(detected) {
  if (!detected) {
    setAddPlatform(state.addPlatform);
    return;
  }
  dom.inputHint.textContent = `已识别：${PLATFORMS[detected].name}`;
  dom.inputHint.classList.add('detected');
}

function openAdd(platform) {
  dom.addForm.reset();
  dom.addError.textContent = '';
  setAddPlatform(platform || state.platform || 'bilibili');
  openModal('addModal');
  setTimeout(() => dom.accountInput.focus(), 130);
}

async function submitAdd(event) {
  event.preventDefault();
  const input = dom.accountInput.value.trim();
  if (!input) {
    dom.addError.textContent = '请先粘贴账号主页链接或 ID';
    dom.accountInput.focus();
    return;
  }
  dom.addError.textContent = '';
  setBusy(dom.addSubmit, true);
  try {
    const { account } = await api('/api/accounts', {
      method: 'POST',
      body: {
        platform: state.addPlatform,
        input,
        alias: dom.aliasInput.value.trim(),
        cookie: state.addPlatform === 'kuaishou' ? dom.cookieInput.value.trim() : '',
      },
    });
    upsertAccount(account);
    state.platform = account.platform;
    state.platformInitialized = true;
    savePlatform(account.platform);
    closeModal('addModal');
    renderAll();
    toast(`开始追踪「${account.alias || account.name}」`);
    if (account.status === 'auth') {
      toast('快手账号已添加，但需要 Cookie；点设置里账号的铅笔粘贴 Cookie', 'warn');
    }
  } catch (error) {
    dom.addError.textContent = error.message;
  } finally {
    setBusy(dom.addSubmit, false);
  }
}

function openEdit(id) {
  const account = findAccount(id);
  if (!account) return;
  state.editId = id;
  const meta = platformOf(account);
  dom.editAccountLine.innerHTML = `
    <div class="account-mark" style="--acid:${meta.color}">${PLATFORM_ICONS[account.platform] || ''}</div>
    <div>
      <strong>${escapeHtml(account.alias || account.name)}</strong>
      <div>${escapeHtml(meta.name)} · ${escapeHtml(account.handle || account.identifier)}</div>
    </div>`;
  dom.editAlias.value = account.alias || '';
  dom.editCookie.value = '';
  dom.editCookie.placeholder = account.hasCookie
    ? '已保存 Cookie，留空表示不修改'
    : 'Cookie: did=...; kuaishou.server.web_st=...';
  dom.editCookieDetails.open = account.platform === 'kuaishou' || account.status === 'auth';
  dom.editCookieHelp.textContent =
    account.platform === 'kuaishou'
      ? '快手自动同步需要登录 Cookie；B站、抖音一般留空即可。'
      : 'B站、抖音一般不需要 Cookie。';
  dom.editCookieGuide.hidden = account.platform !== 'kuaishou' || hasDesktopCookieBridge();
  dom.editAutoCookieBtn.hidden = account.platform !== 'kuaishou' || !hasDesktopCookieBridge();
  dom.editAutoCookieStatus.textContent = '';
  dom.editAutoCookieStatus.classList.remove('is-error');
  dom.clearCookieRow.hidden = !account.hasCookie;
  dom.clearCookie.checked = false;
  dom.editError.textContent = '';
  openModal('editModal');
  setTimeout(() => dom.editAlias.focus(), 130);
}

async function submitEdit(event) {
  event.preventDefault();
  if (!state.editId) return;
  const account = findAccount(state.editId);
  if (!account) return;
  dom.editError.textContent = '';
  setBusy(dom.editSubmit, true);
  try {
    const payload = { alias: dom.editAlias.value.trim() };
    if (dom.clearCookie.checked) payload.clearCookie = true;
    else if (dom.editCookie.value.trim()) payload.cookie = dom.editCookie.value.trim();
    const { account: updated } = await api(`/api/accounts/${account.id}`, { method: 'PATCH', body: payload });
    upsertAccount(updated);
    closeModal('editModal');
    toast(
      updated.platform === 'kuaishou' && (payload.cookie || payload.clearCookie)
        ? 'Cookie 已保存，正在重新同步'
        : '账号信息已更新',
    );
  } catch (error) {
    dom.editError.textContent = error.message;
  } finally {
    setBusy(dom.editSubmit, false);
  }
}

async function deleteAccount(id) {
  const account = findAccount(id);
  if (!account) return;
  const name = account.alias || account.name;
  if (!window.confirm(`确定解除绑定「${name}」吗？\n\n这个账号的历史记录也会删除。`)) return;
  try {
    await api(`/api/accounts/${id}`, { method: 'DELETE' });
    removeAccountLocal(id);
    toast(`已解除绑定「${name}」`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

/* ------------------------------------------------------------------ */
/* 历史详情                                                            */
/* ------------------------------------------------------------------ */

function openDetail(id) {
  const account = findAccount(id);
  if (!account) return;
  state.detailId = id;
  state.range = '7d';
  openModal('detailModal');
  renderDetail();
}

function renderDetail() {
  const account = findAccount(state.detailId);
  if (!account) {
    closeModal('detailModal');
    return;
  }
  const meta = platformOf(account);
  const status = statusOf(account);
  const name = account.alias || account.name || '未命名账号';

  dom.detailIdentity.innerHTML = `
    <div class="account-mark" style="--acid:${meta.color}">${PLATFORM_ICONS[account.platform] || ''}</div>
    <div style="min-width:0">
      <h2 id="detailName">${escapeHtml(name)}</h2>
      <div class="detail-sub">
        <span class="platform-chip" style="--acid:${meta.color}">${meta.name}</span>
        <span>${escapeHtml(account.handle || account.identifier)}</span>
        <span class="status-chip ${status.cls}"><i></i>${escapeHtml(status.label)}</span>
      </div>
    </div>`;

  const points = rangePoints(account.history, state.range);
  const net = points.length >= 2 ? points[points.length - 1].v - points[0].v : null;
  const peak = points.length ? Math.max(...points.map((point) => point.v)) : null;

  $$('.range-tabs button', dom.rangeTabs).forEach((button) => {
    button.classList.toggle('active', button.dataset.range === state.range);
  });

  dom.detailStats.innerHTML = `
    <div class="detail-stat"><span>当前粉丝</span><strong title="${escapeHtml(exact(account.followers))}">${escapeHtml(exact(account.followers))}</strong></div>
    <div class="detail-stat"><span>${rangeLabel(state.range)}净增</span><strong class="${deltaClass(net)}">${formatDelta(net)}</strong></div>
    <div class="detail-stat"><span>区间峰值</span><strong>${peak == null ? '—' : escapeHtml(exact(peak))}</strong></div>
    <div class="detail-stat"><span>数据点</span><strong>${points.length}</strong></div>`;

  dom.chartNote.textContent = `${rangeLabel(state.range)} · ${points.length} 个数据点`;
  const chart = buildBigChart(points, account);
  dom.detailChart.innerHTML = chart.html;
  if (chart.layout) attachChartHover(chart.layout.data, chart.layout);

  const metricLabels = { following: '关注', likes: '获赞', works: '作品' };
  const metrics = Object.entries(account.metrics || {})
    .filter(([key, value]) => metricLabels[key] && value != null)
    .map(([key, value]) => `<span class="metric-pill">${metricLabels[key]} <b>${escapeHtml(compact(value))}</b></span>`);
  dom.detailMetrics.innerHTML = metrics.join('') || '<span class="metric-pill">暂无更多公开数据</span>';

  dom.detailProfile.href = /^https?:\/\//i.test(account.profileUrl || '') ? account.profileUrl : '#';
  dom.detailProfile.style.display = account.profileUrl ? '' : 'none';
  dom.detailRefresh.style.display = '';
}

function rangePoints(history, range) {
  if (!Array.isArray(history) || !history.length) return [];
  if (range === 'all') return history.slice();
  const span = range === '24h' ? 86400000 : range === '7d' ? 7 * 86400000 : 30 * 86400000;
  const cutoff = serverNow() - span;
  let index = history.findIndex((point) => point.t >= cutoff);
  if (index === -1) return history.slice(-1);
  if (index > 0) index -= 1;
  return history.slice(index);
}

function rangeLabel(range) {
  return { '24h': '最近 24 小时', '7d': '最近 7 天', '30d': '最近 30 天', all: '全部记录' }[range] || '最近 7 天';
}

function chartLayout(points) {
  let data = points;
  if (data.length > 220) {
    const step = Math.ceil(data.length / 220);
    const reduced = data.filter((_, index) => index % step === 0);
    if (reduced[reduced.length - 1] !== data[data.length - 1]) reduced.push(data[data.length - 1]);
    data = reduced;
  }
  const W = Math.max(300, dom.detailChart.clientWidth || 720);
  const H = Math.max(190, dom.detailChart.clientHeight || 300);
  const padL = W < 440 ? 56 : 52;
  const padR = W < 440 ? 10 : 16;
  const padT = 16;
  const padB = 26;
  const values = data.map((point) => point.v);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  min -= span * 0.08;
  max += span * 0.08;
  return {
    data,
    W,
    H,
    padL,
    padR,
    padT,
    padB,
    min,
    max,
    x: (index) => padL + (index * (W - padL - padR)) / Math.max(1, data.length - 1),
    y: (value) => padT + ((max - value) / (max - min)) * (H - padT - padB),
  };
}

function buildBigChart(points, account) {
  if (!points || points.length < 2) {
    return {
      html: `<div class="chart-empty">
        <strong>还没有足够的数据</strong>
        <span>保持页面运行，几分钟后就能看到粉丝曲线</span>
      </div>`,
      layout: null,
    };
  }

  const layout = chartLayout(points);
  const { data, W, H, padL, padR, padT, padB, min, max, x, y } = layout;
  const line = data.map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(2)},${y(point.v).toFixed(2)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(2)},${H - padB} L${x(0).toFixed(2)},${H - padB} Z`;
  const color = platformOf(account).color;
  const gradientId = `big-${String(account.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;

  let grid = '';
  for (let index = 0; index < 4; index += 1) {
    const gy = padT + (index * (H - padT - padB)) / 3;
    const value = max - (index * (max - min)) / 3;
    grid += `<line x1="${padL}" y1="${gy.toFixed(2)}" x2="${W - padR}" y2="${gy.toFixed(2)}" stroke="rgba(15,23,42,.07)" stroke-dasharray="3 5"></line>
      <text x="${padL - 8}" y="${(gy + 3).toFixed(2)}" text-anchor="end" fill="rgba(120,130,150,.78)" font-size="9.5" font-family="Inter, sans-serif">${escapeHtml(compact(Math.round(value)))}</text>`;
  }

  const tickIndexes = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
  const spanMs = data[data.length - 1].t - data[0].t;
  const useTime = state.range === '24h' || spanMs < 36 * 3600 * 1000;
  const xLabels = tickIndexes
    .map((index) => {
      const anchor = index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle';
      const label = useTime ? formatDate(data[index].t, 'time') : formatDate(data[index].t, 'short');
      return `<text x="${x(index).toFixed(2)}" y="${H - 8}" text-anchor="${anchor}" fill="rgba(120,130,150,.68)" font-size="9.5" font-family="Inter, sans-serif">${escapeHtml(label)}</text>`;
    })
    .join('');

  const last = data[data.length - 1];
  const html = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="粉丝数历史曲线">
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${color}" stop-opacity=".22"></stop>
        <stop offset="1" stop-color="${color}" stop-opacity="0"></stop>
      </linearGradient>
    </defs>
    ${grid}
    <path d="${area}" fill="url(#${gradientId})"></path>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
    ${xLabels}
    <line class="chart-hover-line" x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="rgba(15,23,42,.22)" stroke-dasharray="3 4" opacity="0"></line>
    <circle class="chart-hover-dot" cx="0" cy="0" r="4" fill="${color}" stroke="#ffffff" stroke-width="1.5" opacity="0"></circle>
    <circle cx="${x(data.length - 1).toFixed(2)}" cy="${y(last.v).toFixed(2)}" r="3" fill="${color}" stroke="#ffffff" stroke-width="1.5"></circle>
  </svg>
  <div class="chart-tip"></div>`;

  return { html, layout };
}

function attachChartHover(points, geo) {
  const svg = dom.detailChart.querySelector('svg');
  const tip = dom.detailChart.querySelector('.chart-tip');
  const line = svg?.querySelector('.chart-hover-line');
  const dot = svg?.querySelector('.chart-hover-dot');
  if (!svg || !tip || !line || !dot) return;

  const onMove = (event) => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const relativeX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const index = Math.round(relativeX * (points.length - 1));
    const point = points[index];
    if (!point) return;
    const px = geo.x(index);
    const py = geo.y(point.v);
    line.setAttribute('x1', px.toFixed(2));
    line.setAttribute('x2', px.toFixed(2));
    line.setAttribute('y1', geo.padT);
    line.setAttribute('y2', geo.H - geo.padB);
    line.setAttribute('opacity', '1');
    dot.setAttribute('cx', px.toFixed(2));
    dot.setAttribute('cy', py.toFixed(2));
    dot.setAttribute('opacity', '1');
    tip.innerHTML = `<span>${escapeHtml(formatDate(point.t, 'full'))}</span><strong>${escapeHtml(exact(point.v))}</strong>`;
    tip.style.left = `${(px / geo.W) * rect.width}px`;
    tip.style.top = `${(py / geo.H) * rect.height}px`;
    tip.classList.add('show');
  };

  const onLeave = () => {
    line.setAttribute('opacity', '0');
    dot.setAttribute('opacity', '0');
    tip.classList.remove('show');
  };

  svg.addEventListener('mousemove', onMove);
  svg.addEventListener('mouseleave', onLeave);
}

/* ------------------------------------------------------------------ */
/* 弹窗 / Toast / API                                                  */
/* ------------------------------------------------------------------ */

function openModal(id) {
  lastFocused = document.activeElement;
  $$('.modal.open').forEach((modal) => closeModal(modal.id, true));
  const modal = $(id);
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setTimeout(() => {
    const focusable = modal.querySelector('input, textarea, button');
    focusable?.focus();
  }, 110);
}

function closeModal(id, keepBodyLock = false) {
  const modal = $(id);
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  if (!keepBodyLock) {
    if (!$$('.modal.open').length) document.body.classList.remove('modal-open');
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
      lastFocused = null;
    }
  }
}

function setBusy(button, busy) {
  button.classList.toggle('is-busy', busy);
  button.disabled = busy;
}

function toast(message, type = 'success') {
  const element = document.createElement('div');
  element.className = `toast ${type}`;
  element.innerHTML = `<i></i><span>${escapeHtml(message)}</span>`;
  dom.toasts.appendChild(element);
  setTimeout(() => {
    element.classList.add('is-leaving');
    setTimeout(() => element.remove(), 200);
  }, 3600);
}

async function api(url, options = {}) {
  const init = { method: options.method || 'GET', headers: {} };
  if (options.body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(options.body);
  }
  const response = await fetch(url, init);
  let data = {};
  try {
    data = await response.json();
  } catch {
    /* ignore */
  }
  if (!response.ok) {
    const error = new Error(data.error || `请求失败（HTTP ${response.status}）`);
    error.code = data.code;
    throw error;
  }
  return data;
}

init();
