/* Player experience */
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n || 0).toLocaleString('en-US'), when = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const STORE = 'fm-instant-play-v1', app = $('#app'), dlg = $('#dlg');
let S = newState(), UI = { sport: 'all', result: null, sim: null, own: {} }, memOnly = false;

/* ---------- saving and recovery ---------- */
const sane = s => s && s.v === 1 && Array.isArray(s.entries) && Array.isArray(s.added) && Array.isArray(s.tx) && Array.isArray(s.notices) && s.over && typeof s.over === 'object';
function readSaved(raw, backup) {
  for (const [i, r] of [raw, backup].entries()) try { const s = JSON.parse(r); if (sane(s)) { if (i) notify(s, 'alert', 'A damaged save was found and the last good copy was restored.'); return s; } } catch (e) { /* try the backup */ }
  const s = newState(); if (raw) notify(s, 'alert', 'A damaged save could not be repaired, so the preview started fresh.'); return s;
}
function load() { try { const s = readSaved(localStorage.getItem(STORE), localStorage.getItem(STORE + '-bak')); S = s; } catch (e) { memOnly = true; } }
function save() { try { const j = JSON.stringify(S), old = localStorage.getItem(STORE); if (old && old !== j) { try { if (sane(JSON.parse(old))) localStorage.setItem(STORE + '-bak', old); } catch (e) { /* keep the older backup */ } } localStorage.setItem(STORE, j); return true; } catch (e) { if (!memOnly) { memOnly = true; toast('This browser is not saving. Your progress lasts until you close the page.'); } return false; } finally { purse(); } }
addEventListener('storage', e => { if (e.key === STORE) { load(); purse(); } });
const purse = () => { $('#purse').textContent = fmt(S.tx.reduce((t, x) => t + x.amount, 0)); };
function toast(m) { const d = document.createElement('div'); d.textContent = m; $('#toast').append(d); setTimeout(() => d.remove(), 4800); }
function guard(fn) { try { return fn(); } catch (e) { if (e.code) { save(); toast(e.message); } else { console.error(e); notify(S, 'alert', 'A screen error was caught and the player was returned safely: ' + String(e.message).slice(0, 120)); save(); toast('Something went wrong. Your challenge is saved, so please try again.'); } return null; } }

/* ---------- posters ---------- */
const BIG = { 'André the Giant': ['', 'André the Giant'], 'Buakaw Por. Pramuk': ['', 'Buakaw'], 'The Undertaker': ['The', 'Undertaker'] };
const split = n => BIG[n] || (p => [p.slice(0, -1).join(' '), p.at(-1)])(String(n).trim().split(/\s+/));
/* Picture order: the owner's own upload, then the registry's fight poster, then both fighters cut out over the arena, then the house artwork.
   The server has already checked each picture (artwork.js). Bare-knuckle photos with wrapped wrists are cropped to head and shoulders. */
const cutout = (u, bk) => /res\.cloudinary\.com/.test(u) ? u.replace('/upload/', `/upload/c_thumb,g_face,z_${bk ? '0.6' : '0.32'},w_420,h_560/${bk ? 'c_crop,g_north,w_420,h_386/' : ''}f_auto,q_auto:good/`) : u;
const bigPoster = u => u.replace('/upload/', '/upload/c_limit,w_900/f_auto,q_auto:good/');
const isReg = f => !!(f.rp && (f.broken || !f.image));
const isDuo = f => !!(f.pa && f.pb && (f.broken || !f.image));
const houseImg = f => `<img alt="" loading="lazy" data-f="${esc(f.id)}" src="${esc((!f.broken && f.image) || drawn(f))}">`;
const posterImg = f => isReg(f) ? `<span class="fpo${f.wide ? ' wide' : ''}"><img alt="" loading="lazy" decoding="async" data-f="${esc(f.id)}" src="${esc(bigPoster(f.rp))}"></span>` : isDuo(f) ? `<span class="duo${f.bk ? ' bk' : ''}">${[f.pa, f.pb].map(u => `<img alt="" loading="lazy" decoding="async" data-f="${esc(f.id)}" src="${esc(cutout(u, f.bk))}">`).join('')}</span>` : houseImg(f);
/* Posters are for browsing only. Tapping one opens its details; the PLAY NOW button is the only way into a challenge. */
function poster(f, tag = 'button', isNew) {
  const nm = (n, pre) => { const [a, b] = split(n); return `<i>${pre}${esc(a)}&nbsp;</i><span style="font-size:${Math.min(18, 148 / Math.max(5, b.length)).toFixed(1)}cqw">${esc(b)}</span>`; }, wait = f.ready === false ? f.label || 'Coming Soon' : '';
  return `<${tag} class="poster${wait ? ' wait' : ''}" ${tag === 'button' ? `type="button" data-do="facts" data-id="${esc(f.id)}" aria-label="${esc(f.a)} versus ${esc(f.b)}, ${SPORTS[f.sport].name}.${wait ? ` ${wait}.` : ''} Fight details"` : ''}>${posterImg(f)}<span class="sp">${SPORTS[f.sport].name}</span>${wait || isNew ? `<span class="new">${wait || (isNew === true ? 'New' : isNew)}</span>` : ''}<span class="nm"><u><img src="/instant-play/img/logo.webp" alt="">Predict the fight</u>${nm(f.a, '')}${nm(f.b, 'vs ')}<em>${[f.date, f.venue].filter(x => x && !/not recorded/i.test(x)).map(esc).join('<br>')}</em></span></${tag}>`;
}
const sponsor = place => S.sponsors ? `<div class="spon"><b>Sponsor space</b><span>${place}</span></div>` : '';

/* ---------- home ---------- */
function viewPlay() {
  const act = S.active;
  app.innerHTML = `<section class="hero band"><div class="in"><h1><small>FANTASY MMADNESS</small>INSTANT PLAY<br>BEAT THE SCORE</h1><p class="tag">THE FIGHT NEVER STOPS.</p>
  <p class="lede">Tap any poster to choose your sport. We deal you a different, hidden fight from the same sport. Call it round by round and beat the target.</p>
  ${act ? `<div class="row" style="margin-top:18px"><a class="btn gold" href="#challenge">Resume my ${SPORTS[act.sport].name} challenge</a><span class="note">Your challenge is saved. It cannot be swapped by refreshing.</span></div>` : ''}
  <div class="bar"><div class="chips" role="group" aria-label="Filter posters by sport">${[['all', 'All five sports'], ...Object.entries(SPORTS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button type="button" data-do="sport" data-id="${k}" aria-pressed="${UI.sport === k}">${n}</button>`).join('')}</div>
  <div class="row ctl"><button type="button" data-do="prev" aria-label="Previous posters"><svg viewBox="0 0 20 20"><path d="M13 2 5 10l8 8 2-2-6-6 6-6z"/></svg></button><button type="button" data-do="auto" id="auto" aria-label="Pause rotation"></button><button type="button" data-do="next" aria-label="Next posters"><svg viewBox="0 0 20 20"><path d="m7 2 8 8-8 8-2-2 6-6-6-6z"/></svg></button></div></div>
  <div id="car"></div><p class="note">These posters are the fight library. The fight you actually get is a mystery until your picks are locked.</p><div style="margin-top:16px">${sponsor('This fight carousel, presented by your sponsor')}</div></div></section>
  <section class="band redb"><div class="in"><h2>Four moves to beat the score</h2><ol class="steps"><li><h3>Pick a poster</h3><p>It sets your sport. Boxing stays boxing.</p></li><li><h3>See your target</h3><p>The number to beat is shown and locked before you make a pick.</p></li><li><h3>Lock your card</h3><p>The fighters stay hidden as Red corner and Gold corner until you lock.</p></li><li><h3>Watch it score</h3><p>The fight is revealed and your points climb round by round.</p></li></ol><div style="margin-top:30px">${sponsor('Instant Play title sponsor')}</div></div></section>
  ${upcoming()}`;
  drawCar();
}
const PLAYIC = '<svg viewBox="0 0 20 20"><path d="M5 2l12 8-12 8z"/></svg>', PAUSEIC = '<svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg>';
function upcoming() { const L = { boxing: 'boxing', mma: 'mma', kickboxing: 'kickboxing', bareknuckle: 'bareknuckle', wrestling: 'wrestling' }; return `<section class="band paperb"><div class="in"><h2>Upcoming live fights</h2><p class="note">These open the upcoming fights page in a new tab.</p><div class="live">${Object.keys(L).map((k, i) => `<a target="_blank" rel="noopener" href="/upcomingfights?category=${L[k]}"><img alt="" loading="lazy" src="/instant-play/img/p/${k}-${i + 5}.jpg"><span>See live ${SPORTS[k].name}</span></a>`).join('')}</div></div></section>`; }
let auto = !matchMedia('(prefers-reduced-motion:reduce)').matches, hold = false, timer = 0;
function drawCar() {
  const all = pool(S), by = Object.keys(SPORTS).map(k => all.filter(f => f.sport === k)); let list = [];
  if (UI.sport === 'all') for (let i = 0; i < Math.max(...by.map(b => b.length)); i++) by.forEach(b => b[i] && list.push(b[i])); else list = all.filter(f => f.sport === UI.sport);
  const rank = f => { const i = S.fresh.indexOf(f.id); return i < 0 ? 99 : i; }; list.sort((x, y) => rank(x) - rank(y));
  $('#car').innerHTML = list.length ? `<div class="car" tabindex="0" role="region" aria-label="Fight poster library">${list.map(f => poster(f, 'button', S.fresh.includes(f.id))).join('')}</div>` : `<div class="paper" style="margin:8px 0 22px"><h2>No ${SPORTS[UI.sport].name} fights are open</h2><p style="margin:8px 0 16px">New ones appear here the moment they are approved. Try another sport while you wait.</p><button class="btn" data-do="sport" data-id="all">Show all sports</button></div>`;
  $('#auto').innerHTML = auto ? PAUSEIC : PLAYIC; $('#auto').ariaLabel = auto ? 'Pause rotation' : 'Start rotation';
  const c = $('.car'); if (!c) return; for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout'], ['touchstart', 'touchend']]) { c.addEventListener(on, () => hold = true, { passive: true }); c.addEventListener(off, () => hold = false, { passive: true }); }
  c.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } });
}
function move(d, n) { const c = $('.car'); if (!c) return; const w = c.firstElementChild.offsetWidth + 18, k = n || Math.max(1, Math.floor(c.clientWidth / w) - 1), end = c.scrollWidth - c.clientWidth - 4; let x = c.scrollLeft + d * w * k; if (d > 0 && c.scrollLeft >= end) x = 0; if (d < 0 && c.scrollLeft < 14) x = end; c.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
timer = setInterval(() => { if (auto && !hold && !document.hidden && !dlg.open && $('.car')) move(1, 1); }, 3200);

/* ---------- rules ---------- */
function rulesHTML(sp) {
  const w = isWr(sp); return `<div class="pay"><div><b>1 for 1</b>Each stat pays exactly what you predicted, if the real number is that high or higher. Guess too high and it pays 0.</div><div><b>${PTS.RW}</b>${w ? 'Correct match winner' : 'Correct round winner (RW)'}</div>${w ? '' : `<div><b>+${PTS.RL}</b>Round loser credit (RL), paired with a correct winner</div>`}<div><b>${PTS.KO}</b>${w ? 'Correct finish: pinfall or submission' : 'Knockout (KO), when your pick wins in the round the fight ends'}</div><div><b>${PTS.SP}</b>${w ? 'Survival (SP), if the match ends without a pinfall or submission' : 'Survival points (SP), every round that does not end the fight'}</div></div>`;
}
function openRules(id) {
  const f = fightOf(S, id), sp = SPORTS[f.sport]; dlg.innerHTML = `<div class="dl"><h2>${sp.name}: how to beat the score</h2><p>You tapped <b>${esc(f.a)} vs ${esc(f.b)}</b>. That picks your sport, not your fight. You will get a different, hidden ${sp.name} fight.</p>${rulesHTML(f.sport)}
  <ul class="tight"><li>Reach the target or better and you win. An exact match counts as a win.</li><li>${isWr(f.sport) ? 'You predict the whole match on one card.' : 'If the fight ends early, the rounds after the finish do not score.'}</li><li>Your target is locked before you pick. Your picks are locked once you submit.</li><li>Rewards are demo FM COINS with no cash value.</li></ul>
  <div class="row"><button class="btn gold" data-do="deal" data-id="${esc(id)}">Deal my ${sp.name} challenge</button><button class="btn line" data-do="close">Back to posters</button></div></div>`; dlg.showModal();
}

/* ---------- prediction card ---------- */
const st = p => { const v = [...p.a, ...p.b].filter(x => x !== '').length; return v === p.a.length * 2 && p.w ? 'full' : v || p.w || p.f ? 'part' : ''; };
function cardHTML(e, preview) {
  const sp = SPORTS[e.sport], w = isWr(e.sport), i = Math.min(e.cur, e.rounds - 1), p = e.picks[i];
  const pk = (field, val, label, sub, g) => `<button type="button" class="${g ? 'g' : ''}" data-do="pick" data-f="${field}" data-v="${val}" aria-pressed="${p[field] === val}">${label}<small>${sub}</small></button>`;
  return `<div class="hd"><div><h2>${w ? 'Full match' : `Round ${i + 1} of ${e.rounds}`}</h2><p class="note">${sp.name} prediction card. Fighters stay hidden until you lock.</p></div><div class="row"><button class="btn line sm" data-do="fill">Fill sample picks</button>${w ? '' : '<button class="btn line sm" data-do="copy">Copy to all rounds</button>'}<button class="btn line sm" data-do="clear">Clear card</button></div></div>
  ${w ? '<div style="height:18px"></div>' : `<div class="strip" role="group" aria-label="Rounds">${e.picks.map((q, k) => `<button type="button" data-do="round" data-i="${k}" class="${st(q) ? 'part' : ''}" ${k === i ? 'aria-current="true"' : ''} aria-label="Round ${k + 1}, ${st(q) === 'full' ? 'complete' : st(q) ? 'started' : 'empty'}">${k + 1}</button>`).join('')}</div>`}
  <div class="cor"><div class="c">Red corner</div><span class="note">Your prediction</span><div class="c g">Gold corner</div>${sp.stats.map(([c, l], k) => { const inp = s => `<input id="${s}${k}" inputmode="numeric" autocomplete="off" maxlength="3" data-s="${s}" data-k="${k}" value="${esc(p[s][k])}" placeholder="${sp.typical[k].join('–')}" aria-label="${l}, ${s === 'a' ? 'Red' : 'Gold'} corner${w ? '' : `, round ${i + 1}`}">`; return inp('a') + `<div class="l"><b>${c}</b>${l}</div>` + inp('b'); }).join('')}</div><p class="note" style="margin-top:10px">Grey numbers are a typical range for the sport, not a clue about this fight.</p>
  <fieldset class="pick"><legend>${w ? 'Who wins the match?' : 'Who wins the round?'}</legend><div class="o">${pk('w', 'A', 'Red corner', w ? '100 points if right' : 'RW 100 + RL 25 if right')}${pk('w', 'B', 'Gold corner', w ? '100 points if right' : 'RW 100 + RL 25 if right', 1)}</div></fieldset>
  <fieldset class="pick"><legend>${w ? 'How does it end?' : 'Does the fight end here? Leave blank for no'}</legend><div class="o">${w ? pk('f', 'PINFALL', 'Pinfall', '500 points if right') + pk('f', 'SUBMISSION', 'Submission', '500 points if right', 1) : pk('f', 'A', 'Red corner finish', 'KO 500 if right') + pk('f', 'B', 'Gold corner finish', 'KO 500 if right', 1)}</div></fieldset>
  ${preview ? '' : `<p class="err" id="cerr" role="alert"></p><div class="foot">${w ? '<span></span>' : `<button class="btn line" data-do="round" data-i="${i - 1}" ${i ? '' : 'disabled'}>Previous round</button>`}<div class="row">${!w && i < e.rounds - 1 ? `<button class="btn" data-do="round" data-i="${i + 1}">Next round</button>` : ''}<button class="btn gold" data-do="review">Lock my picks</button></div></div>`}`;
}
function sideHTML(e) { const c = ceiling(e.sport, e.picks), done = e.picks.filter(p => p.w).length; return `<div class="tgt"><small>Score to beat, locked</small><b>${fmt(e.target)}</b><div class="meter"><i style="width:${Math.min(100, c / e.target * 100)}%"></i></div><small>The most this card can pay: ${fmt(c)}. ${c < e.target ? 'Add more picks to have a chance.' : 'That is enough to win if it lands.'}</small></div><p class="note">${isWr(e.sport) ? (done ? 'Match winner picked.' : 'Match winner not picked yet.') : `${done} of ${e.rounds} round winners picked.`} Saved as you type.</p>${sponsor('Prediction card')}`; }
function viewChallenge() {
  const e = S.active;
  if (!e) { app.innerHTML = `<section class="band"><div class="in"><h2>No challenge in progress</h2><p style="margin:12px 0 20px">Pick a poster and we will deal you a hidden fight.</p><a class="btn gold" href="#play">Go to the fight library</a></div></section>`; return; }
  if (e.phase === 'reveal') return viewReveal(e); if (e.phase === 'watch') return viewWatch(e);
  app.innerHTML = `<section class="band"><div class="in"><h2 style="margin-bottom:6px">Mystery ${SPORTS[e.sport].name} fight</h2><p class="note" style="margin-bottom:20px">${isWr(e.sport) ? 'One full match, scheduled for 25 minutes' : `Scheduled for ${e.rounds} rounds`}.${e.repeat ? ' You have played every fight in this sport, so this one may be a repeat.' : ''}</p><div class="chal"><div class="paper" id="card">${cardHTML(e)}</div><aside class="side" id="side">${sideHTML(e)}</aside></div></div></section>`;
}
const redraw = () => { const e = S.active, c = $('#card'); if (e && c) { c.innerHTML = cardHTML(e); $('#side').innerHTML = sideHTML(e); } };
app.addEventListener('input', ev => { const t = ev.target, e = S.active; if (!t.dataset.s || !e || e.lockedAt || !$('#card')) return; const v = t.value.replace(/[^\d]/g, ''); if (v !== t.value) t.value = v; e.picks[e.cur][t.dataset.s][+t.dataset.k] = v === '' ? '' : Number(v); $('#side').innerHTML = sideHTML(e); const b = $$('.strip button')[e.cur]; if (b) b.className = st(e.picks[e.cur]) ? 'part' : ''; save(); });
function sample(sport, n) { const T = SPORTS[sport].typical, r = Math.random, fav = r() < .5 ? 'A' : 'B', fr = Math.floor(r() * n), v = () => { const a = T.map(([l, h]) => Math.round(l + (h - l) * (.15 + .35 * r()))); return a; }; return Array.from({ length: n }, (_, i) => ({ a: v(), b: v(), w: r() < .68 ? fav : fav === 'A' ? 'B' : 'A', f: i !== fr ? '' : isWr(sport) ? (r() < .7 ? 'PINFALL' : 'SUBMISSION') : fav })); }
function review() {
  const e = S.active, err = pickErrors(e.sport, e.picks, e.rounds); if (err) { $('#cerr').textContent = err; return; }
  const blank = e.picks.filter(p => st(p) !== 'full').length, c = ceiling(e.sport, e.picks);
  dlg.innerHTML = `<div class="dl"><h2>Lock these picks?</h2><p>Once locked, nothing on your card can change. Then we reveal the fight.</p><div class="pay"><div><b>${fmt(e.target)}</b>Score to beat</div><div><b>${fmt(c)}</b>The most this card can pay</div><div><b>${isWr(e.sport) ? (blank ? 'No' : 'Yes') : e.rounds - blank + ' of ' + e.rounds}</b>${isWr(e.sport) ? 'Card complete' : 'Rounds complete'}</div></div>${c < e.target ? '<p><b>This card cannot reach the target.</b> Add more picks if you want a chance to win.</p>' : ''}${blank ? '<p class="note">Blank boxes simply score nothing.</p>' : ''}<div class="row"><button class="btn gold" data-do="lock">Lock my picks</button><button class="btn line" data-do="close">Keep editing</button></div></div>`; dlg.showModal();
}

/* ---------- reveal and playback ---------- */
function viewReveal(e) { const f = fightOf(S, e.fightId); openVault(S, f, e.id); app.innerHTML = `<section class="band"><div class="rev">${poster(f, 'div')}<div><p class="note">Picks locked ${when(e.lockedAt)}</p><h2>${esc(f.a)} vs ${esc(f.b)}</h2><p style="margin:12px 0 6px">Red corner: <b>${esc(f.a)}</b><br>Gold corner: <b>${esc(f.b)}</b></p><p class="note">${[f.date, f.venue].filter(x => x && !/not recorded/i.test(x)).map(esc).join(', ')}</p><p style="margin:16px 0">Next is a simulated fight that follows the scorecard. ${f.demo ? '' : ''}</p><div class="row"><button class="btn gold" data-do="watch">Watch it score</button><button class="btn line" data-do="skipall">Skip to my result</button></div></div></div></section>`; }
const MIN = { boxing: 3, mma: 5, kickboxing: 3, bareknuckle: 2, wrestling: 25 };
/* sound and commentary listen here (sound.js); without it the fight plays silently, exactly as before */
let fx = () => 0;
const howEnds = off => /^submission$/i.test(off.method) ? 'sub' : off.method === 'PINFALL' ? 'pin' : '';
function viewWatch(e) {
  const f = fightOf(S, e.fightId), off = openVault(S, f, e.id), card = scoreCard(e.sport, off, e.picks), sp = SPORTS[e.sport], w = isWr(e.sport);
  const nm = n => esc(split(n)[1]); let r = Math.min(e.shown, off.n - 1), t = 0, rest = 0, over = false, hold = false; const DUR = w ? 15 : 7;
  app.innerHTML = `<section class="band" style="padding-top:22px"><div class="in"><div class="sb"><div class="q"><span>Your score</span><span>${e.pct ? e.pct + '% target' : 'Target'} ${fmt(e.target)}</span></div><b id="run">0</b><div class="meter"><i id="rbar"></i></div></div>
  <div class="stage"><canvas id="cv" role="img" aria-label="Animated simulation of the fight"></canvas><span class="simtag">Simulation. Not real fight footage</span>${sponsor('Fight playback')}</div>
  <div class="tick"><div class="n">${nm(f.a)}<small>Red corner</small></div><div class="cl"><span id="clk"></span><small id="rnd"></small></div><div class="n">${nm(f.b)}<small>Gold corner</small></div></div>
  <div class="lv">${sp.stats.map(([c, l], k) => `<div><b id="a_${k}">0</b><i class="l"><s id="ab_${k}"></s></i><span>${l}</span><i class="r"><s id="bb_${k}"></s></i><b id="b_${k}">0</b></div>`).join('')}</div>
  <div class="rl" id="rl" aria-live="polite"></div><div class="row" id="ctl" style="margin-top:12px"><button class="btn sm" data-do="simpause">Pause</button><button class="btn sm line" data-do="simspeed">Speed 1x</button>${w ? '' : '<button class="btn sm line" data-do="simnext">Finish round</button>'}<button class="btn sm line" data-do="skipall">Skip to my result</button></div></div></section>`;
  const maxOf = sp.stats.map((_, k) => Math.max(1, ...off.stats.flatMap(x => [x[0][k], x[1][k]])));
  const show = q => { const run = card.rounds.slice(0, e.shown).reduce((s, x) => s + x.total, 0); $('#run').textContent = fmt(run); $('#rbar').style.width = Math.min(100, run / e.target * 100) + '%'; $('#rl').innerHTML = card.rounds.slice(0, e.shown).map(x => `<div class="${x.KO || x.RW ? 'hit' : ''}">${w ? 'Match' : 'Round ' + x.r}<b>+${x.total}</b>${x.KO ? 'Finish called' : x.RW ? 'Winner called' : 'Winner missed'}</div>`).join(''); };
  const paint = (u, live) => { off.stats[r].forEach((side, s) => side.forEach((v, k) => { const id = 'ab'[s], el = $(`#${id}_${k}`), n = Math.floor(v * u + .001), was = +el.textContent; if (n !== was) { el.textContent = n; $(`#${id}b_${k}`).style.width = n / maxOf[k] * 100 + '%'; if (live && n > was && Math.random() < .55) sim.strike(s, sp.stats[k][0]); } })); const left = Math.round(MIN[e.sport] * 60 * (1 - u)); $('#clk').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; $('#rnd').textContent = w ? 'Full match' : `Round ${r + 1} of ${e.rounds}`; };
  const finish = () => { t = DUR; paint(1); if (e.shown < r + 1) { e.shown = r + 1; save(); } show(); if (r === off.n - 1) { over = true; const W = off.rw[off.n - 1], win = w ? off.rw[0] : off.fin ? off.fin.side : S_winner(off); sim.end(win === 'A' ? 0 : 1, w ? off.method === 'PINFALL' : off.fin && off.method !== 'Submission', howEnds(off)); $('#clk').textContent = off.fin || w ? 'Finish' : 'Final bell'; $('#rnd').textContent = `${esc(win === 'A' ? f.a : f.b)} wins, ${METHOD[off.method] || off.method}`; $('#ctl').innerHTML = '<button class="btn gold" data-do="skipall">See if I won</button>'; } else { rest = 1.7; sim.rest(); } fx('round', r); };
  const sim = UI.sim = mountSim($('#cv'), e.sport, { lights: true, looks: looksOf(f), moments: f.moves?.length ? f.moves : null, land: (...a) => fx('land', a), tick: dt => { fx('tick', UI.sp || 1); if (over) return; if (hold) { if (!fx('busy')) { hold = false; sim.go(); fx('bell', r); } return; } if (rest > 0) { rest -= dt; if (rest <= 0 && fx('busy')) rest = .01; if (rest <= 0) { r++; t = 0; $$('.lv s').forEach(x => x.style.width = 0); $$('.lv b').forEach(x => x.textContent = 0); paint(0); sim.go(); fx('bell', r); } return; } t += dt; if (t >= DUR) finish(); else { sim.follow(r + 1, t / DUR * MIN[e.sport] * 60); paint(t / DUR, true); fx('time', t / DUR); if (r === off.n - 1 && t > DUR - 2.4 && howEnds(off)) sim.ready((w ? off.rw[0] : off.fin.side) === 'A' ? 0 : 1, howEnds(off)); } } });
  /* Real Fight and the animation share one place in the fight. at() is the round it is on. to(n) means n rounds are done: it moves on to the next, and never goes back. */
  sim.at = () => Math.min(e.shown, off.n - 1);
  /* how far through that round it is, from 0 to 1. put(u) moves it ahead to there, and never back. */
  sim.pos = () => over ? 1 : rest > 0 ? 0 : t / DUR;
  sim.put = u => { if (over || rest > 0 || u * DUR <= t) return; t = Math.min(u, .98) * DUR; paint(t / DUR); };
  sim.to = n => { if (over || n <= e.shown) return; hold = false; rest = 0; if (n >= off.n) { r = off.n - 1; e.shown = r; finish(); return; } e.shown = n; save(); r = n; t = 0; $$('.lv s').forEach(x => x.style.width = 0); $$('.lv b').forEach(x => x.textContent = 0); show(); paint(0); sim.go(); fx('bell', r); };
  sim.next = () => { hold = false; if (!over && rest <= 0) finish(); }; show(); paint(0); hold = !!fx('start', { e, f, off, card, sim }); if (!hold) sim.go(); if (e.shown >= off.n) { hold = false; finish(); } else if (e.shown > r) r = e.shown;
}
const METHOD = { TKO: 'technical knockout', KO: 'knockout', Submission: 'submission', Decision: 'decision', PINFALL: 'pinfall', SUBMISSION: 'submission', DQ: 'disqualification', COUNT_OUT: 'count out' };
const S_winner = off => off.fin ? off.fin.side : off.rw.length === 1 ? off.rw[0] : off.winner || ([...off.rw].filter(x => x === 'A').length >= off.rw.length / 2 ? 'A' : 'B');

/* ---------- results: see proof.js ---------- */
function viewResult() {}
function viewRecord() {
  const E = S.entries, w = E.filter(e => e.win).length, best = Math.max(0, ...E.map(e => e.score - e.target));
  app.innerHTML = `<section class="band"><div class="in"><h2 style="margin-bottom:20px">My playing record</h2>${E.length ? `<div class="kpi">${[[E.length, 'Challenges played'], [w, 'Wins'], [E.length - w, 'Losses'], [fmt(E.reduce((t, e) => t + e.score, 0) / E.length | 0), 'Average score'], ['+' + fmt(best), 'Best margin']].map(([n, l], i) => `<div class="${i === 1 ? 'hot' : ''}"><b>${n}</b>${l}</div>`).join('')}</div><table class="stack"><thead><tr><th>Fight</th><th>Sport</th><th class="num">Score</th><th class="num">Target</th><th>Result</th><th class="num">Demo coins</th><th></th></tr></thead><tbody>${E.map(e => { const f = fightOf(S, e.fightId); return `<tr><td data-l="Fight">${esc(f.a)} vs ${esc(f.b)}</td><td data-l="Sport">${SPORTS[e.sport].name}</td><td class="num" data-l="Score">${fmt(e.score)}</td><td class="num" data-l="Target">${fmt(e.target)}</td><td data-l="Result"><span><span class="tagx ${e.win ? 'w' : ''}">${e.win ? 'Win' : 'Loss'}</span></span></td><td class="num" data-l="Demo coins">+${e.coins}</td><td data-l="Details"><button class="btn sm line" data-do="result" data-id="${e.id}">Open scorecard</button></td></tr>`; }).join('')}</tbody></table>` : `<p style="margin-bottom:20px">You have not finished a challenge yet. Your wins, losses and scorecards will be kept here.</p>`}<div class="row" style="margin-top:24px"><a class="btn gold" href="${S.active ? '#challenge' : '#play'}">${S.active ? 'Resume my challenge' : 'Play a challenge'}</a></div></div></section>`;
}

/* ---------- actions ---------- */
const ACT = {
  sport: d => { UI.sport = d.id; if ($('#car')) { $$('.chips button').forEach(b => b.ariaPressed = b.dataset.id === d.id); drawCar(); } },
  prev: () => move(-1), next: () => move(1), auto: () => { auto = !auto; $('#auto').innerHTML = auto ? PAUSEIC : PLAYIC; $('#auto').ariaLabel = auto ? 'Pause rotation' : 'Start rotation'; },
  poster: d => { load(); if (S.active) { dlg.innerHTML = `<div class="dl"><h2>You already have a fight waiting</h2><p>Finish your ${SPORTS[S.active.sport].name} challenge first. One challenge runs at a time, and it cannot be swapped.</p><div class="row"><button class="btn gold" data-do="gochal">Resume my challenge</button><button class="btn line" data-do="close">Keep browsing</button></div></div>`; dlg.showModal(); } else openRules(d.id); },
  close: () => dlg.close(), gochal: () => { dlg.close(); go('challenge'); },
  deal: d => { try { assign(S, d.id); save(); dlg.close(); go('challenge'); } catch (e) { save(); dlg.innerHTML = `<div class="dl"><h2>No fight to deal right now</h2><p>${esc(e.message)}</p><div class="row"><button class="btn" data-do="close">Back to posters</button></div></div>`; } },
  round: d => { S.active.cur = Math.max(0, Math.min(S.active.rounds - 1, +d.i)); save(); redraw(); $('#card').scrollIntoView({ block: 'nearest' }); },
  pick: d => { const p = S.active.picks[S.active.cur]; p[d.f] = p[d.f] === d.v ? '' : d.v; save(); redraw(); $(`#card [data-f="${d.f}"][data-v="${d.v}"]`)?.focus(); },
  fill: () => { S.active.picks = sample(S.active.sport, S.active.rounds); save(); redraw(); }, clear: () => { S.active.picks = blankCard(S.active.sport, S.active.rounds); save(); redraw(); },
  copy: () => { const e = S.active, p = e.picks[e.cur]; e.picks = e.picks.map(() => ({ ...JSON.parse(JSON.stringify(p)), f: '' })); e.picks[e.cur].f = p.f; save(); redraw(); toast('Copied to every round. The finish stays on this round only.'); },
  review, lock: () => { const mine = S.active; load(); const e = S.active; if (e && !e.lockedAt && mine && mine.id === e.id) e.picks = mine.picks; guard(() => { lockCard(S, mine.id, mine.picks); save(); }); dlg.close(); go('challenge'); },
  watch: () => { S.active.phase = 'watch'; save(); route(); },
  skipall: () => guard(() => { const e = settle(S, S.active.id); save(); UI.result = e.id; go('result'); }),
  simpause: (d, b) => { UI.sim.pause(!UI.sim.isPaused()); b.textContent = UI.sim.isPaused() ? 'Resume' : 'Pause'; }, simnext: () => UI.sim.next(),
  simspeed: (d, b) => { UI.sp = UI.sp === 1 || !UI.sp ? 2 : UI.sp === 2 ? 4 : 1; UI.sim.speed(UI.sp); b.textContent = `Speed ${UI.sp}x`; },
  result: d => { UI.result = d.id; go('result'); },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-do]'); if (!b || b.disabled || b.tagName === 'INPUT' || b.tagName === 'SELECT') return; const f = ACT[b.dataset.do]; if (f) guard(() => f(b.dataset, b)); });
document.addEventListener('change', ev => { const b = ev.target.closest('input[data-do],select[data-do]'); if (b && ACT[b.dataset.do]) guard(() => ACT[b.dataset.do](b.dataset, b)); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const VIEWS = { play: viewPlay, challenge: viewChallenge, result: viewResult, record: viewRecord };
function route() {
  $('#toast').textContent = '';
  if (UI.sim) { UI.sim.stop(); UI.sim = null; UI.sp = 1; } if (dlg.open) dlg.close();
  const h = location.hash.slice(1) || 'play', top = h.split('-')[0]; $$('.top nav a').forEach(a => { const on = a.hash === '#' + ({ challenge: 'play', result: 'record' }[top] || top); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  try { (VIEWS[top] || viewPlay)(h); } catch (e) { console.error(e); notify(S, 'alert', 'A screen error was caught and the player was returned to the library: ' + String(e.message).slice(0, 120)); if (S.active && top === 'challenge' && !fightOf(S, S.active.fightId)) S.active = null; save(); app.innerHTML = `<section class="band"><div class="in"><h2>That screen hit a problem</h2><p style="margin:12px 0 20px">Your progress is safe and the owner has been notified.</p><a class="btn gold" href="#play">Back to the fight library</a></div></section>`; }
  scrollTo(0, 0); purse();
}
function boot() { const start = d => { load(); if (memOnly && sane(d)) S = d; addEventListener('hashchange', route); route(); }; const h = window.claude?.hot; h?.snapshot?.(() => S); h?.ready ? h.ready(start) : start(h?.data); }
