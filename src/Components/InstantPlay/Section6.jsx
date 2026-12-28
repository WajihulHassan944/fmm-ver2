import React, { useEffect, useRef, useState } from 'react';
import { PUBLIC_API_BASE_URL } from '@/Utils/publicApi';

// Homepage position 6: FM INSTANT PLAY. The same size and shape as the fight cards, directly
// after position 5: to its right on a computer, below it on a phone. Separate from the fights. It shows only when NEXT_PUBLIC_INSTANT_PLAY is "on" and the
// game is open. If the game cannot be reached, nothing is shown and the rest of
// the homepage carries on as normal.
const ON = process.env.NEXT_PUBLIC_INSTANT_PLAY === 'on';
const API = PUBLIC_API_BASE_URL;
const HOUSE = (f) => `/instant-play/img/p/${f.sport}-${(Number(f.style) || 0) % 12}.jpg`;
// Shown on the private test site before a tester signs in. No fights are named.
const SPORTS = [['boxing', 'Boxing'], ['mma', 'MMA'], ['kickboxing', 'Kickboxing'], ['bareknuckle', 'Bare Knuckle'], ['wrestling', 'Pro Wrestling']];
const TEASER = SPORTS.map(([sport, title]) => ({ id: `sport-${sport}`, sport, style: 0, title, a: '', b: '' }));
// Fighter photos from the registry, framed the same way as inside the game.
// Bare-knuckle photos with wrapped wrists are cropped to head and shoulders.
const cutout = (u, bk) => u.replace('/upload/', `/upload/c_thumb,g_face,z_${bk ? '0.6' : '0.32'},w_420,h_560/${bk ? 'c_crop,g_north,w_420,h_386/' : ''}f_auto,q_auto:good/`);
const bigPoster = (u) => u.replace('/upload/', '/upload/c_limit,w_900/f_auto,q_auto:good/');
const label = (f) => f.title || `${surname(f.a)} vs ${surname(f.b)}`;
const surname = (n) => String(n || '').trim().split(/\s+/).pop();

// One from each sport in turn, so the first posters show all five.
// A fight poster from the registry follows every few cutout cards.
const mix = (all, order) => {
  const isPoster = (f) => f.rp && !f.image;
  const extra = all.filter(isPoster).slice(0, 4);
  const posters = all.filter((f) => !isPoster(f) && f.ready !== false);
  const rank = new Map((order || []).map((id, i) => [id, i]));
  const by = {};
  posters.forEach((f) => { (by[f.sport] ||= []).push(f); });
  const out = [];
  for (let i = 0; i < posters.length; i += 1) Object.values(by).forEach((l) => { if (l[i]) out.push(l[i]); });
  const cards = out
    .map((f, i) => [rank.has(f.id) ? rank.get(f.id) : 1000 + (f.feat ? 0 : 500) + i, f])
    .sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 15 - extra.length);
  extra.forEach((f, i) => cards.splice(Math.min(cards.length, 2 + i * 4), 0, f));
  return cards;
};

// In the signed-in app the same card opens the game inside the app. onOpen is the app's own handler, and row is the
// one-line shortcut on Make Predictions. always is the Pick a Fight page: the card is there from the start, with the five sports until the posters arrive. The last posters are kept so moving between tabs does not blank the card.
let lastPosters = null;

function Section6({ onOpen, row = false, always = false }) {
  const inApp = !!onOpen;
  const [posters, setPosters] = useState(inApp ? lastPosters : always ? TEASER : null);
  useEffect(() => { if (inApp && posters) lastPosters = posters; }, [inApp, posters]);
  const open = (event) => { if (onOpen) { event.preventDefault(); onOpen(); } };
  const [auto, setAuto] = useState(true);
  const [at, setAt] = useState(0);
  const [slide, setSlide] = useState(true);
  const [broken, setBroken] = useState({});
  // PLAY NOW opens the game, which sends visitors to the existing sign-up page first.
  // A referral code already in the address is carried along.
  const [href, setHref] = useState('/instant-play?play=1');
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('referrer');
    if (ref) setHref(`/instant-play?play=1&referrer=${encodeURIComponent(ref)}`);
  }, []);
  const box = useRef(null);
  const held = useRef(false);

  useEffect(() => {
    if (!ON) return undefined;
    let live = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false);
    // While the game is private the server answers signed-in testers only; anyone signed out sees the five sports, and PLAY NOW asks them to sign in.
    let token = '';
    try { token = window.localStorage.getItem('authToken') || ''; } catch { /* private window */ }
    fetch(`${API}/api/instant-play/state`, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
      .then((r) => { if (live && (r.status === 401 || (r.status === 403 && token))) setPosters(TEASER); return r.ok ? r.json() : null; })
      .then((s) => { const open = (s?.posters || []).filter((f) => f.ready !== false); if (live && s?.cfg?.open && open.length) setPosters(mix(s.posters, s.order)); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const n = posters?.length || 0;
  useEffect(() => {
    if (!auto || n < 2) return undefined;
    const t = setInterval(() => { if (!document.hidden && !held.current) { setSlide(true); setAt((x) => x + 1); } }, 3200);
    return () => clearInterval(t);
  }, [auto, n]);
  useEffect(() => {
    if (!n || at < n) return undefined;
    const t = setTimeout(() => { setSlide(false); setAt(0); }, 750);
    return () => clearTimeout(t);
  }, [at, n]);

  // Previous and next. Using them stops the automatic turning, so the poster someone chose stays put.
  const step = (d) => {
    setAuto(false);
    if (d < 0 && at === 0) { setSlide(false); setAt(n); setTimeout(() => { setSlide(true); setAt(n - 1); }, 40); return; }
    setSlide(true); setAt((x) => Math.min(n, x + d));
  };

  if (!ON || !n) return null;
  const now = posters[at % n];
  const src = (f) => (f.image ? (f.image.startsWith('/') ? API + f.image : f.image) : HOUSE(f));
  const art = (f) => (!f.image && f.rp && !broken[f.id]
    ? <span className={`ip6d ip6r${f.wide ? ' wide' : ''}`}><img alt="" loading="lazy" decoding="async" src={bigPoster(f.rp)} onError={() => setBroken((b) => ({ ...b, [f.id]: true }))} /></span>
    : !f.image && f.pa && f.pb && !broken[f.id]
    ? <span className={`ip6d${f.bk ? ' bk' : ''}`}>{[f.pa, f.pb].map((u) => <img key={u} alt="" loading="lazy" decoding="async" src={cutout(u, f.bk)} onError={() => setBroken((b) => ({ ...b, [f.id]: true }))} />)}</span>
    : <img alt="" loading="lazy" decoding="async" src={src(f)} onError={(e) => { if (!e.currentTarget.src.endsWith(HOUSE(f))) e.currentTarget.src = HOUSE(f); }} />);
  if (row) {
    return (
      <a className="ip6q" href={href} onClick={open} aria-label="FM Instant Play. Play free">
        <style>{CSS}</style>
        <span className="ip6i" aria-hidden="true" key={now.id}>{art(now)}</span>
        <span className="ip6qt"><strong>FM INSTANT PLAY</strong><i>No waiting. Predict a hidden past fight and get your score right away.</i></span>
        <u>PLAY FREE</u>
      </a>
    );
  }
  return (
    <div className={`ip6w${inApp ? ' ip6app' : ''}`} data-section="6" ref={box}
      onMouseEnter={() => { held.current = true; }} onMouseLeave={() => { held.current = false; }}
      onFocus={() => { held.current = true; }} onBlur={() => { held.current = false; }}>
      <style>{CSS}</style>
      <a className="ip6" href={href} onClick={open} aria-label="Play now. Open FM Instant Play">
        <span className="ip6p" aria-hidden="true">
          <span className="ip6k" style={{ '--at': at, transition: slide ? 'transform .6s ease' : 'none' }}>
            {/* eslint-disable @next/next/no-img-element */}
            {[...posters, ...posters.slice(0, 2)].map((f, i) => (
              <span className="ip6i" key={`${f.id}-${i}`}>{art(f)}<em>{label(f)}</em></span>
            ))}
          </span>
          {!inApp && <b className="ip6n" title="Homepage slot 6">6</b>}
        </span>
        <span className="ip6t">
          <small>All five sports · Past fights</small>
          <strong>FM INSTANT PLAY</strong>
          <span className="ip6f">
            <span><em>NO WAITING. JUST PLAY.</em><i>Predict a hidden fight. Results right away.</i></span>
            <u>PLAY NOW</u>
          </span>
        </span>
      </a>
      <span className="ip6c" role="group" aria-label={`Fight posters. Showing ${label(now)}`}>
        <button type="button" className="ip6a" onClick={() => step(-1)} aria-label="Previous poster"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 2 5 10l8 8" /></svg></button>
        <button type="button" className="ip6a ip6h" onClick={() => setAuto((x) => !x)} aria-label={`${auto ? 'Pause' : 'Start'} poster rotation`}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={auto ? 'M4 2h4v16H4zM12 2h4v16h-4z' : 'M5 2l12 8-12 8z'} /></svg></button>
        <button type="button" className="ip6a" onClick={() => step(1)} aria-label="Next poster"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 2 8 8-8 8" /></svg></button>
      </span>
    </div>
  );
}

// The app redraws every second for its countdowns. The card only redraws when something of its own changes.
export default React.memo(Section6);

const CSS = `
.ip6w{position:relative;display:flex;min-width:0;border:1px solid #d3101f;border-radius:14px;overflow:hidden;background:linear-gradient(168deg,rgba(211,16,31,.2),rgba(11,14,24,.7))}
.ip6{display:flex;flex-direction:column;flex:1;min-width:0;color:#fff;text-decoration:none}.ip6w:hover{border-color:#ff3344}
.ip6:focus-visible{outline:3px solid #fff;outline-offset:-4px;border-radius:14px}
.ip6p{position:relative;display:block;aspect-ratio:16/9;overflow:hidden;background:#0b0e18}.ip6k{display:flex;height:100%;transform:translateX(calc(var(--at)*-50%))}
.ip6i{flex:0 0 50%;position:relative;height:100%;border-right:2px solid #0b0e18;box-sizing:border-box}.ip6i img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 22%}
.ip6i .ip6d{position:absolute;inset:0;isolation:isolate;background:radial-gradient(80% 60% at 50% 40%,#ff2a3c80,transparent 75%),url(/instant-play/img/arena.jpg) 50% 0/cover #0a0204}.ip6i .ip6d img{position:absolute;top:13%;width:68%;height:88%;object-position:50% 0}.ip6d img:first-child{left:-10%;z-index:1}.ip6d img:last-child{right:-10%}
.ip6i .ip6d.bk img{top:24%;height:auto;aspect-ratio:420/386}.ip6i .ip6d.ip6r img{inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0}.ip6i .ip6d.ip6r.wide img{inset:20% 0 auto;height:auto;object-fit:contain}
.ip6i em{z-index:2;position:absolute;inset:0 0 auto;padding:9px 34px 20px 10px;background:linear-gradient(#0a0204e0,#0a020400);font:700 14.5px/1.2 Rajdhani,"Segoe UI",sans-serif;color:#fff}
.ip6n{position:absolute;top:11px;right:11px;width:26px;height:26px;border-radius:50%;background:rgba(11,14,24,.82);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff}
.ip6t{display:flex;flex-direction:column;flex:1;padding:17px 18px 18px}
.ip6t small{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.7);margin-bottom:6px}
.ip6t strong{font:400 23px/1.1 'Anton',sans-serif;margin-bottom:14px}
.ip6f{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-top:13px;border-top:1px solid rgba(216,220,228,.14)}
.ip6f>span{flex:1 1 150px;min-width:0}.ip6f em{display:block;font:400 19px/1.2 'Anton',sans-serif;color:#f2b544}.ip6f i{display:block;font-style:normal;font-size:13px;font-weight:600;line-height:1.4;color:rgba(255,255,255,.72);margin-top:5px}
.ip6f u{text-decoration:none;display:inline-flex;align-items:center;height:46px;padding:0 24px;border-radius:999px;background:linear-gradient(135deg,#ff3344,#b80b18);color:#fff;font:400 15px/1 'Anton',sans-serif;letter-spacing:.05em;box-shadow:0 0 22px #d3101f80}
.ip6c{position:absolute;inset:0 0 auto;aspect-ratio:16/9;display:flex;align-items:flex-end;justify-content:center;gap:8px;padding:0 10px 10px;box-sizing:border-box;pointer-events:none}
html body .ip6w[data-section] button.ip6a.ip6a.ip6a:not(#_){pointer-events:auto;position:relative;width:44px;height:44px;min-width:0;min-height:0;padding:0;margin:0;border:1px solid rgba(255,255,255,.35);border-radius:50%!important;background:rgba(11,14,24,.82)!important;box-shadow:none;cursor:pointer;display:grid;place-items:center}
html body .ip6w[data-section] button.ip6h.ip6h.ip6h:not(#_){background:#d3101f!important;border-color:#d3101f}
.ip6a svg{width:17px;height:17px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.ip6h svg{fill:#fff;stroke:none}.ip6a:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(max-width:700px){.ip6w{min-height:420px}}
.ip6w.ip6app{margin:0 16px 16px;min-height:0}.ip6app .ip6t{padding:14px 16px 16px}.ip6app .ip6t strong{margin-bottom:11px}
.ip6q{display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:10px;border:1px solid #d3101f;border-radius:12px;background:linear-gradient(168deg,rgba(211,16,31,.24),rgba(11,14,24,.7));box-shadow:0 0 14px #d3101f55;color:#fff;text-decoration:none}.ip6q:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ip6q .ip6i{flex:0 0 74px;height:84px;border:0;border-radius:8px;overflow:hidden;background:#0b0e18}.ip6qt{flex:1;min-width:0}.ip6qt strong{display:block;font:400 17px/1.15 'Anton',sans-serif}.ip6qt i{display:block;margin-top:4px;font-style:normal;font-size:12px;font-weight:600;line-height:1.35;color:rgba(255,255,255,.75)}
.ip6q u{flex:none;display:inline-flex;align-items:center;height:44px;padding:0 15px;border-radius:999px;background:linear-gradient(135deg,#ff3344,#b80b18);font:400 13px/1 'Anton',sans-serif;letter-spacing:.04em;text-decoration:none}
@media(prefers-reduced-motion:reduce){.ip6k{transition:none!important}}
`;
