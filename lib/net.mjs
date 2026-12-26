export const UA_DESKTOP =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
export const UA_MOBILE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

export class AdapterError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AdapterError';
    this.code = code;
  }
}

const DEFAULT_HEADERS = {
  'User-Agent': UA_DESKTOP,
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.6',
};

export async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const headers = { ...DEFAULT_HEADERS, ...(options.headers || {}) };
  try {
    return await fetch(url, {
      ...options,
      headers,
      redirect: options.redirect || 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new AdapterError('network', '请求超时，请检查网络后重试');
    }
    throw new AdapterError('network', `网络请求失败：${err?.message || '未知错误'}`);
  }
}

export async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const res = await fetchWithTimeout(url, options, timeoutMs);
  const text = await res.text();
  if (!res.ok) {
    if (res.status === 412) throw new AdapterError('rate_limited', '触发平台风控，稍后会自动重试');
    if (res.status === 403) throw new AdapterError('auth', '平台拒绝访问（403），可能需要登录 Cookie');
    if (res.status === 404) throw new AdapterError('not_found', '账号不存在或主页不可访问');
    if (res.status === 429) throw new AdapterError('rate_limited', '请求过于频繁，稍后会自动重试');
    throw new AdapterError('upstream', `上游服务返回 HTTP ${res.status}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new AdapterError('upstream', '上游返回了无法解析的数据');
  }
}

/** 只允许 http(s) 图片地址，避免把 javascript: 之类的地址带进页面 */
export function safeImageUrl(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (!/^https?:\/\//i.test(url)) return '';
  return url.replace(/^http:\/\//i, 'https://');
}
