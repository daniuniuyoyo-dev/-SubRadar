import crypto from 'node:crypto';
import { AdapterError, fetchJson, fetchWithTimeout, safeImageUrl, UA_MOBILE } from './net.mjs';

export const PLATFORMS = {
  bilibili: {
    id: 'bilibili',
    name: 'B站',
    fullName: '哔哩哔哩',
    color: '#fb7299',
    example: 'https://space.bilibili.com/2',
    hint: '支持空间链接、UID，例如 space.bilibili.com/2 或 2',
  },
  douyin: {
    id: 'douyin',
    name: '抖音',
    fullName: '抖音',
    color: '#25f4ee',
    example: 'https://www.douyin.com/user/MS4wLjABAAAA...',
    hint: '支持抖音主页链接、分享链接，或 MS4wLjAB… 开头的 sec_uid',
  },
  kuaishou: {
    id: 'kuaishou',
    name: '快手',
    fullName: '快手',
    color: '#ff7a1a',
    example: 'https://www.kuaishou.com/profile/3x...',
    hint: '支持快手主页链接、作品链接（自动识别作者）或 3x… 开头的快手号',
  },
};

export const PLATFORM_IDS = Object.keys(PLATFORMS);

export function isPlatform(value) {
  return PLATFORM_IDS.includes(value);
}

export function detectPlatform(input) {
  const s = String(input || '').trim();
  if (/space\.bilibili\.com|bilibili\.com\/space|b23\.tv|^uid[:：=]?\s*\d+$/i.test(s)) return 'bilibili';
  if (/douyin\.com|iesdouyin\.com|^MS4wLjAB/i.test(s)) return 'douyin';
  if (/kuaishou\.com|gifshow\.com|^3x[a-z0-9]{6,}$/i.test(s)) return 'kuaishou';
  if (/^\d+$/.test(s)) return 'bilibili';
  return null;
}

const clean = (s) => String(s || '').trim().replace(/^["'<]+|["'>]+$/g, '');

async function resolveShortLink(url) {
  let current = url;
  for (let i = 0; i < 6; i += 1) {
    let res;
    try {
      res = await fetchWithTimeout(
        current,
        {
          redirect: 'manual',
          headers: {
            'User-Agent': UA_MOBILE,
            Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
            Referer: 'https://www.douyin.com/',
          },
        },
        12000,
      );
    } catch {
      // 短链服务偶尔拒绝移动端 UA，换桌面 UA 再试一次由调用方处理
      break;
    }
    const location = res.headers.get('location');
    if (location) {
      current = new URL(location, current).href;
      continue;
    }
    const html = await res.text().catch(() => '');
    const link =
      html.match(/https?:\/\/www\.douyin\.com\/user\/[A-Za-z0-9_-]+/)?.[0] ||
      html.match(/https?:\/\/www\.kuaishou\.com\/profile\/3x[a-z0-9]+/i)?.[0] ||
      html.match(/https?:\/\/space\.bilibili\.com\/\d+/)?.[0];
    if (link) return link;
    return current;
  }
  return current;
}

function parseBilibili(input) {
  const s = clean(input);
  let match = s.match(/space\.bilibili\.com\/(\d+)/i) || s.match(/bilibili\.com\/space\/(\d+)/i);
  if (!match) match = s.match(/[?&]mid=(\d+)/i);
  if (!match) match = s.match(/^uid[:：=\s]*(\d+)$/i);
  if (!match) match = s.match(/^(\d+)$/);
  if (!match) {
    throw new AdapterError('invalid', '没认出 B 站 UID，请粘贴空间主页链接，例如 https://space.bilibili.com/2');
  }
  return { identifier: match[1], fallbackName: `UID ${match[1]}`, profileUrl: `https://space.bilibili.com/${match[1]}` };
}

function douyinSecUid(value) {
  const s = decodeURIComponent(clean(value));
  return s.match(/^(MS4wLjAB[A-Za-z0-9_-]{10,})$/)?.[1] || null;
}

async function parseDouyin(input) {
  const s = clean(input);
  const direct = douyinSecUid(s);
  if (direct) {
    return { identifier: direct, fallbackName: '抖音用户', profileUrl: `https://www.douyin.com/user/${direct}` };
  }

  let url = null;
  try {
    url = new URL(s);
  } catch {
    /* not a URL */
  }

  if (url && /(^|\.)v\.douyin\.com$/i.test(url.hostname)) {
    const resolved = await resolveShortLink(url.href);
    let resolvedHost = '';
    try {
      resolvedHost = new URL(resolved).hostname;
    } catch {
      /* ignore */
    }
    if (!resolvedHost || /(^|\.)v\.douyin\.com$/i.test(resolvedHost)) {
      throw new AdapterError('invalid', '抖音短链解析失败，请在浏览器打开作者主页后复制地址栏链接');
    }
    return parseDouyin(resolved);
  }

  if (url) {
    const fromQuery = douyinSecUid(url.searchParams.get('sec_uid') || '');
    if (fromQuery) {
      return { identifier: fromQuery, fallbackName: '抖音用户', profileUrl: `https://www.douyin.com/user/${fromQuery}` };
    }
    const pathMatch =
      url.pathname.match(/\/user\/([A-Za-z0-9_-]+)/) || url.pathname.match(/\/share\/user\/([A-Za-z0-9_-]+)/);
    if (pathMatch) {
      const sec = douyinSecUid(pathMatch[1]) || pathMatch[1];
      if (/^MS4wLjAB/.test(sec)) {
        return { identifier: sec, fallbackName: '抖音用户', profileUrl: `https://www.douyin.com/user/${sec}` };
      }
    }
    if (/\/video\/\d+/.test(url.pathname) || url.hostname === 'v.douyin.com') {
      throw new AdapterError(
        'invalid',
        '这是抖音视频/短链，暂时读不到作者主页。请在抖音 App 打开作者主页 → 分享 → 复制链接，再粘贴到这里。',
      );
    }
  }

  if (/^\d+$/.test(s)) {
    throw new AdapterError('invalid', '抖音数字 ID 无法直接查询，请粘贴作者主页链接（包含 MS4wLjAB… 的那一段）。');
  }
  throw new AdapterError('invalid', '没认出抖音主页，请粘贴 douyin.com/user/MS4wLjAB… 形式的链接');
}

async function parseKuaishou(input) {
  const s = clean(input);
  if (/^3x[a-z0-9]{6,}$/i.test(s)) {
    return { identifier: s.toLowerCase(), fallbackName: `快手用户 ${s.slice(0, 8)}…`, profileUrl: `https://www.kuaishou.com/profile/${s}` };
  }

  let url = null;
  try {
    url = new URL(s);
  } catch {
    /* not a URL */
  }
  if (!url) throw new AdapterError('invalid', '没认出快手主页，请粘贴 kuaishou.com/profile/3x… 形式的链接');

  if (/(^|\.)v\.kuaishou\.com$/i.test(url.hostname)) {
    const resolved = await resolveShortLink(url.href);
    let resolvedHost = '';
    try {
      resolvedHost = new URL(resolved).hostname;
    } catch {
      /* ignore */
    }
    if (!resolvedHost || /(^|\.)v\.kuaishou\.com$/i.test(resolvedHost)) {
      throw new AdapterError('invalid', '快手短链解析失败，请在浏览器打开作者主页后复制地址栏链接');
    }
    return parseKuaishou(resolved);
  }

  const pathMatch = url.pathname.match(/\/profile\/(3x[a-z0-9]+)/i);
  if (pathMatch) {
    const eid = pathMatch[1];
    return { identifier: eid.toLowerCase(), fallbackName: `快手用户 ${eid.slice(0, 8)}…`, profileUrl: `https://www.kuaishou.com/profile/${eid}` };
  }

  // 作品链接 → 从页面里找作者主页
  if (/\/short-video\/|\/fw\/photo\//.test(url.pathname)) {
    if (!/(^|\.)(kuaishou|gifshow)\.com$/i.test(url.hostname)) {
      throw new AdapterError('invalid', '请粘贴快手官网页面的作品链接');
    }
    const res = await fetchWithTimeout(url.href, { headers: { Accept: 'text/html' } }, 15000);
    const html = await res.text();
    const profile = html.match(/kuaishou\.com\/profile\/(3x[a-z0-9]+)/i)?.[1];
    if (profile) {
      return {
        identifier: profile.toLowerCase(),
        fallbackName: `快手用户 ${profile.slice(0, 8)}…`,
        profileUrl: `https://www.kuaishou.com/profile/${profile}`,
      };
    }
    throw new AdapterError('invalid', '没能从这个作品链接里找到作者，请直接粘贴作者主页链接。');
  }

  throw new AdapterError('invalid', '没认出快手主页，请粘贴 kuaishou.com/profile/3x… 形式的链接');
}

export async function parseAccountInput(platform, input) {
  if (!isPlatform(platform)) throw new AdapterError('invalid', '不支持的平台');
  const raw = clean(input);
  if (!raw) throw new AdapterError('invalid', '请先粘贴账号主页链接或 ID');
  if (raw.length > 800) throw new AdapterError('invalid', '输入内容过长');

  if (platform === 'bilibili') {
    try {
      const u = new URL(raw);
      if (/(^|\.)b23\.tv$/i.test(u.hostname)) {
        const resolved = await resolveShortLink(u.href);
        return parseBilibili(resolved);
      }
    } catch {
      /* not a URL, parse directly */
    }
    return parseBilibili(raw);
  }
  if (platform === 'douyin') return parseDouyin(raw);
  return parseKuaishou(raw);
}

async function fetchBilibili(identifier) {
  const mid = identifier;
  const cardUrl = `https://api.bilibili.com/x/web-interface/card?mid=${encodeURIComponent(mid)}`;
  const headers = {
    Referer: `https://space.bilibili.com/${mid}`,
    Accept: 'application/json, text/plain, */*',
  };
  const data = await fetchJson(cardUrl, { headers });
  if (data?.code === 0 && data.data?.card) {
    const card = data.data.card;
    const followers = Number(card.fans ?? card.follower);
    if (Number.isFinite(followers)) {
      return {
        followers,
        name: String(card.name || '').trim(),
        avatar: safeImageUrl(card.face),
        handle: `UID ${mid}`,
        profileUrl: `https://space.bilibili.com/${mid}`,
        metrics: {
          following: Number(card.attention ?? card.friend) || 0,
        },
      };
    }
  }
  if (data?.code === -404 || data?.code === 62002) {
    throw new AdapterError('not_found', 'B 站账号不存在或已注销');
  }
  if (data?.code === -412) {
    throw new AdapterError('rate_limited', 'B 站触发风控（-412），稍后会自动重试');
  }

  // 备用接口：只取粉丝数
  const stat = await fetchJson(`https://api.bilibili.com/x/relation/stat?vmid=${encodeURIComponent(mid)}`, { headers });
  if (stat?.code === 0 && stat.data) {
    return {
      followers: Number(stat.data.follower) || 0,
      name: '',
      avatar: '',
      handle: `UID ${mid}`,
      profileUrl: `https://space.bilibili.com/${mid}`,
      metrics: { following: Number(stat.data.following) || 0 },
    };
  }
  throw new AdapterError('upstream', data?.message || stat?.message || 'B 站没有返回粉丝数据');
}

let douyinTtwid = '';
let douyinTtwidAt = 0;
const DOUYIN_TTWID_TTL = 6 * 60 * 60 * 1000;

async function getDouyinTtwid(force = false) {
  if (!force && douyinTtwid && Date.now() - douyinTtwidAt < DOUYIN_TTWID_TTL) return douyinTtwid;
  const res = await fetchWithTimeout(
    'https://ttwid.bytedance.com/ttwid/union/register/',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        region: 'cn',
        aid: 1768,
        needFid: false,
        service: 'www.ixigua.com',
        migrate_info: { ticket: '', source: 'node' },
        cbUrlProtocol: 'https',
        union: true,
      }),
    },
    12000,
  );
  let cookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  if (!cookies.length) {
    const rawCookie = res.headers.get('set-cookie') || '';
    cookies = rawCookie ? rawCookie.split(/,(?=\s*[A-Za-z0-9_-]+=)/) : [];
  }
  const ttwid = cookies.map((cookie) => cookie.split(';')[0]).find((cookie) => cookie.startsWith('ttwid='));
  if (!ttwid) throw new AdapterError('upstream', '抖音匿名数据通道初始化失败，请稍后再试');
  douyinTtwid = ttwid;
  douyinTtwidAt = Date.now();
  return ttwid;
}

function douyinMsToken() {
  return crypto.randomBytes(96).toString('base64').replace(/[+/=]/g, '').slice(0, 107);
}

async function fetchDouyinProfile(sec, ttwid) {
  const query = new URLSearchParams({
    sec_user_id: sec,
    device_platform: 'webapp',
    aid: '6383',
  });
  const res = await fetchWithTimeout(
    `https://www.douyin.com/aweme/v1/web/user/profile/other/?${query}`,
    {
      headers: {
        Referer: `https://www.douyin.com/user/${sec}`,
        Accept: 'application/json, text/plain, */*',
        Cookie: `${ttwid}; msToken=${douyinMsToken()}`,
      },
    },
    15000,
  );
  const text = await res.text();
  if (!text) return null;
  try {
    const data = JSON.parse(text);
    if (data?.status_code !== 0 || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

async function fetchDouyin(identifier) {
  const sec = identifier;
  let ttwid = await getDouyinTtwid();
  let user = await fetchDouyinProfile(sec, ttwid);

  if (!user) {
    ttwid = await getDouyinTtwid(true);
    user = await fetchDouyinProfile(sec, ttwid);
  }

  if (!user) {
    throw new AdapterError('upstream', '抖音精确粉丝数暂时读取失败，稍后会自动重试');
  }

  const followers = Number(user.follower_count ?? user.mplatform_followers_count);
  if (!Number.isFinite(followers)) {
    throw new AdapterError('upstream', '抖音没有返回粉丝数字段');
  }

  const avatar =
    user.avatar_medium?.url_list?.[0] ||
    user.avatar_300x300?.url_list?.[0] ||
    user.avatar_168x168?.url_list?.[0] ||
    user.avatar_thumb?.url_list?.[0] ||
    '';
  const shortId = String(user.short_id || '');
  return {
    followers,
    name: String(user.nickname || '').trim(),
    avatar: safeImageUrl(avatar),
    handle: user.unique_id
      ? `@${user.unique_id}`
      : shortId && shortId !== '0'
        ? `抖音号 ${shortId}`
        : '抖音',
    profileUrl: `https://www.douyin.com/user/${sec}`,
    metrics: {
      following: Number(user.following_count) || 0,
      likes: Number(user.total_favorited) || 0,
      works: Number(user.aweme_count) || 0,
    },
  };
}

const KUAISHOU_QUERY = `query visionProfile($userId: String) {
  visionProfile(userId: $userId) {
    result
    hostName
    userProfile {
      ownerCount { fan follow photo }
      profile { user_name user_text user_id headurl }
    }
  }
}`;

async function fetchKuaishou(identifier, cookie) {
  const eid = identifier;
  const cookieValue = String(cookie || '')
    .replace(/^cookie:\s*/i, '')
    .replace(/[\r\n]+/g, ' ')
    .trim();

  const headers = {
    Referer: `https://www.kuaishou.com/profile/${eid}`,
    Origin: 'https://www.kuaishou.com',
    Accept: '*/*',
    'Content-Type': 'application/json',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  };
  if (cookieValue) headers.Cookie = cookieValue;

  const data = await fetchJson(
    'https://www.kuaishou.com/graphql',
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        operationName: 'visionProfile',
        variables: { userId: eid },
        query: KUAISHOU_QUERY,
      }),
    },
    20000,
  );

  if (data?.errors?.length) {
    throw new AdapterError('upstream', `快手接口报错：${data.errors[0]?.message || '未知错误'}`);
  }
  const vp = data?.data?.visionProfile;
  if (!vp || vp.result !== 1 || !vp.userProfile) {
    if (!cookieValue) {
      throw new AdapterError('auth', '快手需要登录 Cookie 才能读取粉丝数。请在绑定页点击“扫码登录”自动获取。');
    }
    throw new AdapterError('upstream', `快手返回 result=${vp?.result ?? '空'}，Cookie 可能已过期，请重新扫码登录`);
  }

  const u = vp.userProfile;
  const followers = Number(u.ownerCount?.fan);
  if (!Number.isFinite(followers)) throw new AdapterError('upstream', '快手没有返回粉丝数字段');
  return {
    followers,
    name: String(u.profile?.user_name || '').trim(),
    avatar: safeImageUrl(u.profile?.headurl),
    handle: u.profile?.user_id ? `快手号 ${u.profile.user_id}` : `@${eid}`,
    profileUrl: `https://www.kuaishou.com/profile/${eid}`,
    metrics: {
      following: Number(u.ownerCount?.follow) || 0,
      works: Number(u.ownerCount?.photo) || 0,
    },
  };
}

export async function fetchProfile(platform, identifier, { cookie = '' } = {}) {
  if (platform === 'bilibili') return fetchBilibili(identifier);
  if (platform === 'douyin') return fetchDouyin(identifier);
  if (platform === 'kuaishou') return fetchKuaishou(identifier, cookie);
  throw new AdapterError('invalid', '不支持的平台');
}
