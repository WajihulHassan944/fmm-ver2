/* Section 6 homepage view, owner scoring analysis and registry import. Loaded after proof.js. */

/* ---------- where Instant Play sits on the homepage ---------- */
VIEWS.home = () => {
  hpAt = 0;
  const L = carOrder(shown()).slice(0, 15), tile = f => `<span class="hpi"><img alt="" src="${esc((!f.broken && f.image) || drawn(f))}" data-f="${esc(f.id)}"><em>${esc(split(f.a)[1])} vs ${esc(split(f.b)[1])}</em></span>`;
  app.innerHTML = `<section class="band hp"><div class="in"><h2>Your homepage, with Section 6</h2><p style="margin:8px 0 22px">A mock-up of the Open Fight Cards area on your live homepage. Sections 1 to 5 are your live fights and stay exactly as they are. Section 6 opens FM INSTANT PLAY.</p>
  <div class="hpg">${[1, 2, 3, 4, 5].map(n => `<div class="hps"><b>${n}</b><span>Section ${n}</span><small>Live fight card. Not changed.</small></div>`).join('')}
  <div class="hpw"><a class="hp6" href="#play" aria-label="Play now. Open FM Instant Play"><span class="hpp" aria-hidden="true"><span class="hpk" data-n="${L.length}">${[...L, ...L.slice(0, 6)].map(tile).join('')}</span></span><span class="hpt"><b class="n">6</b><small>FANTASY MMADNESS</small><strong>FM INSTANT PLAY</strong><em>No waiting. Just play.</em><u>PLAY NOW</u></span></a><button type="button" class="hpa" data-do="hpauto" aria-label="${auto ? 'Pause' : 'Start'} poster rotation">${auto ? PAUSEIC : PLAYIC}</button></div></div>
  <div class="row" style="margin-top:16px">${SPORT_KEYS.map(k => `<button class="btn line sm" data-do="playsport" data-id="${k}">${SPORTS[k].name}</button>`).join('')}</div><p class="note" style="margin-top:18px">This is only a picture of the placement. Your live homepage has not been touched.</p></div></section>`;
};
/* Section 6 posters move one place at a time and loop. Hovering, focusing or the pause button stops them. */
let hpAt = 0;
const hpMove = () => { const k = $('.hpk'); if (!k) return; const n = +k.dataset.n, w = k.firstElementChild.getBoundingClientRect().width; hpAt++; k.style.transition = ''; k.style.transform = `translateX(${-hpAt * w}px)`; if (hpAt >= n) setTimeout(() => { const q = $('.hpk'); if (!q) return; hpAt = 0; q.style.transition = 'none'; q.style.transform = 'none'; }, 750); };
setInterval(() => { if (auto && !document.hidden && $('.hpk') && !$('.hpw:hover') && !$('.hp6:focus-visible')) hpMove(); }, 3200);
addEventListener('resize', () => { const k = $('.hpk'); if (k) { hpAt = 0; k.style.transition = 'none'; k.style.transform = 'none'; } });
ACT.hpauto = (d, b) => { auto = !auto; b.innerHTML = auto ? PAUSEIC : PLAYIC; b.setAttribute('aria-label', (auto ? 'Pause' : 'Start') + ' poster rotation'); if (auto) hpMove(); };


/* ---------- analysis: made-up players of four skill levels ----------
   know = how close their numbers sit to the real ones, shade = how far under they aim (going over pays 0),
   rw = chance of calling each winner, every card also picks a knockout in every round, for the corner it favors; wr = chance of the right wrestling ending */
const SKILLS = {
  beginner: { name: 'Beginner', know: 0, shade: 1, noise: .4, rw: .5, wr: .5, mix: .35 },
  casual: { name: 'Casual fan', know: .3, shade: .88, noise: .3, rw: .6, wr: .6, mix: .4 },
  skilled: { name: 'Skilled fan', know: .6, shade: .84, noise: .2, rw: .7, wr: .7, mix: .2 },
  expert: { name: 'Expert', know: .8, shade: .86, noise: .13, rw: .8, wr: .8, mix: .05 },
};
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function modelCard(f, off, k, r) {
  const T = typicalOf(f.sport), w = isWr(f.sport), g = () => (r() + r() + r() - 1.5) / 1.5, other = x => x === 'A' ? 'B' : 'A'; const favs = [0, 0];
  const card = Array.from({ length: f.rounds }, (_, i) => {
    const real = off.stats[Math.min(i, off.n - 1)], side = s => T.map(([l, h], q) => Math.max(0, Math.round(((1 - k.know) * (l + (h - l) * r()) + k.know * real[s][q]) * k.shade * (1 + k.noise * g()))));
    const win = i < off.n ? (r() < k.rw ? off.rw[i] : other(off.rw[i])) : r() < .5 ? 'A' : 'B'; favs[win === 'A' ? 0 : 1]++;
    return { a: side(0), b: side(1), w: win, f: w ? (FINISH.includes(off.method) && r() < k.wr ? off.method : ['PINFALL', 'SUBMISSION', 'OTHER'][r() * 3 | 0]) : win };
  });
  if (!w) { const fav = favs[0] >= favs[1] ? 'A' : 'B'; card.forEach(p => p.f = fav); }
  return card;
}
/* One row per fight and skill: the share of the maximum each made-up card earned, and whether it had the finish. */
function studyFight(f, n = 300, seed = 7) {
  const off = unseal(f.x), max = maxScore(f.sport, off, f.rounds), r = rng(seed + [...f.id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 1)), ends = isWr(f.sport) ? FINISH.includes(off.method) : !!off.fin, out = { f, max, ends, noKO: max - (ends ? PTS.KO : 0), off, by: {} };
  for (const s in SKILLS) out.by[s] = Array.from({ length: n }, () => { const c = scoreCard(f.sport, off, modelCard(f, off, SKILLS[s], r)); return [c.total, c.sum.KO > 0]; });
  return out;
}
function studySum(R, pct) {
  const rate = (L, s, test = () => 1) => { let w = 0, n = 0; for (const x of L) for (const [t, ko] of x.by[s]) if (test(ko)) { n++; if (t >= targetAt(x.max, pct)) w++; } return n ? w / n : 0; }, mix = L => Object.keys(SKILLS).reduce((t, s) => t + SKILLS[s].mix * rate(L, s), 0);
  let kw = 0, allw = 0; for (const x of R) for (const s in SKILLS) for (const [t, ko] of x.by[s]) if (t >= targetAt(x.max, pct)) { allw += SKILLS[s].mix; if (ko) kw += SKILLS[s].mix; }
  const E = R.filter(x => x.ends), D = R.filter(x => !x.ends);
  return { rate, mix, overall: mix(R), koShare: allw ? kw / allw : 0, E, D, need: R.filter(x => x.ends && targetAt(x.max, pct) > x.noKO), withKO: Object.keys(SKILLS).reduce((t, s) => t + SKILLS[s].mix * rate(E, s, k => k), 0), without: Object.keys(SKILLS).reduce((t, s) => t + SKILLS[s].mix * rate(E, s, k => !k), 0) };
}
const pc = x => Math.round(x * 100) + '%', hardness = x => x >= .55 ? 'Easy' : x >= .3 ? 'Fair' : x >= .12 ? 'Hard' : 'Very hard';
/* Real scored fights replace the samples in the analysis as soon as a registry file is loaded. */
const realFights = () => library(S).filter(f => f.src === 'registry' && !roundsWrong(f.sport, f.rounds) && nextScore(f.sport, unseal(f.x), targetOf(S, f)) > 0);
const studySet = () => { const R = realFights(); return R.length ? R : eligible(S); };
function analysis() {
  const A = UI.an, c = cfg(), pct = UI.anp ?? c.pct;
  const head = `<div class="simbar"><b>Estimates, not real customers.</b> Made-up players of four skill levels play every fight in your library. ${(R => R.length ? `This uses your ${R.length} real scored fights only. The sample fights are left out.${(m => m.length ? ` Your file has no usable ${m.join(' or ')} fights, so those sports have no result here.` : '')(SPORT_KEYS.filter(k => !R.some(f => f.sport === k)).map(k => SPORTS[k].name))}` : 'The round numbers are samples until your real scoring cards are added, so expect these results to change.')(realFights())}</div>`;
  if (!A) return head + `<h3>Test the winning threshold</h3><p style="margin:8px 0 16px">This plays about ${fmt(studySet().length * 1200)} practice cards against ${studySet().length} fights and takes a few seconds.</p><button class="btn gold" data-do="study">Run the analysis</button><p id="anp" role="status" style="margin-top:12px"></p>`;
  const Z = studySum(A, pct), sk = Object.entries(SKILLS), fee = c.fee, prize = c.prize;
  return head + `<div class="hdr"><div class="row"><label for="anpct">Test a threshold</label><input id="anpct" type="range" min="35" max="80" step="5" value="${pct}" data-do="anpct"><b class="bign">${pct}%</b>${pct === c.pct ? '<span class="tagx on">Your setting</span>' : ''}</div><button class="btn line sm" data-do="study">Run again</button></div>
  <div class="ansum"><div class="hot"><b>${pc(Z.overall)}</b>of players would win at a ${pct}% threshold</div><p><b>${pct}% is a share of the points. It is not the chance of winning.</b> This uses your original scoring card, with a knockout pick for Fighter A or Fighter B in every round.</p></div>
  <h3>Estimated winners by sport</h3><div class="scroll"><table class="heat"><thead><tr><th class="name">Sport</th>${sk.map(([, s]) => `<th class="num">${s.name}</th>`).join('')}<th class="num">Typical mix</th><th>Difficulty</th></tr></thead><tbody>${SPORT_KEYS.map(k => { const L = A.filter(x => x.f.sport === k); if (!L.length) return ''; return `<tr><td class="name">${SPORTS[k].name}</td>${sk.map(([s]) => { const v = Z.rate(L, s); return `<td class="num" style="background:rgba(211,16,31,${(v * .9).toFixed(2)})">${pc(v)}</td>`; }).join('')}<td class="num"><b>${pc(Z.mix(L))}</b></td><td>${hardness(Z.mix(L))}</td></tr>`; }).join('')}</tbody></table></div><p class="note" style="margin:10px 0 30px">Typical mix assumes ${sk.map(([, s]) => `${pc(s.mix)} ${s.name.toLowerCase()}s`).join(', ')}. These are assumptions, because Instant Play has no real customers yet.</p>
  <h3>How much the knockout decides</h3><div class="kpi">${[[pc(Z.mix(Z.D)), 'Win rate when fights go the distance'], [pc(Z.mix(Z.E)), 'Win rate when fights end early', 1], [pc(Z.withKO), 'Early endings, knockout pick right'], [pc(Z.without), 'Early endings, knockout pick wrong'], [`${Z.need.length} of ${A.length}`, 'Fights that cannot be won without the knockout', 1]].map(([n, l, h]) => `<div class="${h ? 'hot' : ''}"><b>${n}</b>${l}</div>`).join('')}</div>
  <p>The 500 knockout points are part of the maximum, so they also raise the target. In a fight that ends early, missing the finish usually means losing. ${pc(Z.koShare)} of all wins include a correct finish.</p>
  <h3 style="margin-top:32px">Does the target give the fight away?</h3><p style="margin:8px 0">${(([u, n]) => `Yes. ${u} of ${n} fights have a target that no other fight in their sport shares.`)([A.filter(x => !A.some(y => y !== x && y.f.sport === x.f.sport && targetAt(y.max, pct) === targetAt(x.max, pct))).length, A.length])} A returning player could match the number to the fight, and past results are public. ${c.showTarget ? '<b>You are showing the number before the card is submitted.</b>' : 'So players see only the percentage first, and the number opens after they submit.'}</p>
  <h3 style="margin-top:32px">Other thresholds</h3><table class="lb"><thead><tr><th class="num">Threshold</th><th class="num">Estimated winners</th><th class="num">Break-even prize</th></tr></thead><tbody>${[40, 45, 50, 55, 60, 65, 70].map(p => { const o = studySum(A, p); return `<tr class="${p === pct ? 'me' : ''}"><td class="num"><b>${p}%</b></td><td class="num">${pc(o.overall)}</td><td class="num">${o.overall ? usd(Math.round(fee / o.overall * 100) / 100) : 'No winners'}</td></tr>`; }).join('')}</tbody></table>
  <h3 style="margin-top:32px">Prize payout projections</h3><p style="margin:8px 0 12px">${prize ? `You are testing a pretend ${usd(prize)} prize.` : 'Your prize is still undecided. The amounts below are examples only.'} Each row is 100 simulated entries at ${usd(fee)}, which is ${usd(fee * 100)} coming in, at a ${pct}% threshold.</p>
  <div class="scroll"><table class="lb"><thead><tr><th class="num">Prize per win</th><th class="num">Paid out</th><th class="num">Left over</th></tr></thead><tbody>${[...new Set([1, 1.5, 2, 2.5, 3].map(m => m * fee).concat(prize || []))].sort((a, b) => a - b).map(p => { const m = v => (v < 0 ? '-' : '') + usd(Math.abs(Math.round(v))); return `<tr class="${p === prize ? 'me' : ''}"><td class="num"><b>${usd(p)}</b></td>${[Z.overall].map(w => { const out = Math.round(100 * w * p); return `<td class="num">${m(out)}</td><td class="num">${m(fee * 100 - out)}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>
  <h3 style="margin-top:26px">Break-even prize by sport</h3><div class="scroll"><table><thead><tr><th class="name">Sport</th><th class="num">Break-even prize</th></tr></thead><tbody>${SPORT_KEYS.filter(k => A.some(x => x.f.sport === k)).map(k => { const L = A.filter(x => x.f.sport === k), b = w => w ? usd(Math.round(fee / w * 100) / 100) : 'No winners'; return `<tr><td class="name">${SPORTS[k].name}</td><td class="num">${b(Z.mix(L))}</td></tr>`; }).join('')}</tbody></table></div><p class="note" style="margin-top:10px">Break-even is where prizes use up all the entry money. Payment fees, taxes and refunds are not included. This is arithmetic for your decision, not a recommendation.</p>
  <h3 style="margin-top:32px">Every fight at ${pct}%</h3><div class="scroll"><table><thead><tr><th class="name">Fight</th><th>Sport</th><th class="num">Maximum</th><th class="num">Target</th><th class="num">Best without the finish</th><th class="num">Estimated winners</th><th>Difficulty</th></tr></thead><tbody>${[...A].sort((x, y) => Z.mix([x]) - Z.mix([y])).map(x => { const t = targetAt(x.max, pct), m = Z.mix([x]); return `<tr><td class="name">${esc(x.f.a)} vs ${esc(x.f.b)}</td><td>${SPORTS[x.f.sport].name}</td><td class="num">${fmt(x.max)}</td><td class="num">${fmt(t)}${(v => v > t ? `<small class="note" style="display:block">really ${fmt(v)}</small>` : '')(nextScore(x.f.sport, x.off, t))}</td><td class="num">${fmt(x.noKO)}${x.noKO < t ? ' <span class="tagx x">Finish needed</span>' : ''}</td><td class="num">${pc(m)}</td><td>${hardness(m)}</td></tr>`; }).join('')}</tbody></table></div><p class="note" style="margin-top:10px">“Really” shows the lowest score a card can actually finish on at or above the target. The 500 finish points come all at once, so some totals in between cannot happen.</p>
  <h3 style="margin-top:32px">Fairness promise</h3><p style="margin-top:8px">Every customer gets the same percentage. It is not changed for any person, or because of how they have played. Moving the slider here does not change your setting. Only Challenge settings does that, and every change is written in the Activity record.</p>`;
}
Object.assign(ACT, {
  study: async () => { UI.an = null; if (!$('#anp')) keepY(() => {}); const L = studySet(), out = []; for (const f of L) { out.push(studyFight(f)); if (out.length % 4 === 0) { const p = $('#anp'); if (p) p.textContent = `Tested ${out.length} of ${L.length} fights.`; await new Promise(r => setTimeout(r)); } } UI.an = out; if (location.hash === '#owner-analysis') keepY(() => {}); },
  anpct: (d, b) => { UI.anp = +b.value; keepY(() => {}); $('#anpct')?.focus(); },
  regfile: async (d, b) => {
    const file = b.files[0]; if (!file) return; if (file.size > 60e6) return toast('That file is too large. Ask for scored fights only, without photos.');
    let rows; try { const j = JSON.parse(await file.text()); rows = Array.isArray(j) ? j : j.matches || j.fights || j.data || j.shadows; } catch (e) { /* handled below */ } if (!Array.isArray(rows)) return toast('That is not a registry file. It should be the fight list saved as a .json file.');
    UI.an = null; addRegistry(rows); save(); keepY(() => {});
  },
});
function addRegistry(rows, T = S) {
  const R = { ok: 0, dup: 0, bad: [] }; for (const m of rows) { const x = fromRegistry(m); if (!x.f) { R.bad.push(x); continue; } if (library(T).some(f => f.id === x.f.id || pairKey(f) === pairKey(x.f) && f.src === 'registry')) { R.dup++; continue; } T.added.push(x.f); R.ok++; }
  record(T, 'owner', `Registry file read: ${R.ok} added, ${R.dup} already here, ${R.bad.length} not usable`); T.reg = { ...R, bad: R.bad.slice(0, 40), at: Date.now() }; return R;
}
const intakeBase = intake;
intake = function () {
  const R = S.reg;
  return `<h3>Your existing Shadow Fight Registry</h3><p style="margin:8px 0 14px">Bring in the fights you have already scored. The importer reads your registry’s own format, including round scores, knockouts and wrestling cards. It never writes anything back. The file stays in this browser. It is not uploaded, and nobody you share the preview with can see it.</p><div class="row"><label class="btn gold" style="cursor:pointer">Import registry file<input type="file" class="vh" accept=".json,.txt,application/json,text/plain" data-do="regfile" aria-label="Import registry file"></label><span class="note">The .json or .txt file from your export.</span></div>
  ${R ? `<div class="kpi" style="margin-top:18px">${[[R.ok, 'Added, waiting for approval', 1], [R.dup, 'Already here'], [R.bad.length, 'Not usable']].map(([n, l, h]) => `<div class="${h ? 'hot' : ''}"><b>${n}</b>${l}</div>`).join('')}</div>${R.bad.length ? `<details class="how"><summary>See what could not be used</summary><ul class="tight">${R.bad.map(x => `<li>${esc(x.name)}: ${esc(x.why)}</li>`).join('')}</ul></details>` : ''}` : ''}<hr class="hr">` + intakeBase();
};
OWN7.splice(2, 0, ['owner-analysis', 'Scoring analysis', () => analysis()]);
OWN7.find(o => o[0] === 'owner-intake')[2] = () => intake();
