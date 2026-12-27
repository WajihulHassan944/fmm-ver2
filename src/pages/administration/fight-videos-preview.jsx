// PRIVATE PREVIEW ONLY. The real registry back office screen with Fight Video Management, without a sign-in.
// It reads the live registry through its public address. Everything saved here stays in this browser. No request that could change anything is sent.
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import V from '@/Utils/previewVideoRules';

const ShadowFightsLibrary = dynamic(() => import('@/Components/Admin/ShadowFightsLibrary'), { ssr: false });
const API = String(process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '');
const KEY = 'fmip-guest-videos';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };

function standIn(web) {
  let rows = null;
  const registry = async () => (rows ||= await (await web(`${API}/shadow`, { cache: 'no-store' })).json()).map((m) => ({ ...m, ...(load()[m._id] || {}) }));
  const row = (m) => { const link = m.matchVideoUrl || ''; const s = V.status(link, m.fightVideo); return { ...s, id: String(m._id), link, ytId: s.id || '', better: V.better(link, s), playing: V.play(m) }; };
  const keep = (m, link, check) => { const all = load(); all[m._id] = { matchVideoUrl: link, fightVideo: check }; localStorage.setItem(KEY, JSON.stringify(all)); return row({ ...m, matchVideoUrl: link, fightVideo: check }); };
  const old = (m, c) => ({ ...c, ...(m.fightVideo?.id === c.id ? { allowed: m.fightVideo.allowed, plays: m.fightVideo.plays } : {}), at: Date.now() });
  const no = (status, message) => { throw Object.assign(new Error(message), { status }); };
  const videos = async (method, path, b) => {
    const all = await registry();
    if (method === 'GET') return { videos: all.map(row) };
    if (path === '/look') { const id = V.idOf(b.link); const c = id && V.read(id, b.seen); return !id ? V.status(b.link || 'x', null) : c ? V.status(b.link, c) : { id, status: 'unchecked', why: 'YouTube did not answer. Please try again in a moment.' }; }
    if (path === '/check') return { videos: b.items.map((x) => { const m = all.find((f) => f._id === x.id); const c = V.read(x.ytId, x.seen); if (!c) return { ...row(m), late: true }; const check = old(m, c); if (x.plays) check.plays = x.plays; return keep(m, m.matchVideoUrl, check); }) };
    const m = all.find((f) => f._id === path.slice(1)) || no(404, 'That fight is not in the registry.');
    if (!b.link) return { video: keep(m, '', null) };
    const id = V.idOf(b.link) || no(400, 'Please paste a YouTube video link.');
    const check = old(m, V.read(id, b.seen) || no(503, 'YouTube did not answer, so nothing was changed. Please try again in a moment.'));
    if (typeof b.allowed === 'boolean') check.allowed = b.allowed;
    if (b.plays) check.plays = b.plays;
    const s = V.status(b.link, check);
    if (['broken', 'restricted'].includes(s.status)) no(400, `${s.why} Nothing was changed.`);
    return { video: keep(m, b.link, check) };
  };
  const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  return async (input, options = {}) => {
    const url = String(input?.url || input);
    const method = String(options.method || input?.method || 'GET').toUpperCase();
    if (!API || !url.startsWith(API)) return web(input, options);
    const path = url.slice(API.length);
    try {
      if (path.startsWith('/api/admin/fight-videos')) return reply(200, await videos(method, path.slice('/api/admin/fight-videos'.length), options.body ? JSON.parse(options.body) : {}));
      if (path.startsWith('/api/admin/shadow-fights/library')) return reply(200, { items: await registry() });
      if (path === '/affiliates') return reply(200, []);
      if (method === 'GET') return web(input, options);
      return reply(403, { message: 'This is the private preview. Only fight videos can be tried here.' });
    } catch (error) { return reply(error.status || 500, { message: error.status ? error.message : 'The registry could not be read. Please try again.' }); }
  };
}

export default function FightVideosPreview() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const web = window.fetch.bind(window);
    window.fetch = standIn(web);
    setReady(true);
    return () => { window.fetch = web; };
  }, []);
  return (
    <div className="fvp">
      <style>{'.fvp .admin-row-actions button:not(:first-child) { display: none !important; }'}</style>
      <div role="note" style={{ margin: '0 0 18px', padding: '14px 18px', borderRadius: 10, background: '#ffd34d', color: '#1a1200', fontSize: 17 }}>
        <strong>Private preview.</strong> Videos you save here stay in this browser and do not change your live registry. <a href="/instant-play#videocheck" style={{ color: '#1a1200', fontWeight: 700, textDecoration: 'underline' }}>Watch them in the game</a>
      </div>
      {ready && <ShadowFightsLibrary />}
    </div>
  );
}
