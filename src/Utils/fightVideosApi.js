import { adminHeaders } from './authFetch';

// Fight Video Management. Links and check results live on the Shadow Fight Registry record itself.
const BASE = `${String(process.env.NEXT_PUBLIC_API_BASE_URL || 'https://fantasymmadness-game-server-three.vercel.app').replace(/\/$/, '')}/api/admin/fight-videos`;

async function call(method, path = '', body) {
  const response = await fetch(BASE + path, {
    method,
    cache: 'no-store',
    headers: adminHeaders(body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.message || 'The server did not answer. Please try again.'), { status: response.status });
  return data;
}

// The same link shapes the game's player accepts.
export function youTubeId(link) {
  try {
    const url = new URL(String(link || '').trim());
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.replace(/^(www|m)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    let id = '';
    if (host === 'youtu.be') id = parts[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (parts[0] === 'watch') id = url.searchParams.get('v');
      else if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1];
    }
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  } catch {
    return '';
  }
}

export function youTubeStart(link) {
  try {
    const query = new URL(String(link).trim()).searchParams;
    const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(query.get('t') || query.get('start') || '');
    return m ? (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0) : 0;
  } catch {
    return 0;
  }
}

// YouTube's own answer about a video, asked from this browser. The server asks too, and uses this only if YouTube does not answer it.
export async function askYouTube(id) {
  if (!id) return null;
  try {
    const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    const data = response.status === 200 ? await response.json() : {};
    return { status: response.status, title: data.title, channel: data.author_name, url: data.author_url };
  } catch {
    return null;
  }
}

export const fightVideosApi = {
  list: () => call('GET'),
  look: async (link) => call('POST', '/look', { link, seen: await askYouTube(youTubeId(link)) }),
  check: async (items) => call('POST', '/check', {
    items: await Promise.all(items.map(async (item) => ({ ...item, seen: await askYouTube(item.ytId) }))),
  }),
  save: async (id, { link, allowed, plays }) => call('PUT', `/${encodeURIComponent(id)}`, {
    link, allowed, plays, seen: await askYouTube(youTubeId(link)),
  }),
};
