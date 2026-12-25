/* Free practice challenge for new customers. Loaded after analysis.js.
   It uses each sport's real scoring card, the real scoring function and the real side-by-side view.
   It keeps its own storage and never writes to S, so it cannot reach coins, history, leaderboards, limits or paid entry.
   The practice fights are invented. They are not in the fight library. */
const PSTORE = 'fm-instant-play-practice-v2';
let P = { v: 1, sport: null, step: 0, e: null, done: [], skip: false, demo: 10, sbs: 0 };
(() => { try { const x = JSON.parse(localStorage.getItem(PSTORE)); if (x && x.v === 1 && Array.isArray(x.done) && (!x.sport || SPORTS[x.sport])) P = { ...P, ...x }; } catch (e) { /* start fresh */ } })();
let psave = () => { try { localStorage.setItem(PSTORE, JSON.stringify(P)); } catch (e) { /* lasts until the page closes */ } };

/* One invented fight per sport: using that sport's real number of rounds and ending one round early, so all scoring categories appear. */
const PNAMES = ['Practice Red', 'Practice Gold'];
function practiceFight(sport) {
  const T = typicalOf(sport), box = SPORTS[sport].stats.some(s => s[0] === 'TP'), at = q => { const v = T.map(([l, h], k) => Math.max(1, Math.round(l + (h - l) * q[k % q.length]))); if (box) v[2] = v[0] + v[1]; return v; };
  if (isWr(sport)) return { sport, rounds: 1, off: { n: 1, rw: 'A', stats: [[at([.6, .5, .7, .6, .9]), at([.4, .6, .3, .5, .4])]], fin: null, method: 'PINFALL', winner: 'A' } };
  const rounds = ROUNDS[sport][0], n = rounds - 1, q = [[[.45, .5, .4, .5], [.7, .6, .6, .4]], [[.6, .4, .6, .5], [.5, .6, .4, .6]], [[.7, .55, .5, .6], [.4, .5, .6, .3]]], win = i => i === n - 1 ? 'A' : i % 3 ? 'A' : 'B';
  return { sport, rounds, off: { n, rw: Array.from({ length: n }, (_, i) => win(i)).join(''), stats: Array.from({ length: n }, (_, i) => i === n - 1 ? [at([.85, .7, .7, .9]), at([.35, .4, .3, .3])] : q[i % 3].map(at)), fin: { r: n, side: 'A' }, method: 'KO' } };
}
/* A filled-in example: mostly right, with one number too high and one wrong round, so both colors show in the results. */
function practiceExample(sport) {
  const f = practiceFight(sport), near = (v, up) => up ? v + 3 : Math.max(0, v - Math.max(1, Math.round(v * .12)));
  return Array.from({ length: f.rounds }, (_, i) => { const s = f.off.stats[Math.min(i, f.off.n - 1)]; return { a: s[0].map((v, k) => near(v, k === 0 && i === 0)), b: s[1].map(v => near(v)), w: isWr(sport) ? 'A' : 'A', ...(isWr(sport) ? { f: 'PINFALL', t: '20_TO_29_59' } : { f: 'A' }) }; });
}
function practiceResult(e) { const f = practiceFight(e.sport), card = scoreCard(e.sport, f.off, e.picks), max = maxScore(e.sport, f.off, f.rounds), target = targetAt(max, cfg().pct); return { f, card, max, target, win: card.total >= target }; }
const pnew = sport => { P.sport = sport; P.step = 1; P.demo = 10; P.sbs = 0; P.e = { sport, rounds: practiceFight(sport).rounds, picks: blankCard(sport, practiceFight(sport).rounds), cur: 0, tried: false }; psave(); };

const PWHAT = { HP: 'Punches to the head', BP: 'Punches to the body', TP: 'All punches, head and body', ST: 'Strikes that land', KI: 'Kicks that land', KN: 'Knees that land', EL: 'Elbows that land', K: 'Kicks that land', PM: 'Big moves, such as slams', FM: 'A wrestler’s signature finishing move' };
const chipc = s => `<span class="pc ${s === 'Gold' ? 'g' : s === 'Red' ? 'r' : ''}">${s}</span>`;
const pbar = (you, real) => { const m = 20; return `<div class="pbars"><div><span>You predict</span><i class="y" style="width:${you / m * 100}%"></i><b>${you}</b></div><div><span>Fight result</span><i style="width:${real / m * 100}%"></i><b>${real}</b></div></div>`; };
const PSTEPS = ['Learn the points', 'Fill in your card', 'See your result'];
const pbanner = '<p class="pfree"><b>Free practice.</b> No entry fee, no coins and no prize. It does not count on your record or the leaderboards.</p>';
const phead = () => `<div class="hdr"><h2>${SPORTS[P.sport].name} practice</h2><button class="btn line sm" data-do="pskip">Skip practice</button></div>${pbanner}<ol class="psteps">${PSTEPS.map((t, i) => `<li class="${P.step === i + 1 ? 'on' : P.step > i + 1 ? 'ok2' : ''}" ${P.step === i + 1 ? 'aria-current="step"' : ''}><b>${i + 1}</b>${t}</li>`).join('')}</ol>`;

function pdemo() { const real = 12, n = P.demo, pts = n <= real ? n : 0; return `${pbar(n, real)}<div class="row pstep"><button class="btn sm" data-do="pdemo" data-n="-1" aria-label="Predict one less" ${n <= 0 ? 'disabled' : ''}>−</button><button class="btn sm" data-do="pdemo" data-n="1" aria-label="Predict one more" ${n >= 20 ? 'disabled' : ''}>+</button><p class="ppts ${pts ? '' : 'z'}" role="status"><b>${pts ? '+' + pts : 0}</b>${n > real ? `You went over by ${n - real}, so it pays 0.` : n === real ? 'Exactly right. That is the most it can pay.' : n ? 'The fight reached your number, so you earn it.' : 'Zero is safe, but it pays 0.'}</p></div>`; }
function plearn() {
  const sp = SPORTS[P.sport], w = isWr(P.sport), pct = cfg().pct;
  return `<div class="pgrid"><section class="pbox wide"><h3>1. Predict the counts</h3><p>For each fighter, predict how many of these will land${w ? ' in the match' : ' in every round'}.</p><ul class="pcats">${sp.stats.map(([c, l]) => `<li><b>${c}</b><span>${l}<small>${PWHAT[c] || ''}</small></span></li>`).join('')}</ul>
  <h4>Try it: change the prediction</h4><div id="pdemo">${pdemo()}</div><p class="ptip"><b>The rule:</b> you earn the number you predicted if the fight reaches it. Go over and you earn 0.</p></section>
  <section class="pbox"><h3>2. Pick the ${w ? 'winner' : 'round winner'}</h3><div class="pex"><div>You pick ${chipc('Red')}</div><div>${w ? 'Winner' : 'Round goes to'} ${chipc('Red')}</div><b>+${w ? 100 : 125}</b></div><div class="pex z"><div>You pick ${chipc('Red')}</div><div>${w ? 'Winner' : 'Round goes to'} ${chipc('Gold')}</div><b>0</b></div><p>${w ? `The right winner pays <b>${PTS.RW}</b>.` : `The right winner pays <b>${PTS.RW}</b> (Round Winner, RW), plus <b>${PTS.RL}</b> for the paired loser (Round Loser, RL).`}</p></section>
  <section class="pbox"><h3>3. ${w ? 'Call the ending' : 'Make your knockout pick'}</h3>${w ? `<div class="pex"><div>You pick ${chipc('Pinfall')}</div><div>Ends by ${chipc('Pinfall')}</div><b>+500</b></div><div class="pex z"><div>You pick ${chipc('Submission')}</div><div>Ends by ${chipc('Pinfall')}</div><b>0</b></div><p>The right pinfall or submission pays <b>${PTS.KO}</b>. If the match ends any other way, everyone gets <b>${PTS.SP}</b> (Survival, SP).</p><p>You also pick a match time range. It is part of the card, but pays no points.</p>` : `<p>In every round, tap Fighter A or Fighter B. Your pick shows <b>KO</b>, and the other side shows <b>SP</b>.</p><div class="prs"><div><span>Round 1</span>No finish<b>+25</b></div><div class="k"><span>Round 2</span>Your pick wins by KO<b>+500</b></div><div class="nf"><span>Round 3</span>Not fought<b>0</b></div></div><p>If the fight ends in that round and your pick wins, you earn <b>${PTS.KO}</b> (KO). Every round the fight goes past pays <b>${PTS.SP}</b> (Survival Points, SP).</p><p>A wrong knockout pick takes nothing away.</p>`}</section>
  <section class="pbox wide"><h3>4. Reach ${pct}% to win</h3><div class="pgoal" role="img" aria-label="A bar showing the winning mark at ${pct} percent of the most points a fight can pay"><i style="width:${pct}%"></i><em style="left:${pct}%">${pct}%</em></div><p>Every fight has a most-possible score. Earn at least ${pct}% of it and you win. You see the exact number after you submit your card.</p></section></div>
  <div class="row" style="margin-top:24px"><button class="btn big" data-do="pgo" data-i="2">Try the scoring card</button></div>`;
}
/* The same card customers use in a real challenge, wired to practice actions instead of the real ones. */
const pcard = e => cardHTML(e).replace(/data-do="(pick|round|fill|copy|clear|review)"/g, 'data-do="p$1"').replace(/data-s="/g, 'data-ps="').replace('id="left"', 'id="pleft"').replace('id="cerr"', 'id="pcerr"').replace('<!--example-->', '<button class="btn line sm" data-do="pfill">Fill in an example</button>').replace('Submit my card', 'Check my card').replace('Fighters stay hidden until you lock.', 'This is the same card used in a real challenge.');
function pwhere(e) { const p = e.picks[e.cur], n = [...p.a, ...p.b].filter(v => num(v) == null).length; return n ? ['counts', n] : !p.w ? ['winner'] : !validEnd(e.sport, p.f) ? ['finish'] : isWr(e.sport) && !(p.t in WR_TIMES) ? ['time'] : boxesLeft(e.sport, e.picks) ? ['next'] : ['ready']; }
function pcoach(e) {
  const [k, n] = pwhere(e), w = isWr(e.sport), open = e.picks.findIndex(p => missingIn(e.sport, p).length) + 1, total = boxesPer(e.sport) * e.rounds, left = boxesLeft(e.sport, e.picks), c = SPORTS[e.sport].stats[0][1].toLowerCase();
  const T = {
    counts: [`Predict the counts`, `${n} ${n === 1 ? 'number' : 'numbers'} to go${w ? '' : ` in round ${e.cur + 1}`}. Start with ${c} for Fighter A on the left and Fighter B on the right.`, 'A lower number is safer. A higher number pays more if the fight reaches it.'],
    winner: [w ? 'Pick the winner' : 'Pick the round winner', w ? 'Tap the fighter you think wins the match.' : `Tap the fighter you think wins round ${e.cur + 1}.`, w ? 'The right winner pays 100.' : 'The right corner pays 100 plus 25.'],
    finish: [w ? 'Call the ending' : 'Make your knockout pick', w ? 'Tap how you think the match ends.' : 'Tap Fighter A or Fighter B. Your pick shows KO, and the other side shows SP.', w ? 'The right pinfall or submission pays 500.' : 'The right pick pays 500 in the round the fight ends. Every round it goes past pays 25.'],
    time: ['Pick the match time', 'Tap the time range when you think the match will finish.', 'This pays no points, but the card needs it.'],
    next: ['This round is done', `Go to round ${open}. Every box in every round is needed before you can submit.`, 'Short on time? “Copy to all rounds” repeats this round for you.'],
    ready: ['Your card is complete', 'Every box is filled. Tap “Check my card” to see how you did.', 'You can still change anything before you check it.'],
  }[k];
  return `<div class="pcoach" role="status"><small>Next step</small><h3>${T[0]}</h3><p>${T[1]}</p><p class="ptip">${T[2]}</p></div><p class="note">${total - left} of ${total} boxes filled.</p><div class="row"><button class="btn line sm" data-do="pgo" data-i="1">How points work</button></div>`;
}
function pfill() { const e = P.e; return `<div class="chal"><div class="paper" id="pcard" data-at="${pwhere(e)[0]}">${pcard(e)}</div><aside class="side" id="pside">${pcoach(e)}</aside></div>`; }
function pdraw() { const c = $('#pcard'); if (!c) return; c.innerHTML = pcard(P.e); c.dataset.at = pwhere(P.e)[0]; $('#pside').innerHTML = pcoach(P.e); }
function presult() {
  const e = P.e, { f, card, max, target, win } = practiceResult(e), w = isWr(e.sport), i = Math.min(P.sbs, e.rounds - 1), r = card.rounds[i], d = card.total - target;
  const seen = w ? '' : !r.fought ? 'The fight was already over, so this round pays 0 for everyone.' : r.finish ? 'Fighter A won by knockout here. The right knockout pick pays 500.' : `The fight went past round ${i + 1}, so this round pays 25 in Survival Points.`;
  return `<div class="pres ${win ? '' : 'loss'}"><span class="stamp">${win ? 'WIN' : 'LOSS'}</span><div><h3>${win ? 'You would have won this one' : 'Not quite this time'}</h3><p>You scored <b>${fmt(card.total)}</b>. The winning mark was <b>${fmt(target)}</b>, which is ${cfg().pct}% of the ${fmt(max)} points this fight could pay. ${d >= 0 ? `You were ${fmt(d)} over.` : `You were ${fmt(-d)} short.`}</p></div></div>
  <div class="paper" id="cards"><h2>Your card next to the fight</h2><p style="margin:8px 0">Your predictions are on the left. What happened in this made-up practice fight is on the right. Real challenges show results the same way.</p><p class="key"><span class="ok">Correct</span><span class="no">Incorrect</span></p>
  ${w ? '' : `<div class="strip" role="group" aria-label="Choose a round">${card.rounds.map((x, k) => `<button type="button" data-do="psbs" data-i="${k}" ${k === i ? 'aria-current="true"' : ''} class="${x.fought ? '' : 'nf'}" aria-label="Round ${k + 1}, ${x.total} points">${k + 1}</button>`).join('')}</div><p class="ptip" style="margin:0 0 6px">${seen}</p>`}
  ${sideBySide(e, f.off, r, ['Red', 'Gold'])}
  <p class="psum">${card.rounds.map(x => w ? '' : `<span>Round ${x.r}<b>${x.total}</b></span>`).join('')}<span class="t">Final score<b>${fmt(card.total)}</b></span></p>${!w && i < e.rounds - 1 ? `<div class="row"><button class="btn" data-do="psbs" data-i="${i + 1}">See round ${i + 2}</button></div>` : ''}</div>
  <h3 style="margin-top:30px">Ready for the real thing?</h3><p style="margin:8px 0 16px">In a real challenge the fighters are a surprise, and you see them after you submit your card.</p><div class="row"><button class="btn big" data-do="preal">Play a ${SPORTS[e.sport].name} challenge</button><button class="btn line big" data-do="pagain">Practice again</button><a class="btn line big" href="#practice">Try another sport</a></div>`;
}
VIEWS.practice = h => {
  const sport = h.split('-')[1];
  if (!SPORTS[sport]) { if (P.step === 3) { P.e = null; psave(); } app.innerHTML = `<section class="band"><div class="in"><div class="hdr"><h2>Learn with a free practice fight</h2><button class="btn line sm" data-do="pskip">Skip practice</button></div>${pbanner}<p>Choose a sport. You will see how points work, fill in that sport’s own scoring card, then compare it with a made-up practice fight.</p><div class="psports">${SPORT_KEYS.map(k => `<a href="#practice-${k}"><img src="/instant-play/img/sport-${k}.jpg" alt="" style="object-position:${SPORT_ART[k]}"><span><b>${SPORTS[k].name}</b>${P.done.includes(k) ? 'Practiced. Go again' : isWr(k) ? 'One 25-minute match' : ROUNDS[k][0] + ' rounds'}</span></a>`).join('')}</div></div></section>`; return; }
  if (P.sport !== sport || !P.e) pnew(sport); if (P.step === 3 && boxesLeft(P.e.sport, P.e.picks)) P.step = 2;
  app.innerHTML = `<section class="band"><div class="in">${phead()}${[plearn, pfill, presult][P.step - 1]()}</div></section>`;
};
const pshow = y => { psave(); const at = scrollY; VIEWS.practice('practice-' + P.sport); scrollTo(0, y ? at : 0); };
Object.assign(ACT, {
  pskip: () => { P.skip = true; psave(); go('play'); },
  pdemo: d => { P.demo = Math.max(0, Math.min(20, P.demo + +d.n)); psave(); $('#pdemo').innerHTML = pdemo(); $(`#pdemo [data-n="${d.n}"]:not([disabled])`)?.focus(); },
  pgo: d => { P.step = +d.i; pshow(); },
  ppick: d => { P.e.picks[P.e.cur][d.f] = d.v; psave(); pdraw(); $(`#pcard [data-f="${d.f}"][data-v="${d.v}"]`)?.focus(); },
  pround: d => { P.e.cur = Math.max(0, Math.min(P.e.rounds - 1, +d.i)); psave(); pdraw(); $('#pcard').scrollIntoView({ block: 'start' }); },
  pfill: () => { P.e.picks = practiceExample(P.sport); psave(); pdraw(); },
  pclear: () => { P.e.picks = blankCard(P.sport, P.e.rounds); P.e.tried = false; psave(); pdraw(); },
  pcopy: () => { const p = JSON.stringify(P.e.picks[P.e.cur]); P.e.picks = P.e.picks.map(() => JSON.parse(p)); psave(); pdraw(); toast('Copied to every round.'); },
  preview: () => { const e = P.e, err = pickErrors(e.sport, e.picks, e.rounds); if (err) { e.tried = true; const k = e.picks.findIndex(p => missingIn(e.sport, p).length); if (k >= 0) e.cur = k; psave(); pdraw(); $('#pcerr').textContent = err; $('#pcard').scrollIntoView({ block: 'start' }); return; } P.step = 3; P.sbs = 0; if (!P.done.includes(e.sport)) P.done.push(e.sport); P.skip = true; pshow(); },
  psbs: d => { P.sbs = +d.i; pshow(true); $('#cards').scrollIntoView({ block: 'start' }); },
  pagain: () => { const s = P.sport; pnew(s); P.step = 2; pshow(); },
  preal: () => { const s = P.sport; go('play'); setTimeout(() => ACT.playsport({ id: s }), 60); },
});
app.addEventListener('input', ev => { const t = ev.target; if (!t.dataset.ps || !P.e) return; const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; const e = P.e; e.picks[e.cur][t.dataset.ps][+t.dataset.k] = v === '' ? '' : Number(v); t.removeAttribute('aria-invalid'); psave(); const total = boxesPer(e.sport) * e.rounds, open = boxesLeft(e.sport, e.picks); $('#pcard').dataset.at = pwhere(e)[0]; $('#pside').innerHTML = pcoach(e); $('#pleft').textContent = open ? `${total - open} of ${total} boxes filled. Every box is required.` : 'Your card is complete.'; $('#pcard .prog i').style.width = (total - open) / total * 100 + '%'; });

/* ---------- ways in ---------- */
const playBase = VIEWS.play;
VIEWS.play = h => { playBase(h); if (P.skip || S.entries.length || S.active) return; $('.hero .htop')?.insertAdjacentHTML('afterend', '<aside class="pnew"><div><b>New here?</b> Learn the scoring card with a free practice fight.</div><div class="row"><a class="btn sm" href="#practice">Start practice</a><button class="btn line sm" data-do="pskip">Skip, I know how to play</button></div></aside>'); };
const termsBase = sportRules;
sportRules = function (sport, tapped) { termsBase(sport, tapped); const d = $('#dlg .dl details'); if (d && dlg.open && P.step === 3) { P.e = null; psave(); } if (d && dlg.open) d.insertAdjacentHTML('beforebegin', `<p>First time with this card? <a class="plink" href="#practice-${sport}">Practice ${SPORTS[sport].name} for free</a></p>`); };
NAVS.customer.splice(1, 0, ['practice', 'Learn to play']);
