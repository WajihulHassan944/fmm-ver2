/* Watching the real fight. The website already plays each fight's YouTube link in a plain player box; this is the same box, in the game.
   Under the video, each round's numbers start at zero and rise to the official totals, moved only by the video's own clock: when the video pauses, loads or shows an advert, they stop.
   Nobody recorded when each punch landed or when each round starts in the video, so the pace is an estimate and the page says so. */
const VID = { key: 'fmip-view', sample: false }, vidOn = () => keep(VID.key) === 'video', watch0 = viewWatch;
/* the same link shapes the website accepts, plus YouTube's short and live links. Anything else means no video. */
function ytId(link) {
  let u; try { u = new URL(String(link || '').trim()); } catch (e) { return ''; }
  const host = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname.split('/').filter(Boolean); if (u.protocol !== 'https:') return '';
  const id = host === 'youtu.be' ? p[0] : ['youtube.com', 'youtube-nocookie.com'].includes(host) ? (p[0] === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(p[0]) ? p[1] : '') : '';
  return /^[\w-]{11}$/.test(id || '') ? id : '';
}
/* Which videos may be shown is decided by the game server from the Shadow Fight Registry (Fight Video Management in the back office).
   A fight arrives here with a link only when that link was verified and allowed. No link means the animation only. */
const vidOf = f => ({ id: ytId(f.vurl), at: ytStart(f.vurl) });
/* the start time saved in the link (t=78, 78s or 1h2m3s), so the video opens at the fight */
function ytStart(link) { let t; try { const q = new URL(String(link).trim()).searchParams; t = q.get('t') || q.get('start') || ''; } catch (e) { return 0; } const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; }
/* The same YouTube player the app's finished-fight and leaderboard pages use, inside the game's fight area. Talks to the player already on the page, in the same words as YouTube's own script (www-widgetapi.js), so nothing extra is loaded.
   The player reports an error only after it has been asked to. Player states: 1 playing, 2 paused, 3 loading, 0 ended. */
const YT = 'https://www.youtube.com', VID_WAIT = 12000, VID_STOP = 500;
function ytPlayer(host, id, title, start, on) {
  let goal = null, goalBy = 0, len = 0, fr = null, ready = false, state = -1, at = start, poll = 0, wait = 0, stop = 0, want = false, again = true, late = 0, asked = false;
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
    drop, time: () => at, length: () => len,
    /* go to a second in the video. Times the player still sends from the old place are ignored. */
    seek(t) { at = t; goal = t; goalBy = Date.now() + 5000; if (fr && ready) cmd('seekTo', [t, true]); },
    hear(m) {
      if (!fr || m.source !== fr.contentWindow) return; let d; try { d = typeof m.data === 'string' ? JSON.parse(m.data) : m.data; } catch (x) { return; } if (!d?.event) return;
      if (!ready && d.event !== 'readyToListen') { ready = true; clearInterval(poll); clearTimeout(wait); cmd('addEventListener', ['onError']); cmd('addEventListener', ['onStateChange']); if (goal != null) cmd('seekTo', [goal, true]); }
      if (d.event === 'onError') return on.fail();
      const x = d.event === 'onStateChange' ? { playerState: d.info } : /^(info|initial)Delivery$/.test(d.event) ? d.info || {} : {};
      if (x.duration > 0) len = x.duration; if (goal != null && (Math.abs(x.currentTime - goal) < 4 || Date.now() > goalBy)) goal = null;
      if (x.currentTime > 0 && goal == null) { at = x.currentTime; if (want) on.time(at, len); }
      if (x.playerState == null) return; state = x.playerState; if (state === 1) asked = false; if (state === 0 && want && goal == null) on.end();
      if (want) return; if (state === 2 || state === 0) { late = 0; if (stop && !asked) stopped(); } else if (state === 1 && ++late) late > 3 && !stop ? drop() : cmd('pauseVideo');
    }
  };
}
viewWatch = function (e) {
  UI.vid?.drop?.(); watch0(e); const st = $('.stage'), f = fightOf(S, e.fightId), vid = VID.sample ? { id: '', at: 0 } : vidOf(f), id = vid.id, none = !id && !VID.sample; UI.vid = null; if (!st) return;
  const off = openVault(S, f, e.id), card = scoreCard(e.sport, off, e.picks), sp = SPORTS[e.sport], w = isWr(e.sport), main = UI.sim, nm = n => esc(split(n)[1]), run0 = $('#run'), parts = [st, $('.tick'), $('.lv'), $('#rl'), $('#ctl')];
  const top = sp.stats.map((_, k) => Math.max(1, ...off.stats.flatMap(x => [x[0][k], x[1][k]]))); let r = 0, u = 0, far = 0, on = false, mine = false, built = false, sample = null, dead = false;
  /* The estimated timetable: round k starts at t seconds, rounds and the minute between them have their usual length. A shorter video, such as highlights, is spread over the video it has. */
  const LEN = w ? 1500 : 60 * (womens(f) && e.sport === 'boxing' ? 2 : MIN[e.sport]), GAP = w ? 0 : 60, from = { k: 0, t: vid.at }; let z = 1, dur = 0, past = false, pend = null, mark = [0, 0];
  const place = t => { const x = (t - from.t) / z, i = Math.floor(x / (LEN + GAP)), k = from.k + i; return k < 0 ? [0, 0] : k >= off.n ? [off.n - 1, 1] : [k, Math.min(1, (x - i * (LEN + GAP)) / LEN)]; }, when = (k, v) => from.t + ((k - from.k) * (LEN + GAP) + v * LEN) * z;
  st.insertAdjacentHTML('beforebegin', `<div class="vtabs" role="group" aria-label="Choose how to watch"><button type="button" data-do="vmode" data-id="sim">Animated Fight</button><button type="button" data-do="vmode" data-id="video"${none ? ' disabled' : ''}>Real Fight${VID.sample ? ' (sample)' : ''}</button></div>${none ? '<p class="note vnone">Real fight video is not available for this one. The animation follows the official round scores.</p>' : ''}<div id="vbox" hidden></div>`);
  if (none) { $$('.vtabs button').forEach(b => b.ariaPressed = b.dataset.id === 'sim'); return; }
  const box = $('#vbox'), tabs = () => $$('.vtabs button').forEach(b => b.ariaPressed = (b.dataset.id === 'video') === on);
  /* Rounds done so far. The score is always added up again from these, so a replayed round or another switch can never count twice. */
  const done = () => Math.max(e.shown, Math.min(far, off.n));
  const nums = () => {
    const x = off.stats[r], c = card.rounds[r], end = u >= 1; if (x) far = Math.max(far, r + (end ? 1 : 0));
    const run = card.rounds.slice(0, done()).reduce((t, q) => t + q.total, 0); run0.textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%'; if (!x || past) return;
    $$('#vrnd .lv>div').forEach((d, k) => { const b = $$('b', d), m = $$('s', d); [0, 1].forEach(q => { const n = Math.floor(x[q][k] * u + .001); if (b[q].textContent !== String(n)) { b[q].textContent = n; m[q].style.width = n / top[k] * 100 + '%'; } }); });
    const say = end ? `Your points ${w ? 'for the match' : 'this round'}: <b>+${c.total}</b>${r === off.n - 1 && (w || off.fin) ? ` <span>The ${w ? 'match' : 'fight'} ended here.</span>` : ''}` : r < done() ? `Replay. This ${w ? 'match' : 'round'} is already in your score.` : `Your points are added when the ${w ? 'match' : 'round'} ends.`, p = $('#vrnd .vpts'); if (p.dataset.t !== say) { p.dataset.t = say; p.innerHTML = say; }
  };
  const rounds = () => {
    far = Math.max(far, Math.min(r, off.n));
    $('#vrnd').innerHTML = `<div class="tick"><div class="n">${nm(f.a)}<small>Red corner</small></div><div class="cl">${w ? 'Match' : 'Round ' + (r + 1)}<small>${w ? 'Full match' : `of ${e.rounds}`}</small></div><div class="n">${nm(f.b)}<small>Gold corner</small></div></div>
    ${past ? '<p class="vpts" role="status">The fight was already over, so this round was not fought.</p>' : `<p class="vsim"><b>Simulated count.</b> Official ${w ? 'match' : 'round'} totals.</p><div class="lv">${sp.stats.map(([, l]) => `<div><b>0</b><i class="l"><s></s></i><span>${l}</span><i class="r"><s></s></i><b>0</b></div>`).join('')}</div><p class="vpts" role="status"></p>`}
    ${w ? '' : `<div class="vstep"><button class="btn sm line" data-do="vround" data-i="-1" ${r ? '' : 'disabled'}>Previous round</button><button class="btn sm" data-do="vround" data-i="1" ${r < e.rounds - 1 ? '' : 'disabled'}>Next round</button></div>`}`; nums();
  };
  const move = (k, v) => { const same = k === r && !past; u = v; if (same) return nums(); r = k; past = false; rounds(); };
  /* the video's clock. "pend" is a place in the fight the video still has to be moved to: that needs its length first. */
  const clock = (t, d) => {
    if (!on || dead) return; if (d > Math.max(20, dur)) { /* a short advert is not the video */ dur = d; const need = off.n * LEN + (off.n - 1) * GAP, have = d - vid.at; z = have > 5 && have < need ? have * .98 / need : 1; }
    if (pend) { const [k, v] = pend; if (dur) { pend = null; Object.assign(from, { k: 0, t: vid.at }); player.seek(when(k, v)); return; } if (t < vid.at + 6) return; pend = null; Object.assign(from, { k, t: t - v * LEN * z }); }
    if (!past) move(...place(t));
  };
  const build = () => {
    built = true; box.innerHTML = `${VID.sample ? '<p class="vcap"><b>Sample only.</b> The real YouTube video goes here.</p>' : ''}<div class="vid">${id ? '' : '<canvas id="vcv" role="img" aria-label="Moving sample in place of the fight video"></canvas>'}</div><div id="vrnd"></div>
    <p class="note vnote">The exact time of each ${sp.stats[0][0] === 'ST' ? 'strike' : w ? 'move' : 'punch'} was not recorded, so the numbers rise at an estimated pace while the video plays, and finish on the official totals. ${w ? '' : 'If they run early or late, tap Next round when the next round starts. '}If the video does not play, tap Animated Fight.</p><div class="row"><button class="btn gold" data-do="skipall">See if I won</button></div>${sponsor('Fight playback')}`;
  };
  const player = id && ytPlayer({ append: n => $('.vid', box).append(n), get isConnected() { return box.isConnected; } }, id, `${f.a} versus ${f.b}, fight video`, vid.at, { time: (t, d) => clock(t, d), end: () => { if (on && !past && !pend) move(off.n - 1, 1); }, fail: () => {
    if (dead) return; dead = true; player.drop(); UI.vid.set(false); const b = $('.vtabs [data-id=video]'); if (b) b.disabled = true; box.insertAdjacentHTML('beforebegin', '<p class="note vnone" role="status">This video cannot be played here, so the fight continues as an animation.</p>');
  } });
  const open = () => {
    const go = UI.vid.back ? UI.vid.back = null : !main.isPaused(); if (go !== null) mine = go; main.pause(true); fx('halt'); if (!built) build();
    box.hidden = false; parts.forEach(x => x.hidden = true); 
    /* the animation moved on while the video was away, so the video goes to the same place in the fight */
    const p = [main.at(), main.pos()], ahead = p[0] > mark[0] || p[0] === mark[0] && p[1] > mark[1] + .01; if (ahead) { past = false; [r, u] = p; if (e.shown < off.n) { if (dur && player) { Object.assign(from, { k: 0, t: vid.at }); player.seek(when(...p)); } else pend = p; } } rounds();
    if (player) return player.play(); if (sample) return sample.pause(false);
    let t = 0, T = 0; sample = mountSim($('#vcv'), e.sport, { tick: dt => { t += dt; T += dt * 25; pend = null; clock(T, 0); if (t > .45) { t = 0; sample.strike(Math.random() < .5 ? 0 : 1, sp.stats[Math.random() * sp.stats.length | 0][0]); } } });
  };
  /* the animation starts again only after the video has gone quiet */
  const shut = () => {
    box.hidden = true; parts.forEach(x => x.hidden = false); main.to(done()); if (!past && r === main.at()) main.put(u); mark = [main.at(), main.pos()]; if (e.shown >= off.n) mark = [off.n, 1]; const run = card.rounds.slice(0, e.shown).reduce((t, q) => t + q.total, 0); run0.textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%';
    const back = UI.vid.back = () => { if (UI.vid?.back !== back) return; UI.vid.back = null; if (!on && mine && box.isConnected) main.pause(false); }; if (player) player.pause(back); else { sample?.pause(true); back(); }
  };
  UI.vid = { box, back: null, hear: m => player && player.hear(m), drop: () => player && player.drop(), set: v => { if (!box.isConnected || v === on || v && dead) return; on = v; on ? open() : shut(); tabs(); }, /* the customer says a round starts now, so the timetable is set by that */
    step: n => { r = Math.max(0, Math.min(e.rounds - 1, r + n)); past = r >= off.n; u = 0; pend = null; if (!past) Object.assign(from, { k: r, t: player ? player.time() : 0 }); rounds(); } };
  const sb = $('.sb'), head = $('.top'); if (sb && head) sb.style.top = head.offsetHeight + 'px';
  tabs(); if (vidOn()) UI.vid.set(true);
};
addEventListener('message', m => { if (m.origin === YT && UI.vid?.box.isConnected) UI.vid.hear(m); });
/* The reveal offers both ways to watch. Each one opens in the game's own fight area. */
function revealWays(e) {
  const b = $('.rev [data-do=watch]'), id = vidOf(fightOf(S, e.fightId)).id; if (!b) return; b.dataset.do = 'watchas'; b.dataset.id = 'sim'; b.textContent = 'Animated Fight';
  if (id) b.insertAdjacentHTML('afterend', '<button class="btn gold" data-do="watchas" data-id="video">Real Fight</button>');
}
Object.assign(ACT, { watchas: d => { keep(VID.key, d.id); ACT.watch(); }, vmode: d => { keep(VID.key, d.id); UI.vid?.set(d.id === 'video'); }, vround: d => { UI.vid?.step(+d.i); ($(`.vstep [data-i="${d.i}"]:not(:disabled)`) || $('.vstep button:not(:disabled)'))?.focus({ preventScroll: true }); } });
