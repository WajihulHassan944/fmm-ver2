/* Owner: make the animation follow the real fight. Watch the video once with the clock running and tap what happens.
   The animation then does the same things, by the same fighter, in the same order and at the same points in each round.
   This list never touches scoring. Later, an AI that is allowed to read the video file can fill in the same list for the owner to check. */
const MOVES3 = {
  knock: ['Knockdown', 'scores a knockdown'], clinch: ['Clinch', 'clinches'], press: ['Backs them up', 'backs the other one up'], flurry: ['Big flurry', 'lands a flurry'],
  takedown: ['Takedown', 'gets a takedown'], up: ['Back on their feet', 'gets the fight back up'], slam: ['Slam', 'lands a slam'], run: ['Off the ropes', 'comes off the ropes'], leap: ['Top-rope leap', 'leaps from the top rope'], near: ['Near fall', 'gets a near fall'], hold: ['Submission hold', 'locks in a hold'],
};
const FOR = { boxing: ['knock', 'flurry', 'press', 'clinch'], bareknuckle: ['knock', 'flurry', 'press', 'clinch'], kickboxing: ['knock', 'flurry', 'press', 'clinch'], mma: ['takedown', 'up', 'knock', 'flurry', 'press', 'clinch'], wrestling: ['slam', 'run', 'leap', 'near', 'hold', 'flurry'] };
const MK = { id: '', r: 1, sec: 0, on: false, last: 0 }, mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, sideName = (f, s) => split(s ? f.b : f.a)[1];
const sortMoves = L => [...L].sort((a, b) => a.r - b.r || a.t - b.t);
function momBox(f) {
  const L = f.moves || [], w = isWr(f.sport);
  return `<div class="mclock"><div>${w ? '<b>Full match</b>' : `<label class="fd">Round<select class="f" id="mk_r" data-do="mkround">${Array.from({ length: f.rounds }, (_, i) => `<option ${i + 1 === MK.r ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>`}</div><b id="mk_t" class="mt">${mmss(MK.sec)}</b><div class="row"><button class="btn sm" data-do="mkgo">${MK.on ? 'Pause clock' : 'Start clock'}</button><button class="btn sm line" data-do="mkjump" data-n="-10">Back 10 sec</button><button class="btn sm line" data-do="mkjump" data-n="30">Ahead 30 sec</button><button class="btn sm line" data-do="mkzero">Back to 0:00</button></div></div>
  <div class="mgrid">${[0, 1].map(s => `<div><h4>${esc(sideName(f, s))}</h4>${FOR[f.sport].map(k => `<button class="btn sm ${s ? 'gold' : ''}" data-do="mkadd" data-id="${f.id}" data-k="${k}" data-s="${s}">${MOVES3[k][0]}</button>`).join('')}</div>`).join('')}</div>
  <h4 style="margin:18px 0 8px">${L.length ? `${L.length} ${L.length === 1 ? 'moment' : 'moments'} marked` : 'Nothing marked yet'}</h4>${L.length ? `<ul class="mlist">${L.map((m, i) => `<li><span>${w ? '' : `Round ${m.r}, `}${mmss(m.t)}</span><b>${esc(sideName(f, m.s))} ${MOVES3[m.k][1]}</b><button class="btn sm line" data-do="mkdel" data-id="${f.id}" data-i="${i}" aria-label="Remove this moment">Remove</button></li>`).join('')}</ul>` : '<p class="note">Until you mark some, the animation makes up its own generic action.</p>'}
  <div class="row" style="margin-top:14px"><button class="btn gold" data-do="mkplay" data-id="${f.id}" ${L.some(m => m.r === MK.r) ? '' : 'disabled'}>Play ${w ? 'the match' : 'round ' + MK.r} in the animation</button>${L.length ? `<button class="btn sm line" data-do="mkclear" data-id="${f.id}">Clear all</button>` : `<button class="btn sm line" data-do="mkdemo" data-id="${f.id}">Fill in an example</button>`}</div>`;
}
const edit4 = edit; edit = function () {
  const f = fightOf(S, UI.own.id), h = edit4(); if (!f) return h; if (MK.id !== f.id) Object.assign(MK, { id: f.id, r: 1, sec: 0, on: false });
  return h + `<h3 style="margin:34px 0 8px">Match the real fight</h3><p style="margin-bottom:12px">Play the real video next to this. Start the clock when the bell rings, then tap each thing as it happens. The animation will do the same.</p><canvas id="mkcv" class="lkcv" role="img" aria-label="The animation for this round" hidden></canvas><div id="mom">${momBox(f)}</div>`;
};
const momDraw = focus => { const f = fightOf(S, MK.id), b = $('#mom'); if (f && b) { b.innerHTML = momBox(f); if (focus) $(focus)?.focus({ preventScroll: true }); } };
const momSave = (id, L) => { setFight(S, id, { moves: sortMoves(L) }); save(); };
setInterval(() => { if (!MK.on) return; const el = $('#mk_t'), f = el && fightOf(S, MK.id); if (!f) { MK.on = false; return; } const n = performance.now(); MK.sec = Math.min(MIN[f.sport] * 60, MK.sec + (n - MK.last) / 1000); MK.last = n; el.textContent = mmss(MK.sec); if (MK.sec >= MIN[f.sport] * 60) { MK.on = false; momDraw(); toast(isWr(f.sport) ? 'The match clock has run out.' : `Round ${MK.r} is done. Choose the next round when it starts.`); } }, 200);
Object.assign(ACT, {
  mkround: (d, b) => { Object.assign(MK, { r: +b.value, sec: 0, on: false }); momDraw('#mk_r'); }, mkgo: () => { MK.on = !MK.on; MK.last = performance.now(); momDraw('[data-do=mkgo]'); },
  mkjump: d => { const f = fightOf(S, MK.id); MK.sec = Math.max(0, Math.min(MIN[f.sport] * 60, MK.sec + +d.n)); momDraw(`[data-n="${d.n}"]`); }, mkzero: () => { MK.sec = 0; momDraw('[data-do=mkzero]'); },
  mkadd: d => { const f = fightOf(S, d.id); momSave(d.id, [...(f.moves || []), { r: MK.r, t: Math.round(MK.sec), k: d.k, s: +d.s }]); momDraw(`#mom [data-k="${d.k}"][data-s="${d.s}"]`); },
  mkdel: d => { const L = [...fightOf(S, d.id).moves]; L.splice(+d.i, 1); momSave(d.id, L); momDraw('[data-do=mkgo]'); }, mkclear: d => { momSave(d.id, []); momDraw('[data-do=mkgo]'); },
  mkdemo: d => { const f = fightOf(S, d.id), T = MIN[f.sport] * 60, E = { boxing: [['press', 0], ['flurry', 1], ['clinch', 1]], bareknuckle: [['flurry', 0], ['clinch', 1], ['press', 1]], kickboxing: [['press', 0], ['flurry', 1], ['clinch', 0]], mma: [['flurry', 0], ['takedown', 1], ['up', 0]], wrestling: [['run', 0], ['slam', 1], ['near', 0], ['leap', 1]] }[f.sport]; momSave(d.id, E.map(([k, s], i) => ({ r: 1, t: Math.round(T * (.08 + i * (f.sport === 'wrestling' ? .24 : .33))), k, s }))); MK.r = 1; momDraw('[data-do=mkplay]'); toast('An example, not what really happened. Clear it before you mark the real fight.'); },
  mkplay: d => {
    const f = fightOf(S, d.id), c = $('#mkcv'), D = isWr(f.sport) ? 15 : 7, T = MIN[f.sport] * 60, st = SPORTS[f.sport].stats; c.hidden = false; UI.mk?.stop(); let t = 0, hit = 0;
    const sim = UI.mk = mountSim(c, f.sport, { lights: true, looks: looksOf(f), moments: f.moves, tick: dt => { if (t > D + 3) return; t += dt; if (t < D) sim.follow(MK.r, t / D * T); else if (t < D + .1) return; hit += dt; if (hit > .5 && t < D) { hit = 0; sim.strike(Math.random() * 2 | 0, st[Math.random() * Math.min(3, st.length) | 0][0]); } } }); sim.go(); c.scrollIntoView({ block: 'center' });
  },
});
