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
   The second was not put up by the promoter, broadcaster or league. Those fights keep the animation until the owner enters another link. */
const VID_OFF = new Set(('YoJBn7Y6mIU 05m_Y13jNUg S_S8j9nl4tk lMWajagFs-s pDeIK7rt5W0 G1qUazfWK8o 3JEdZ30pb84 '
  + '5n4A_0Znd50 6-FBRCUmFBQ E6g0tWKOsc8 Er6nE4yjOwA NGK4rAfO574 yKdi_7cscd0 M-Inq5r61ZY r1EEajnM6JM').split(' '));
/* the start time saved in the link (t=78, 78s or 1h2m3s), so the video opens at the fight */
function ytStart(link) { let t; try { const q = new URL(String(link).trim()).searchParams; t = q.get('t') || q.get('start') || ''; } catch (e) { return 0; } const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; }
viewWatch = function (e) {
  watch0(e); const st = $('.stage'), f = fightOf(S, e.fightId), link = VID.sample ? '' : ytId(f.vurl), id = VID_OFF.has(link) ? '' : link, none = !id && !VID.sample; UI.vid = null; if (!st) return;
  const off = openVault(S, f, e.id), card = scoreCard(e.sport, off, e.picks), sp = SPORTS[e.sport], w = isWr(e.sport), main = UI.sim, nm = n => esc(split(n)[1]), run0 = $('#run'), parts = [st, $('.tick'), $('.lv'), $('#rl'), $('#ctl')];
  const top = sp.stats.map((_, k) => Math.max(1, ...off.stats.flatMap(x => [x[0][k], x[1][k]]))); let r = 0, seen = 0, on = false, mine = false, held = null;
  st.insertAdjacentHTML('beforebegin', `<div class="vtabs" role="group" aria-label="Choose how to watch"><button type="button" data-do="vmode" data-id="sim">Animated Fight</button><button type="button" data-do="vmode" data-id="video"${none ? ' disabled' : ''}>Real Fight${VID.sample ? ' (sample)' : ''}</button></div>${none ? '<p class="note vnone">Real fight video is not available for this one. The animation follows the official round scores.</p>' : ''}<div id="vbox" hidden></div>`);
  if (none) { $$('.vtabs button').forEach(b => b.ariaPressed = b.dataset.id === 'sim'); return; }
  const box = $('#vbox');
  const rounds = () => {
    const x = off.stats[r], c = card.rounds[r], last = r === off.n - 1; seen = Math.max(seen, Math.min(r + 1, off.n));
    const run = card.rounds.slice(0, seen).reduce((t, q) => t + q.total, 0); run0.textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%';
    $('#vrnd').innerHTML = `<div class="tick"><div class="n">${nm(f.a)}<small>Red corner</small></div><div class="cl">${w ? 'Match' : 'Round ' + (r + 1)}<small>${w ? 'Full match' : `of ${e.rounds}`}</small></div><div class="n">${nm(f.b)}<small>Gold corner</small></div></div>
    ${x ? `<div class="lv">${sp.stats.map(([, l], k) => `<div><b>${x[0][k]}</b><i class="l"><s style="width:${x[0][k] / top[k] * 100}%"></s></i><span>${l}</span><i class="r"><s style="width:${x[1][k] / top[k] * 100}%"></s></i><b>${x[1][k]}</b></div>`).join('')}</div><p class="vpts" role="status">Your points ${w ? 'for the match' : 'this round'}: <b>+${c.total}</b>${last && (w || off.fin) ? ` <span>The ${w ? 'match' : 'fight'} ended here.</span>` : ''}</p>` : '<p class="vpts" role="status">The fight was already over, so this round was not fought.</p>'}
    ${w ? '' : `<div class="vstep"><button class="btn sm line" data-do="vround" data-i="-1" ${r ? '' : 'disabled'}>Previous round</button><button class="btn sm" data-do="vround" data-i="1" ${r < e.rounds - 1 ? '' : 'disabled'}>Next round</button></div>`}`;
  };
  const open = () => {
    held = [run0.textContent, $('#rbar').style.width]; mine = !main.isPaused(); if (mine) main.pause(true);
    box.innerHTML = `${VID.sample ? '<p class="vcap"><b>Sample only.</b> The real YouTube video goes here.</p>' : ''}<div class="vid">${id ? `<iframe title="${esc(f.a)} versus ${esc(f.b)}, fight video" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&start=${ytStart(f.vurl)}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : '<canvas id="vcv" role="img" aria-label="Moving sample in place of the fight video"></canvas>'}</div><div id="vrnd"></div>
    <p class="note vnote">These are the full scores for each round. Tap Next round as you watch. If the video does not play, tap Animated Fight.</p><div class="row"><button class="btn gold" data-do="skipall">See if I won</button></div>${sponsor('Fight playback')}`;
    if (w) $('.vnote').textContent = 'These are the full scores for the match. If the video does not play, tap Animated Fight.'; box.hidden = false; parts.forEach(x => x.hidden = true);
    if (id) { const fr = $('iframe', box); fr.addEventListener('load', () => { try { fr.contentWindow.postMessage('{"event":"listening","id":1}', 'https://www.youtube-nocookie.com'); } catch (x) { /* the player still works */ } }); }
    else { let t = 0; const s = mountSim($('#vcv'), e.sport, { tick: dt => { t += dt; if (t > .45) { t = 0; s.strike(Math.random() < .5 ? 0 : 1, sp.stats[Math.random() * sp.stats.length | 0][0]); } } }); }
    rounds();
  };
  const shut = () => { box.innerHTML = ''; box.hidden = true; parts.forEach(x => x.hidden = false); [run0.textContent, $('#rbar').style.width] = held; if (mine) main.pause(false); };
  UI.vid = { set: v => { if (!box.isConnected || v === on) return; on = v; on ? open() : shut(); $$('.vtabs button').forEach(b => b.ariaPressed = (b.dataset.id === 'video') === on); }, step: n => { r = Math.max(0, Math.min(e.rounds - 1, r + n)); rounds(); }, box };
  $$('.vtabs button').forEach(b => b.ariaPressed = b.dataset.id === 'sim'); if (vidOn()) UI.vid.set(true);
};
/* the owner of a video can stop it playing on other websites; the player says so and the animation takes over */
addEventListener('message', m => {
  if (m.origin !== 'https://www.youtube-nocookie.com' || !UI.vid?.box.isConnected || m.source !== $('iframe', UI.vid.box)?.contentWindow) return;
  let d; try { d = typeof m.data === 'string' ? JSON.parse(m.data) : m.data; } catch (e) { return; }
  if (d?.event === 'onError') { UI.vid.set(false); const b = $('.vtabs [data-id=video]'); if (b) b.disabled = true; toast('This video cannot be played here, so we switched to Animated Fight.'); }
});
Object.assign(ACT, { vmode: d => { keep(VID.key, d.id); UI.vid?.set(d.id === 'video'); }, vround: d => { UI.vid?.step(+d.i); ($(`.vstep [data-i="${d.i}"]:not(:disabled)`) || $('.vstep button:not(:disabled)'))?.focus({ preventScroll: true }); } });
