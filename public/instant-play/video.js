/* Watching the real fight. The website already plays each fight's YouTube link in a plain player box; this is the same box, in the game.
   The animation keeps its live counting. Under the video the customer steps through the full score of each round, so nothing has to be timed. */
const VID = { key: 'fmip-view', sample: false }, vidOn = () => keep(VID.key) === 'video', watch0 = viewWatch;
/* the same link shapes the website accepts, plus YouTube's short and live links. Anything else means no video. */
function ytId(link) {
  let u; try { u = new URL(String(link || '').trim()); } catch (e) { return ''; }
  const host = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname.split('/').filter(Boolean); if (u.protocol !== 'https:') return '';
  const id = host === 'youtu.be' ? p[0] : ['youtube.com', 'youtube-nocookie.com'].includes(host) ? (p[0] === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(p[0]) ? p[1] : '') : '';
  return /^[\w-]{11}$/.test(id || '') ? id : '';
}
/* Links that are not used. Checked with YouTube on Dec 26, 2026. The first line cannot be played on other websites or is gone.
   The second was not put up by the promoter, broadcaster or league. Those fights use the official upload in VID_NEW, or keep the animation until the owner enters another link. */
const VID_OFF = new Set(('YoJBn7Y6mIU 05m_Y13jNUg S_S8j9nl4tk lMWajagFs-s pDeIK7rt5W0 G1qUazfWK8o 3JEdZ30pb84 '
  + '5n4A_0Znd50 6-FBRCUmFBQ E6g0tWKOsc8 Er6nE4yjOwA NGK4rAfO574 yKdi_7cscd0 M-Inq5r61ZY r1EEajnM6JM').split(' '));
/* Registry links that were removed, private, or not from the promoter, and the official upload of the same fight that plays in their place.
   Each was confirmed with YouTube on Dec 27, 2026. The registry is not changed. A new link entered there is used instead. */
const VID_NEW = {
  'yKdi_7cscd0': 'qUnUCbOswE8', // Pereira vs Adesanya, UFC
  'G1qUazfWK8o': '-Ai-Qdew9wQ', // Chimaev vs Usman, UFC
  '3JEdZ30pb84': '9yv28rKSYpY', // Holland vs Thompson, UFC
  'lMWajagFs-s': 'BhmXdMDDSxI', // Gustafsson vs Jones, UFC Brasil
  'pDeIK7rt5W0': 'P9PFUho950g', // Evans vs Machida, UFC Brasil, the finish
  'E6g0tWKOsc8': 'GbqHe1lC1BE', // Smith vs Rodtang, ONE Championship
  '6-FBRCUmFBQ': 'n6ulwILFeOQ', // Castillo vs Corrales, Top Rank Boxing
  '5n4A_0Znd50': 'UM0bpk6pSBw', // Ward vs Gatti, HBO highlights
};
/* the video a fight plays, and where it starts. No id means the animation only. */
const vidOf = f => { const link = ytId(f.vurl), now = VID_NEW[link]; return now ? { id: now, at: 0 } : { id: VID_OFF.has(link) ? '' : link, at: ytStart(f.vurl) }; };
/* the start time saved in the link (t=78, 78s or 1h2m3s), so the video opens at the fight */
function ytStart(link) { let t; try { const q = new URL(String(link).trim()).searchParams; t = q.get('t') || q.get('start') || ''; } catch (e) { return 0; } const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; }
/* The same YouTube player the app's finished-fight and leaderboard pages use, inside the game's fight area. Talks to the player already on the page, in the same words as YouTube's own script (www-widgetapi.js), so nothing extra is loaded.
   The player reports an error only after it has been asked to. Player states: 1 playing, 2 paused, 3 loading, 0 ended. */
const YT = 'https://www.youtube.com', VID_WAIT = 12000, VID_STOP = 500;
function ytPlayer(host, id, title, start, on) {
  let fr = null, ready = false, state = -1, at = start, poll = 0, wait = 0, stop = 0, want = false, again = true, late = 0, asked = false;
  const post = o => { try { fr.contentWindow.postMessage(JSON.stringify({ ...o, id: 1, channel: 'widget' }), YT); } catch (x) { /* the player is not there yet */ } }, cmd = (func, args = []) => post({ event: 'command', func, args });
  const drop = () => { clearInterval(poll); clearTimeout(wait); fr?.remove(); fr = null; ready = asked = false; state = -1; late = 0; };
  const load = () => {
    drop(); fr = document.createElement('iframe'); fr.title = title; fr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen'; fr.allowFullscreen = true; fr.referrerPolicy = 'strict-origin-when-cross-origin';
    fr.src = `${YT}/embed/${id}?autoplay=1&start=${Math.floor(at)}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`; host.append(fr);
    poll = setInterval(() => { if (!host.isConnected) return drop(); post({ event: 'listening' }); }, 250); wait = setTimeout(() => { if (!ready && want && host.isConnected) on.fail(); }, VID_WAIT);
  };
  const stopped = () => { clearTimeout(stop); stop = 0; const f = on.stopped; on.stopped = null; f?.(); };
  return {
    play() { want = true; clearTimeout(stop); stop = 0; on.stopped = null; late = 0; if (!fr) load(); else if (again) { asked = true; cmd('playVideo'); } },
    /* done runs only once the video is silent: it says it has paused, or it is taken off the page and later reopens at the same second */
    pause(done) { want = false; on.stopped = done; if (!fr) return stopped(); again = !ready || asked || [1, 3, -1].includes(state); if (ready && !asked && (state === 2 || state === 0 || state === 5)) return stopped(); if (!ready) { drop(); return stopped(); } cmd('pauseVideo'); stop = setTimeout(() => { if ([1, 3, -1].includes(state)) drop(); stopped(); }, VID_STOP); },
    drop, time: () => at,
    hear(m) {
      if (!fr || m.source !== fr.contentWindow) return; let d; try { d = typeof m.data === 'string' ? JSON.parse(m.data) : m.data; } catch (x) { return; } if (!d?.event) return;
      if (!ready && d.event !== 'readyToListen') { ready = true; clearInterval(poll); clearTimeout(wait); cmd('addEventListener', ['onError']); cmd('addEventListener', ['onStateChange']); }
      if (d.event === 'onError') return on.fail();
      const x = d.event === 'onStateChange' ? { playerState: d.info } : /^(info|initial)Delivery$/.test(d.event) ? d.info || {} : {};
      if (x.currentTime > 0) at = x.currentTime; if (x.playerState == null) return; state = x.playerState; if (state === 1) asked = false;
      if (want) return; if (state === 2 || state === 0) { late = 0; if (stop && !asked) stopped(); } else if (state === 1 && ++late) late > 3 && !stop ? drop() : cmd('pauseVideo');
    }
  };
}
viewWatch = function (e) {
  UI.vid?.drop?.(); watch0(e); const st = $('.stage'), f = fightOf(S, e.fightId), vid = VID.sample ? { id: '', at: 0 } : vidOf(f), id = vid.id, none = !id && !VID.sample; UI.vid = null; if (!st) return;
  const off = openVault(S, f, e.id), card = scoreCard(e.sport, off, e.picks), sp = SPORTS[e.sport], w = isWr(e.sport), main = UI.sim, nm = n => esc(split(n)[1]), run0 = $('#run'), parts = [st, $('.tick'), $('.lv'), $('#rl'), $('#ctl')];
  const top = sp.stats.map((_, k) => Math.max(1, ...off.stats.flatMap(x => [x[0][k], x[1][k]]))); let r = 0, far = 0, on = false, mine = false, built = false, sample = null, dead = false;
  st.insertAdjacentHTML('beforebegin', `<div class="vtabs" role="group" aria-label="Choose how to watch"><button type="button" data-do="vmode" data-id="sim">Animated Fight</button><button type="button" data-do="vmode" data-id="video"${none ? ' disabled' : ''}>Real Fight${VID.sample ? ' (sample)' : ''}</button></div>${none ? '<p class="note vnone">Real fight video is not available for this one. The animation follows the official round scores.</p>' : ''}<div id="vbox" hidden></div>`);
  if (none) { $$('.vtabs button').forEach(b => b.ariaPressed = b.dataset.id === 'sim'); return; }
  const box = $('#vbox'), tabs = () => $$('.vtabs button').forEach(b => b.ariaPressed = (b.dataset.id === 'video') === on);
  /* rounds done so far. The one on screen counts when the customer moves past it, the same as in the animation. */
  const done = () => Math.max(e.shown, Math.min(far, off.n));
  const rounds = () => {
    const x = off.stats[r], c = card.rounds[r], last = r === off.n - 1; far = Math.max(far, r);
    const run = card.rounds.slice(0, done()).reduce((t, q) => t + q.total, 0); run0.textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%';
    $('#vrnd').innerHTML = `<div class="tick"><div class="n">${nm(f.a)}<small>Red corner</small></div><div class="cl">${w ? 'Match' : 'Round ' + (r + 1)}<small>${w ? 'Full match' : `of ${e.rounds}`}</small></div><div class="n">${nm(f.b)}<small>Gold corner</small></div></div>
    ${x ? `<div class="lv">${sp.stats.map(([, l], k) => `<div><b>${x[0][k]}</b><i class="l"><s style="width:${x[0][k] / top[k] * 100}%"></s></i><span>${l}</span><i class="r"><s style="width:${x[1][k] / top[k] * 100}%"></s></i><b>${x[1][k]}</b></div>`).join('')}</div><p class="vpts" role="status">Your points ${w ? 'for the match' : 'this round'}: <b>+${c.total}</b>${last && (w || off.fin) ? ` <span>The ${w ? 'match' : 'fight'} ended here.</span>` : ''}</p>` : '<p class="vpts" role="status">The fight was already over, so this round was not fought.</p>'}
    ${w ? '' : `<div class="vstep"><button class="btn sm line" data-do="vround" data-i="-1" ${r ? '' : 'disabled'}>Previous round</button><button class="btn sm" data-do="vround" data-i="1" ${r < e.rounds - 1 ? '' : 'disabled'}>Next round</button></div>`}`;
  };
  const build = () => {
    built = true; box.innerHTML = `${VID.sample ? '<p class="vcap"><b>Sample only.</b> The real YouTube video goes here.</p>' : ''}<div class="vid">${id ? '' : '<canvas id="vcv" role="img" aria-label="Moving sample in place of the fight video"></canvas>'}</div><div id="vrnd"></div>
    <p class="note vnote">${w ? 'These are the full scores for the match.' : 'These are the full scores for each round. Tap Next round as you watch. Animated Fight picks up at the same round.'} If the video does not play, tap Animated Fight.</p><div class="row"><button class="btn gold" data-do="skipall">See if I won</button></div>${sponsor('Fight playback')}`;
  };
  const player = id && ytPlayer({ append: n => $('.vid', box).append(n), get isConnected() { return box.isConnected; } }, id, `${f.a} versus ${f.b}, fight video`, vid.at, { fail: () => {
    if (dead) return; dead = true; player.drop(); UI.vid.set(false); const b = $('.vtabs [data-id=video]'); if (b) b.disabled = true; box.insertAdjacentHTML('beforebegin', '<p class="note vnone" role="status">This video cannot be played here, so the fight continues as an animation.</p>');
  } });
  const open = () => {
    const go = UI.vid.back ? UI.vid.back = null : !main.isPaused(); if (go !== null) mine = go; main.pause(true); fx('halt'); if (!built) build();
    box.hidden = false; parts.forEach(x => x.hidden = true); if (main.at() > r) r = main.at(); rounds();
    if (player) return player.play(); if (sample) return sample.pause(false);
    let t = 0; sample = mountSim($('#vcv'), e.sport, { tick: dt => { t += dt; if (t > .45) { t = 0; sample.strike(Math.random() < .5 ? 0 : 1, sp.stats[Math.random() * sp.stats.length | 0][0]); } } });
  };
  /* the animation starts again only after the video has gone quiet */
  const shut = () => {
    box.hidden = true; parts.forEach(x => x.hidden = false); main.to(done()); if (e.shown < off.n) far = r = e.shown; const run = card.rounds.slice(0, e.shown).reduce((t, q) => t + q.total, 0); run0.textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%';
    const back = UI.vid.back = () => { if (UI.vid?.back !== back) return; UI.vid.back = null; if (!on && mine && box.isConnected) main.pause(false); }; if (player) player.pause(back); else { sample?.pause(true); back(); }
  };
  UI.vid = { box, back: null, hear: m => player && player.hear(m), drop: () => player && player.drop(), set: v => { if (!box.isConnected || v === on || v && dead) return; on = v; on ? open() : shut(); tabs(); }, step: n => { r = Math.max(0, Math.min(e.rounds - 1, r + n)); rounds(); } };
  tabs(); if (vidOn()) UI.vid.set(true);
};
addEventListener('message', m => { if (m.origin === YT && UI.vid?.box.isConnected) UI.vid.hear(m); });
/* The reveal offers both ways to watch. Each one opens in the game's own fight area. */
function revealWays(e) {
  const b = $('.rev [data-do=watch]'), id = vidOf(fightOf(S, e.fightId)).id; if (!b) return; b.dataset.do = 'watchas'; b.dataset.id = 'sim'; b.textContent = 'Animated Fight';
  if (id) b.insertAdjacentHTML('afterend', '<button class="btn gold" data-do="watchas" data-id="video">Real Fight</button>');
}
Object.assign(ACT, { watchas: d => { keep(VID.key, d.id); ACT.watch(); }, vmode: d => { keep(VID.key, d.id); UI.vid?.set(d.id === 'video'); }, vround: d => { UI.vid?.step(+d.i); ($(`.vstep [data-i="${d.i}"]:not(:disabled)`) || $('.vstep button:not(:disabled)'))?.focus({ preventScroll: true }); } });
