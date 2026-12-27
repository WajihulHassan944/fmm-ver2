/* Arena sound and the commentator for the fight animation.
   Every line was recorded ahead of time with a free AI voice, so nothing is generated while people play and nothing costs money per play.
   It only speaks after the card is locked, and only about official round numbers and the customer's own picks.
   It stays silent while the real fight video is showing, because that has its own announcers. */
const SND = { on: keep('fmip-sound') !== 'off', talk: keep('fmip-talk') !== 'off', voice: keep('fmip-voice') === 'uk' ? 'uk' : 'us', files: new Map(), live: '', beat: 0, q: [], now: null, left: 0, prio: 0, quiet: 0, speed: 1 };
const VOICES = { us: 'American', uk: 'British' }, slugOf = n => String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const oneOf = a => a[Math.floor(Math.random() * a.length)];
/* phones only allow sound after a tap, so the first tap on the page opens it */
function openSound() {
  if (!SND.on) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  if (!SND.ctx) { try { const c = SND.ctx = new AC(), g = v => { const x = c.createGain(); x.gain.value = v; return x; }, lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; const out = g(.85); lim.connect(out).connect(c.destination); SND.fxG = g(.8); SND.crowdG = g(0); SND.voiceG = g(1.15); [SND.fxG, SND.crowdG, SND.voiceG].forEach(x => x.connect(lim)); } catch (e) { return; } }
  if (SND.ctx.state !== 'running') SND.ctx.resume().catch(() => {});
}
document.addEventListener('click', openSound, true);
function file(path) {
  if (!SND.files.has(path)) { const rec = { buf: null, done: false }; SND.files.set(path, rec); fetch('/instant-play/snd/' + path + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => SND.ctx.decodeAudioData(b, ok, no))).then(b => rec.buf = b).catch(() => SND.files.delete(path)).finally(() => rec.done = true); }
  return SND.files.get(path);
}
function sfx(name, vol = 1, delay = 0, rate = 1) {
  if (!SND.on || !SND.ctx || SND.ctx.state !== 'running') return; const f = file('sfx/' + name); if (!f?.buf) return;
  const s = SND.ctx.createBufferSource(), g = SND.ctx.createGain(); s.buffer = f.buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(SND.fxG); s.start(SND.ctx.currentTime + delay);
}
const SFX = ['bell', 'bell3', 'horn', 'clap', 'swish', 'slam', 'crowd', 'cheer', 'roar', 'ooh', ...[0, 1, 2, 3].map(i => 'glove' + i), ...[0, 1, 2].flatMap(i => ['bare' + i, 'body' + i, 'kick' + i])];
function crowd(v) {
  if (!SND.ctx) return; const c = SND.ctx; if (v && !SND.loop) { const f = file('sfx/crowd'); if (!f?.buf) return; const s = SND.loop = c.createBufferSource(); s.buffer = f.buf; s.loop = true; s.loopStart = .06; s.loopEnd = f.buf.duration - .06; s.connect(SND.crowdG); s.start(); }
  SND.crowdG.gain.setTargetAtTime(SND.on ? v : 0, c.currentTime, .25);
}

/* ---------- the commentator ---------- */
const who = s => { const n = slugOf(split(s ? SND.f.b : SND.f.a)[1]), k = 'f-' + ({ farcas: 'farcus', beztati: 'beztatati', ennis: 'enis', clarke: 'clark', semeleer: 'endysemeleer' }[n] || n); return CLIPS.at[SND.voice][k] ? k : s ? 'f-gold' : 'f-red'; };
const nameIn = s => { const k = who(s); return k === 'f-gold' ? 'the gold corner' : k === 'f-red' ? 'the red corner' : k === 'f-undertaker' ? 'the Undertaker' : split(s ? SND.f.b : SND.f.a)[1]; };
/* a line is [file, key, words on screen] */
const ln = k => ['main', k, CLIPS.text.main[k]], lx = k => ['extra', k, CLIPS.text.extra[k]], nl = (s, k) => { const n = nameIn(s); return CLIPS.at[SND.voice][who(s)]?.[k] && [who(s), k, CLIPS.text.f[k].replace('{n}', n).replace('{U}', n[0].toUpperCase() + n.slice(1))]; };
const count = (kind, n, word) => CLIPS.at[SND.voice][kind]?.[n] && [kind, String(n), `${n} ${word}`];
function say(lines, prio = 1) {
  lines = lines.filter(Boolean); if (!SND.talk || !lines.length || (SND.now || SND.q.length) && prio <= SND.prio) return;
  hush(); SND.q = lines; SND.prio = prio; pump();
}
function hush() { if (SND.src) { try { const g = SND.srcG.gain, t = SND.ctx.currentTime; g.setTargetAtTime(0, t, .03); SND.src.stop(t + .15); } catch (e) { /* already finished */ } } SND.src = null; SND.q = []; SND.now = null; SND.left = 0; SND.prio = 0; cap(''); }
function cap(t) { const c = $('#cap'); if (c) c.textContent = t; }
function pump() {
  const l = SND.q[0]; if (!l) { if (SND.now) { SND.now = null; SND.quiet = 0; SND.prio = 0; SND.src = null; cap(''); } return; }
  const at = CLIPS.at[SND.voice][l[0]]?.[l[1]] || [0, 1.2]; const c = SND.ctx, f = SND.on && c ? file(SND.voice + '/' + l[0]) : null;
  if (f && !f.done && (SND.wait = (SND.wait || 0) + 1) < 50) { SND.now = l; return; } SND.wait = 0; SND.q.shift(); SND.now = l; SND.left = at[1] + .12; cap(l[2]);
  if (f?.buf && c.state === 'running') { const s = SND.src = c.createBufferSource(), g = SND.srcG = c.createGain(); s.buffer = f.buf; s.connect(g).connect(SND.voiceG); s.start(0, Math.max(0, at[0] - .02), at[1] + .1); }
}
setInterval(() => {
  const t = performance.now(), sim = SND.live === 'sim', run = SND.live === 'out' || sim && t - SND.beat < 260; if (!SND.live) return;
  if (sim && SND.ctx) { if (!run && SND.ctx.state === 'running') SND.ctx.suspend().catch(() => {}); else if (run && SND.on && SND.ctx.state !== 'running' && SND.ctx.state !== 'closed') SND.ctx.resume().catch(() => {}); }
  if (!run) return; if (SND.now) { SND.left -= .05; if (SND.left <= 0) pump(); } else { SND.quiet += .05; if (SND.q.length) pump(); }
  if (sim) { SND.heat = Math.max(0, (SND.heat || 0) - .012); crowd((.2 + .3 * SND.heat) * (SND.now ? .55 : 1)); }
}, 50);

function prep(f) { SND.f = f; if (!SND.on || !SND.ctx) return; SFX.forEach(n => file('sfx/' + n)); if (SND.talk) ['main', 'extra', who(0), who(1), SPORTS[f.sport].stats[0][0] === 'ST' ? 'strikes' : 'punches', 'short'].forEach(n => file(SND.voice + '/' + n)); }
const HITS = { HP: 'up', BP: 'bd', K: 'ki', KI: 'ki', KN: 'kn', EL: 'el', PM: 'pm', FM: 'fm' };
const bellOf = end => SND.e.sport === 'mma' ? 'horn' : end ? 'bell3' : 'bell';
const EV = {
  start(d) { Object.assign(SND, d, { live: 'sim', beat: 0, quiet: 0, heat: .4, tenFor: -1, past: false, begun: false }); hush(); prep(d.f); if (d.e.shown) return 0; say([nl(0, 'red'), nl(1, 'gold')], 5); return SND.talk ? 1 : 0; },
  tick(sp) { SND.beat = performance.now(); SND.speed = sp; if (!SND.begun) { SND.begun = true; crowd(.2); } },
  /* Real Fight is about to play: the animation's crowd and commentary stop now, and carry on from here later */
  halt() { SND.beat = 0; if (SND.live === 'sim' && SND.ctx?.state === 'running') SND.ctx.suspend().catch(() => {}); },
  busy() { return SND.speed === 1 && !!(SND.now || SND.q.length); },
  bell(r) { sfx(bellOf(), .8); SND.heat = .8; const w = isWr(SND.e.sport); say([w ? ln('match') : r === SND.e.rounds - 1 ? ln('final') : ln('r' + (r + 1))], 4); },
  time(u) { if (u > .84 && SND.tenFor !== SND.e.shown && !isWr(SND.e.sport) && SND.e.sport !== 'mma') { SND.tenFor = SND.e.shown; sfx('clap', .5); } },
  land([code, m, side, delay]) {
    if (m === 'fall') { sfx('slam', .7, delay); sfx('ooh', .4, delay + .1); SND.heat = 1; if (!SND.now && SND.e.sport === 'mma' && code !== 'HP') say([lx('mat')], 2); return; }
    const bare = SND.e.sport === 'bareknuckle' || SND.e.sport === 'wrestling' || code === 'EL', v = .55 + Math.random() * .4, rate = .93 + Math.random() * .14; sfx('swish', .35, Math.max(0, delay - .1));
    m === 'slam' ? sfx('slam', 1, delay) : ['kick', 'head', 'knee', 'gkn', 'upk'].includes(m) ? sfx('kick' + (Math.random() * 3 | 0), v, delay, m === 'knee' ? rate * .85 : rate) : m === 'body' ? sfx('body' + (Math.random() * 3 | 0), v, delay, rate) : sfx(bare ? 'bare' + (Math.random() * 3 | 0) : 'glove' + (Math.random() * 4 | 0), v, delay, rate);
    if (m === 'slam') { SND.heat = 1; SND.sim?.hype(.6); sfx('ooh', .5, delay + .1); }
    if (SND.quiet > .75) { const big = Math.random() < .3, k = HITS[code] && Math.random() < .6 ? HITS[code] : oneOf(['h1', 'h2', 'h3']); say([big ? ln(oneOf(['a1', 'a2', 'a3', 'a4', 'a5'])) : nl(side, k) || nl(side, 'h1')], 1); if (big || k === 'h2') { SND.heat = 1; SND.sim?.hype(.35); sfx('ooh', .35, delay + .08); } }
  },
  round(r) {
    const { e, off, card } = SND, x = card.rounds[r], w = isWr(e.sport), last = r === off.n - 1, won = off.rw[r] === 'A' ? 0 : 1, run = card.rounds.slice(0, r + 1).reduce((t, q) => t + q.total, 0), before = run - x.total, hit = lim => run >= e.target * lim && before < e.target * lim, L = [];
    sfx(bellOf(1), .85); SND.heat = 1; const past = hit(1);
    if (last) {
      const stop = w ? FINISH.includes(off.method) : !!off.fin, champ = S_winner(off) === 'A' ? 0 : 1; sfx(stop ? 'roar' : 'cheer', .8, .15); SND.sim?.hype(1);
      const tap = /^submission$/i.test(off.method); if (tap) L.push(lx('tap')); else if (off.method === 'PINFALL') L.push(lx('count'));
      L.push(stop || w ? ln('over') : ln('bell'), nl(champ, w ? 'win' : stop ? 'fin' : 'dec'), x.KO && ln(w || tap ? 'wf' : 'ko'), past && !x.KO && ln('past'));
    } else {
      sfx('cheer', .45, .1); const k = SPORTS[e.sport].stats, i = k[0][0] === 'ST' ? 0 : k.length - 1, n = off.stats[r][won][i], exact = x.stats.some(q => q.pick > 0 && q.pick === q.act);
      L.push(nl(won, oneOf(['rd1', 'rd2'])), SND.speed === 1 && n && count(i ? 'punches' : 'strikes', n, `${i ? (n === 1 ? 'punch' : 'punches') : n === 1 ? 'strike' : 'strikes'} landed.`));
      L.push(past ? ln('past') : hit(.8) ? ln('close') : hit(.5) ? ln('half') : exact && Math.random() < .6 ? ln(x.RW ? 'ex1' : 'ex2') : ln(oneOf(x.RW ? ['y1', 'y2', 'y3'] : ['n1', 'n2'])));
    }
    say(L, last ? 7 : 6); return 0;
  },
};
fx = (k, d) => EV[k]?.(d) || 0;

/* the words, and the switches, sit just under the animation */
const sndBar = () => `<button class="btn sm line" data-do="sndon" aria-pressed="${SND.on}">Sound: ${SND.on ? 'on' : 'off'}</button><button class="btn sm line" data-do="talkon" aria-pressed="${SND.talk}">Commentator: ${SND.talk ? 'on' : 'off'}</button><button class="btn sm line" data-do="voice" ${SND.talk ? '' : 'disabled'}>Voice: ${VOICES[SND.voice]}</button>`;
const redoBar = d => { const b = $('#fxbar'); if (b) { b.innerHTML = sndBar(); $(`#fxbar [data-do=${d}]`)?.focus({ preventScroll: true }); } };
const watch1 = viewWatch; viewWatch = function (e) {
  watch1(e); const st = $('.stage'); if (!st) return; st.insertAdjacentHTML('afterend', `<p id="cap" aria-label="Commentator"></p>`); $('#ctl').insertAdjacentHTML('afterend', `<div class="row" id="fxbar" style="margin-top:10px">${sndBar()}</div>`);
  if ($('#vbox') && !$('#vbox').hidden) { $('#cap').hidden = true; $('#fxbar').hidden = true; } if (SND.now) cap(SND.now[2]);
  if (innerWidth < 700) setTimeout(() => { const b = $('.sb'); if (b) scrollTo(0, b.getBoundingClientRect().top + scrollY - $('.top').offsetHeight - 8); }, 0); // on a phone, show the score, the fight and the words together
};
const vmode1 = ACT.vmode; if (vmode1) ACT.vmode = d => { vmode1(d); const v = d.id === 'video'; ['#cap', '#fxbar'].forEach(q => { const x = $(q); if (x) x.hidden = v; }); if (v) hush(); };
const reveal1 = viewReveal; viewReveal = function (e) { reveal1(e); prep(fightOf(S, e.fightId)); };
Object.assign(ACT, {
  sndon: () => { SND.on = !SND.on; keep('fmip-sound', SND.on ? 'on' : 'off'); if (SND.on) { openSound(); if (SND.f) prep(SND.f); } else if (SND.ctx) { crowd(0); SND.ctx.suspend().catch(() => {}); } redoBar('sndon'); },
  talkon: () => { SND.talk = !SND.talk; keep('fmip-talk', SND.talk ? 'on' : 'off'); if (SND.talk) { if (SND.f) prep(SND.f); say([ln('go')], 3); } else hush(); redoBar('talkon'); },
  voice: () => { SND.voice = SND.voice === 'us' ? 'uk' : 'us'; keep('fmip-voice', SND.voice); if (SND.f) prep(SND.f); hush(); say([ln('a5')], 8); redoBar('voice'); },
});
/* leaving the fight stops everything; the result page then gets its own short call */
const routeS = route; route = function () { SND.live = ''; hush(); crowd(0); routeS(); };
function resultCall(e, near) {
  if (!SND.ctx && SND.on || UI.fresh !== e.id && Date.now() - (e.doneAt || 0) > 6000) return; SND.live = 'out'; SND.e = e; if (SND.on) openSound(); clearTimeout(SND.off); SND.off = setTimeout(() => { if (SND.live === 'out') { SND.live = ''; hush(); } }, 12000);
  const gap = e.target - e.score; setTimeout(() => { if (SND.live !== 'out') return; if (e.win) { sfx('roar', .8); sfx('bell3', .4); } else sfx('ooh', near ? .9 : .5);
    say(e.win ? [ln(near ? 'just' : oneOf(['win1', 'win2']))] : near ? [ln('so'), count('short', gap, `point${gap === 1 ? '' : 's'} short!`), near.one && ln('one')] : [ln('loss')], 9); }, 150);
}
