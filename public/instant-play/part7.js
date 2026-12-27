/* Full Part 6 brief: play modes, dashboard, leaderboards, owner tools, intake and Switch Experience.
   Loaded last, just before checks.js. */
const cfg = () => cfgOf(S), usd = n => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/* ---------- sample players: free and paid, spread over the last week ---------- */
samples = function () {
  if (sampleRows) return sampleRows; let s = 4242; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, keep = Math.random, now = Date.now(), rows = []; Math.random = r;
  const ok = LIBRARY.slice(0, 30), goal = Object.fromEntries(ok.map(f => [f.id, targetAt(maxOfFight(f), DEFAULTS.pct)]));
  const play = (i, who, at) => { const f = ok[Math.floor(r() * ok.length)], c = scoreCard(f.sport, unseal(f.x), sample(f.sport, f.rounds)), target = goal[f.id], win = c.total >= target, mode = r() < .35 ? 'paid' : 'free'; rows.push({ id: 's' + i, who, fightId: f.id, sport: f.sport, target, score: c.total, win, at, mode, fee: mode === 'paid' ? 5 : 0, prize: 0, coins: 50 + (win ? 500 : 0) }); };
  try { for (let i = 0; i < 72; i++) play(i, 'Sample player ' + (1 + Math.floor(r() * 12)), now - Math.pow(i / 72, 1.3) * 9 * 864e5 - 6e5); for (let i = 0; i < 7; i++) play('x' + i, 'Sample player 4', now - 5 * 36e5 - i * 7e4); } finally { Math.random = keep; }
  return sampleRows = rows.sort((a, b) => b.at - a.at);
};

/* ---------- choosing how to play ---------- */
function problem(e) { dlg.innerHTML = `<div class="dl"><h2>${e.code === 'NO_BALANCE' ? 'Simulated balance is low' : 'No challenge right now'}</h2><p>${esc(e.message)}</p><div class="row">${e.code === 'NO_BALANCE' ? '<button class="btn gold" data-do="topup">Add pretend $50</button>' : ''}<button class="btn line" data-do="close">Close</button></div></div>`; if (!dlg.open) dlg.showModal(); }
Object.assign(ACT, {
  deal: d => { try { assign(S, d.id || null, Math.random, d.sport, d.mode || 'free'); save(); dlg.close(); go('challenge'); } catch (e) { if (!e.code) throw e; save(); problem(e); } },
  topup: () => { (S.sim ||= []).unshift({ at: Date.now(), amount: 50, why: 'Pretend money added' }); save(); dlg.close(); toast('Added a pretend $50.'); },
});
/* ---------- reveal and result extras ---------- */
const revealBase = viewReveal;
viewReveal = function (e) {
  revealBase(e); const f = fightOf(S, e.fightId), box = $('.rev>div:last-child .row'); let h = ''; if (e.max) h += `<div class="terms" style="margin-bottom:16px"><div class="t"><small>${e.open === false ? 'Your target, now open' : 'Your target'}</small><b>${fmt(e.target)}</b><span>points or more to win</span></div><div style="grid-column:span 2"><small>Most this fight can pay</small><b>${fmt(e.max)}</b><span>${e.pct}% of that is your target</span></div></div>`;
  if (f.ia || f.ib) h += `<p class="note" style="margin-bottom:14px">${esc([f.ia && `${f.a}: ${f.ia}`, f.ib && `${f.b}: ${f.ib}`].filter(Boolean).join('. '))}</p>`;
  if (h) box.insertAdjacentHTML('beforebegin', h); revealWays(e);
};
VIEWS.result = () => viewResult();

/* ---------- leaderboards ---------- */
const LB = { mode: 'free', per: 'all', sport: 'all' }, PERIODS = { day: 'Daily', week: 'Weekly', all: 'All time', high: 'High scores' };
let lbPlays = o => allPlays().filter(p => modeOf(p) === o.mode && (o.sport === 'all' || p.sport === o.sport) && (o.per === 'day' ? p.at >= startOfDay() : o.per === 'week' ? p.at >= startOfDay() - 6 * 864e5 : true));
board = function (sport = 'all', mode = 'free', per = 'all') {
  const by = {}; for (const p of lbPlays({ sport, mode, per })) { const r = by[p.who] ||= { who: p.who, n: 0, w: 0, pts: 0, high: 0 }; r.n++; r.w += p.win ? 1 : 0; r.pts += p.score; r.high = Math.max(r.high, p.score); }
  return Object.values(by).sort((a, b) => b.pts - a.pts || b.w - a.w).map((r, i) => ({ ...r, rank: i + 1 }));
};
const seg = (act, obj, cur, label) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(obj).map(([k, n]) => `<button type="button" data-do="${act}" data-id="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
function lbBody() {
  if (LB.per === 'high') { const L = lbPlays(LB).sort((a, b) => b.score - a.score).slice(0, 15); return L.length ? `<table class="lb"><thead><tr><th class="num">Rank</th><th>Player</th><th>Sport</th><th class="num">Score</th><th class="num x">Date</th></tr></thead><tbody>${L.map((p, i) => `<tr class="${p.who === 'You' ? 'me' : ''}"><td class="num"><b>${i + 1}</b></td><td>${esc(whoLabel(p.who))}</td><td>${SPORTS[p.sport].name}</td><td class="num">${fmt(p.score)}</td><td class="num x">${when(p.at)}</td></tr>`).join('')}</tbody></table>` : ''; }
  const R = board(LB.sport, LB.mode, LB.per); return R.length ? boardTable(R) : '';
}
const lbControls = () => `<div class="lbc">${seg('lbmode', { free: 'Free play', paid: 'Paid, simulated' }, LB.mode, 'Competition')}${seg('lbper', PERIODS, LB.per, 'Period')}</div>${sportChips('lbsport', LB.sport)}<div style="margin-top:18px">${lbBody() || `<p class="paper">No ${LB.sport === 'all' ? '' : SPORTS[LB.sport].name + ' '}scores here yet${LB.per === 'day' ? ' today' : ''}. The first finished challenge takes the top spot.</p>`}</div><p class="note" style="margin:16px 0 22px">Free and paid scores are never mixed. FANTASY MMADNESS customers who have played.</p>`;
VIEWS.leaderboard = () => { const me = board(LB.sport, LB.mode, LB.per === 'high' ? 'all' : LB.per).find(r => r.who === 'You'); app.innerHTML = `<section class="band"><div class="in"><h2>Leaderboards</h2><p style="margin:8px 0 18px">${me ? `You are number ${me.rank} on this board.` : 'Finish a challenge to join this board.'}</p>${lbControls()}<button class="btn gold" data-do="playnow">Play now</button></div></section>`; };
for (const k of ['mode', 'per', 'sport']) ACT['lb' + k] = d => { LB[k] = d.id; keepY(() => {}); };

/* ---------- customer dashboard ---------- */
VIEWS.record = () => {
  const E = S.entries, m = myStats(), cnt = {}; E.forEach(e => cnt[e.sport] = (cnt[e.sport] || 0) + 1);
  const fav = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0], rk = md => board('all', md).find(r => r.who === 'You')?.rank, coins = S.tx.reduce((t, x) => t + x.amount, 0), B = badgeState();
  app.innerHTML = `<section class="band redb"><div class="in dash"><div><p>My dashboard</p><h2>${RANKS[rankOf(m.pts)][1]}</h2><p>${m.n ? `${m.wins} ${m.wins === 1 ? 'win' : 'wins'} from ${m.n} ${m.n === 1 ? 'challenge' : 'challenges'}.` : 'Your record starts with your first challenge.'}</p></div><div class="purse2"><i class="coin">FM</i><b>${fmt(coins)}</b><span>demo FM COINS</span></div><div>${S.active ? `<p>Unfinished ${SPORTS[S.active.sport].name} challenge, ${S.active.open === false ? S.active.pct + '% needed' : 'target ' + fmt(S.active.target)}.</p><a class="btn gold big" href="#challenge">Resume my challenge</a>` : '<button class="btn gold big" data-do="playnow">Play now</button>'}</div></div></section>
  <section class="band"><div class="in"><div class="kpi">${[[m.n, 'Challenges played'], [m.wins, 'Wins', 1], [m.n - m.wins, 'Losses'], [m.rate + '%', 'Win percentage'], [m.streak, 'Current win streak'], [fmt(m.high), 'Highest score'], [fmt(m.n ? m.pts / m.n | 0 : 0), 'Average score'], [fav ? SPORTS[fav[0]].name : 'None yet', 'Favorite sport'], [rk('free') ? '#' + rk('free') : 'None yet', 'Free leaderboard'], [rk('paid') ? '#' + rk('paid') : 'None yet', 'Paid leaderboard']].map(([n, l, h]) => `<div class="${h ? 'hot' : ''}"><b>${n}</b>${l}</div>`).join('')}</div>
  <h2 class="sm">Available challenges</h2><div class="avail">${Object.keys(SPORTS).map(k => { const n = cfg().open && cfg().sports[k] ? eligible(S, k).filter(f => !E.some(e => e.fightId === f.id)).length : -1; return `<button type="button" data-do="playsport" data-id="${k}" ${n < 0 || !eligible(S, k).length ? 'disabled' : ''}><b>${SPORTS[k].name}</b><span>${n < 0 ? 'Closed right now' : n ? `${n} new mystery ${n === 1 ? 'fight' : 'fights'}` : eligible(S, k).length ? 'All played, repeats open' : 'No challenges available right now'}</span></button>`; }).join('')}</div>
  <h2 class="sm" style="margin-top:36px">Achievements</h2><p class="note">${B.filter(b => b.got).length} of ${B.length} earned.</p><ul class="badges">${B.map(badgeHTML).join('')}</ul>
  <h2 class="sm" style="margin:36px 0 12px">Challenge history</h2>${E.length ? `<table class="stack"><thead><tr><th>Fight</th><th>Sport</th><th>Mode</th><th class="num">Score</th><th class="num">Target</th><th>Result</th><th class="num">Demo coins</th><th></th></tr></thead><tbody>${E.map(e => { const f = fightOf(S, e.fightId); return `<tr><td data-l="Fight">${esc(f.a)} vs ${esc(f.b)}</td><td data-l="Sport">${SPORTS[e.sport].name}</td><td data-l="Mode">${modeOf(e) === 'paid' ? 'Paid, simulated' : 'Free'}</td><td class="num" data-l="Score">${fmt(e.score)}</td><td class="num" data-l="Target">${fmt(e.target)}</td><td data-l="Result"><span><span class="tagx ${e.win ? 'w' : ''}">${e.win ? 'Win' : 'Loss'}</span></span></td><td class="num" data-l="Demo coins">+${e.coins}</td><td data-l="Details"><button class="btn sm line" data-do="result" data-id="${e.id}">Open scorecard</button></td></tr>`; }).join('')}</tbody></table>` : '<p>Finished challenges and their scorecards will be kept here.</p>'}
  <p class="note" style="margin-top:20px">Pretend balance for simulated paid challenges: ${usd(balance(S))}.</p></div></section>`;
};

/* ---------- owner: settings ---------- */
const sw = (k, on, label) => `<label class="sw"><input type="checkbox" data-do="cfgsw" data-k="${k}" ${on ? 'checked' : ''}>${label}</label>`;
const nf = (k, v, label, hint = '') => `<label class="fd">${label}<input class="f" inputmode="decimal" id="c_${k.replace('.', '_')}" data-do="cfgnum" data-k="${k}" value="${v}"><span class="note">${hint}</span></label>`;
function setts() {
  const c = cfg();
  return `<h3>Availability</h3><div class="row" style="gap:6px 28px;margin:8px 0 24px">${sw('open', c.open, 'Instant Play is open')}${sw('freeOn', c.freeOn, 'Free challenges')}${sw('paidOn', c.paidOn, 'Paid challenges (simulated)')}</div>
  <h3>Winning threshold</h3><p style="margin:6px 0 12px;max-width:72ch">Each fight has its own target: this percentage of the most points that fight can pay, rounded up. The same percentage applies to every customer and every sport.</p>
  <div class="fm" style="margin-bottom:14px">${nf('pct', c.pct, 'Winning threshold (%)', 'From 10 to 100. You approved testing 60.')}<div style="grid-column:span 4;align-content:center"><span class="note">Scoring rules</span><p>Your original FANTASY MMADNESS scoring. Point values and knockout picks are fixed and cannot be changed here.</p></div></div>
  <div style="margin-bottom:14px">${sw('showTarget', c.showTarget, 'Show the exact target before the card is submitted')}<p class="note">Off is safer. The exact number can identify the hidden fight. <a href="#owner-analysis">See the test</a></p></div>
  <div class="tg">${Object.keys(SPORTS).map(k => { const T = eligible(S, k).map(f => targetOf(S, f)); return `<div>${sw('sports.' + k, c.sports[k], `<b>${SPORTS[k].name}</b>`)}<p class="note">${T.length ? `${T.length} fights. Targets run from ${fmt(Math.min(...T))} to ${fmt(Math.max(...T))}.` : 'No fights ready.'}</p></div>`; }).join('')}</div><p style="margin-top:12px"><a href="#owner-analysis">See how hard this is for players</a></p>
  <h3 style="margin-top:30px">Rewards and entry</h3><div class="fm" style="margin-top:12px">${nf('play', c.play, 'FM COINS for finishing')}${nf('win', c.win, 'Extra FM COINS for a win')}${nf('max', c.max, 'Challenges per day, per mode', '0 means no limit.')}${nf('fee', c.fee, 'Paid entry, simulated ($)')}${nf('prize', c.prize ?? '', 'Prize for a win, simulated ($)', 'Leave blank until you decide.')}${nf('minFree', c.minFree, 'Free challenges needed before paid')}</div><p class="note" style="margin-top:16px">Changes apply to new challenges. One already in progress keeps its target, entry and rewards.</p><button class="btn line" style="margin-top:14px" data-do="cfgreset">Restore starting settings</button>`;
}
const setPath = (o, k, v) => { const p = k.split('.'); if (p[1]) o[p[0]][p[1]] = v; else o[p[0]] = v; }, getPath = (o, k) => k.split('.').reduce((x, y) => x[y], o);
function trySetting(k, v) { setPath(cfg(), k, v); record(S, 'owner', `Setting changed: ${{ pct: 'winning threshold', showTarget: 'show target early', fee: 'entry fee' }[k] || k.replace('.', ' ')} is now ${v ?? 'not decided'}`); save(); return ''; }
Object.assign(ACT, {
  cfgsw: (d, b) => { const e = trySetting(d.k, b.checked); keepY(() => {}); e && toast(e); }, cfgsel: (d, b) => { const e = trySetting(d.k, b.value); keepY(() => {}); toast(e || 'Saved.'); },
  cfgnum: (d, b) => { const t = b.value.trim(); if (d.k === 'prize' && t === '') { trySetting('prize', null); keepY(() => {}); return toast('Prize marked as not decided.'); } const money = d.k === 'fee' || d.k === 'prize', v = +t, bad = t === '' || !Number.isFinite(v) || v < 0 || v > 1e5 || (!money && !Number.isInteger(v)) || (d.k === 'pct' && (v < 10 || v > 100)) || (d.k === 'fee' && v <= 0); const e = bad ? (d.k === 'pct' ? 'Use a whole number from 10 to 100.' : d.k === 'fee' ? 'Use an amount above zero.' : 'Use a whole number, zero or higher.') : trySetting(d.k, v); if (e) b.value = getPath(cfg(), d.k); keepY(() => {}); toast(e || 'Saved.'); },
  cfgreset: () => { S.cfg = null; cfg(); save(); keepY(() => {}); toast('Starting settings restored.'); },
});

/* ---------- owner: overview, performance and revenue ---------- */
const ovwBase = ovw;
ovw = function () {
  const P = allPlays(), paid = P.filter(p => modeOf(p) === 'paid'), inn = paid.reduce((t, p) => t + (p.fee || 0), 0), out = paid.reduce((t, p) => t + (p.win ? p.prize || 0 : 0), 0), sus = suspicious(P, logOf(S));
  return `<div class="simbar"><b>No real money.</b> Any dollar amounts here are simulated.</div>${ovwBase()}
  <h3 style="margin-top:34px">Simulated revenue</h3><div class="kpi" style="margin-top:12px">${[[paid.length, 'Paid challenges'], [usd(inn), 'Entries taken'], [out || cfg().prize ? usd(out) : 'Not set', 'Prizes given'], [out || cfg().prize ? usd(inn - out) : 'Not set', 'Left after prizes', 1], [P.length - paid.length, 'Free challenges']].map(([n, l, h]) => `<div class="${h ? 'hot' : ''}"><b>${n}</b>${l}</div>`).join('')}</div>${inn < out ? '<p class="note" style="margin:-14px 0 24px">At these settings prizes cost more than entries bring in.</p>' : ''}
  <h3>Challenge performance</h3><table class="stack" style="margin-top:10px"><thead><tr><th>Sport</th><th class="num">Played</th><th class="num">Wins</th><th class="num">Losses</th><th class="num">Average score</th><th class="num">Threshold</th></tr></thead><tbody>${Object.keys(SPORTS).map(k => { const L = P.filter(p => p.sport === k), w = L.filter(p => p.win).length; return `<tr><td data-l="Sport">${SPORTS[k].name}</td><td class="num" data-l="Played">${L.length}</td><td class="num" data-l="Wins">${w}</td><td class="num" data-l="Losses">${L.length - w}</td><td class="num" data-l="Average">${fmt(L.length ? L.reduce((t, p) => t + p.score, 0) / L.length | 0 : 0)}</td><td class="num" data-l="Threshold">${cfg().pct}%</td></tr>`; }).join('')}</tbody></table>${sus.length ? `<p style="margin-top:20px"><a class="btn line" href="#owner-activity">${sus.length} suspicious ${sus.length === 1 ? 'pattern' : 'patterns'} to review</a></p>` : ''}`;
};
function activity() {
  const sus = suspicious(allPlays(), logOf(S)), L = logOf(S);
  return `<h3>Suspicious patterns</h3><p class="note" style="margin:6px 0 12px">Watches for very fast play, the same card sent again and again, and repeated tries to resubmit.</p>${sus.length ? `<ul class="al">${sus.map(x => `<li class="alert"><b>${esc(x.who)}</b>. ${esc(x.what)}.${x.who.startsWith('Sample') ? '<small>Made-up example, so you can see the check working.</small>' : ''}</li>`).join('')}</ul>` : '<p>Nothing unusual.</p>'}
  <h3 style="margin-top:30px">Activity record</h3><p class="note" style="margin:6px 0 12px">Entries, scores and owner changes, with the account that made them. Newest first.</p>${L.length ? `<table class="stack"><thead><tr><th>When</th><th>What happened</th><th>Challenge</th></tr></thead><tbody>${L.slice(0, 60).map(x => `<tr><td data-l="When">${when(x.at)}</td><td data-l="Event">${esc(x.text)}</td><td data-l="Challenge">${x.entry ? esc(x.entry.slice(-6)) : 'Not linked'}</td></tr>`).join('')}</tbody></table>` : '<p>No activity yet. Play a challenge and it appears here.</p>'}`;
}

/* ---------- owner: intake ---------- */
function intake() {
  const L = library(S), n = f => L.filter(f).length, run = S.intake;
  return `<div class="simbar"><b>Demonstration.</b> The search list is built in. No website is contacted.</div><div class="kpi">${[[L.length, 'Fights in library'], [pool(S).length, 'Active', 1], [n(f => f.status !== 'approved'), 'Waiting for approval'], [L.length - pool(S).length - n(f => f.status !== 'approved'), 'Off or blocked'], [n(f => f.ver), 'Round numbers verified']].map(([a, b, h]) => `<div class="${h ? 'hot' : ''}"><b>${a}</b>${b}</div>`).join('')}</div>
  <div class="hdr"><div><h3>Find past fights</h3><p class="note">Each fight found goes through every check. None can go live without your approval.</p></div><button class="btn gold" data-do="discover">${run ? 'Search again' : 'Find fights'}</button></div>
  ${run ? `<div class="ing">${FEED.map(c => { const v = vet(S, c); return `<article><div><h3>${esc(c.a)} vs ${esc(c.b)}</h3><p class="note">${esc(c.date)}. ${esc(c.venue)}. Listed as ${esc(c.type.toLowerCase())}.</p></div><ul>${v.T.map(([t, ok, y, no]) => `<li class="${ok ? 'y' : 'n'}"><b>${t}</b>${esc(ok ? y : no)}</li>`).join('')}<li class="y"><b>Poster</b>Drawn until you upload a photo</li></ul><div>${v.here ? `<span class="tagx on">${v.here.status === 'approved' ? 'In your library' : 'Waiting for approval'}</span><button class="btn line sm" data-do="edit" data-id="${v.here.id}">Open</button>` : v.ok ? `<span class="tagx on">Passed</span><button class="btn sm" data-do="ingest" data-id="${c.id}">Send for approval</button>` : '<span class="tagx x">Blocked</span>'}</div></article>`; }).join('')}</div>` : ''}`;
}
Object.assign(ACT, {
  discover: () => { S.intake = Date.now(); record(S, 'owner', `Fight search found ${FEED.length} fights`); save(); keepY(() => {}); toast(`${FEED.length} fights found. ${FEED.filter(c => vet(S, c).ok).length} passed every check.`); },
  ingest: d => { const c = FEED.find(x => x.id === d.id), v = vet(S, c); if (!v.ok || v.here) return toast('This fight cannot be added.'); const off = makeStats(v.sport, c.rounds, c.win, c.method, c.fr); off.winner = c.win; if (officialErrors(v.sport, off, c.rounds).length) return toast('Its scores did not pass the check.'); S.added.push({ id: uid('f'), feed: c.id, sport: v.sport, a: c.a, b: c.b, date: c.date, venue: c.venue, rounds: c.rounds, on: false, status: 'scored', video: 'simulation', style: S.added.length * 5 % 24, demo: true, x: seal(off) }); record(S, 'owner', `${c.a} vs ${c.b} sent for approval`); save(); keepY(() => {}); toast('Sent for approval. It is not live yet.'); },
});

/* ---------- owner: fight details ---------- */
const editBase = edit;
edit = function () {
  const f = fightOf(S, UI.own.id), h = editBase(); if (!f) return h;
  const F = (k, l, m, p = '') => `<label class="fd">${l}<input class="f" id="d_${k}" maxlength="${m}" value="${esc(f[k] || '')}" placeholder="${p}"></label>`;
  return h + `<h3 style="margin:34px 0 12px">Fight details</h3><div class="fm">${F('a', 'Red corner', 34)}${F('b', 'Gold corner', 34)}${F('date', 'Date', 24)}${F('venue', 'Venue', 48)}${F('ia', 'About the red corner', 90, 'Record, nickname or style')}${F('ib', 'About the gold corner', 90, 'Record, nickname or style')}<label class="fd w6">Official video link<input class="f" id="d_vurl" type="url" maxlength="300" value="${esc(f.vurl || '')}" placeholder="${f.src === 'registry' ? 'No video. The animation is used.' : 'https://'}" ${f.src === 'registry' ? 'readonly' : ''}><span class="note">${f.src === 'registry' ? 'This follows the Shadow Fight Registry. To change it, open Shadow fights in the main back office and use Fight Video Management.' : 'Shown to players only after their picks are locked.'}</span></label></div><div class="row" style="margin-top:14px"><button class="btn gold" data-do="savedet" data-id="${f.id}">Save details</button><label class="sw"><input type="checkbox" data-do="setver" data-id="${f.id}" ${f.ver ? 'checked' : ''}>I checked the round numbers against an official source</label></div><p class="note" style="margin-top:12px">Scoring card: ${SPORTS[f.sport].name}, ${SPORTS[f.sport].stats.map(x => x[0]).join(', ')}. It always follows the sport, which you can change in the Fight library tab.</p>`;
};
Object.assign(ACT, {
  savedet: d => { const v = k => $('#d_' + k).value.trim(), u = v('vurl'); if (!v('a') || !v('b') || v('a').toLowerCase() === v('b').toLowerCase()) return toast('Enter two different fighter names.'); if (u) { let ok = false; try { ok = new URL(u).protocol === 'https:'; } catch (e) { /* not a link */ } if (!ok) return toast('The video link must start with https://'); } keepY(() => { setFight(S, d.id, Object.fromEntries(['a', 'b', 'date', 'venue', 'ia', 'ib', 'vurl'].map(k => [k, v(k)]))); record(S, 'owner', `Details changed for ${v('a')} vs ${v('b')}`); save(); }); toast('Details saved.'); },
  setver: (d, b) => { setFight(S, d.id, { ver: b.checked }); save(); toast(b.checked ? 'Marked as verified.' : 'Marked as not verified.'); },
  pcard: d => { const f = fightOf(S, d.id); const e = { sport: f.sport, rounds: f.rounds, cur: 0, tried: false, picks: blankCard(f.sport, f.rounds) }, draw = () => { dlg.innerHTML = `<div class="paper">${cardHTML(e, true)}<p class="note" style="margin:14px 0">Try it out. Nothing here is saved.</p><button class="btn" data-do="close">Close</button></div>`; $$('.hd .row,.strip', dlg).forEach(x => x.remove()); $$('[data-do=pick]', dlg).forEach(b => { b.removeAttribute('data-do'); b.onclick = () => { e.picks[0][b.dataset.f] = b.dataset.v; draw(); }; }); $$('input', dlg).forEach(x => { x.oninput = () => { e.picks[0][x.dataset.s][+x.dataset.k] = x.value; }; x.id = 'p_' + x.id; }); }; draw(); dlg.showModal(); },
});
spons = function () { return `<h3>Sponsor spaces</h3><p style="margin:10px 0">Labeled placeholders show where a paying sponsor would appear.</p><label class="sw"><input type="checkbox" data-do="spon" ${S.sponsors ? 'checked' : ''}>Show sponsor spaces to players</label><h3 style="margin-top:30px">Before real paid contests</h3><p style="margin:10px 0">Paid challenges here are pretend. There is no payment code. Going live would first need:</p><ul class="tight"><li>Legal review of paid contests, state by state</li><li>Age and location checks</li><li>An approved payment processor and refund process</li><li>Responsible-play limits and self-exclusion</li><li>Your written approval</li></ul>`; };

const OWN7 = [['owner', 'Overview', () => ovw()], ['owner-settings', 'Challenge settings', setts], ['owner-library', 'Fight library', () => lib()], ['owner-intake', 'Find fights', intake], ['owner-add', 'Add a fight', () => add()], ['owner-players', 'Players', () => players()], ['owner-boards', 'Leaderboards', lbControls], ['owner-rewards', 'Rewards', () => rewards()], ['owner-activity', 'Activity', activity], ['owner-alerts', 'Alerts', () => alertsV()], ['owner-sponsors', 'Sponsors', () => spons()]];
VIEWS.owner = h => { const t = h === 'owner-edit' ? ['owner-library', '', () => edit()] : OWN7.find(o => o[0] === h) || OWN7[0]; app.innerHTML = `<section class="band" style="padding-top:30px"><div class="in"><h2>Owner back office</h2><p class="note">For FM INSTANT PLAY only. It does not change your live fights, scores, payments or affiliates.</p><nav class="tabs" aria-label="Back office">${OWN7.map(([k, n]) => `<a href="#${k}" ${t[0] === k ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>${t[2]()}</div></section>`; const a = $('.tabs [aria-current]'), n = $('.tabs'); if (a) n.scrollLeft = a.offsetLeft - n.clientWidth / 2; };

/* ---------- Switch Experience ---------- */
const NAVS = { customer: [['play', 'Play'], ['library', 'Fight library'], ['leaderboard', 'Leaderboards'], ['rewards', 'Rewards'], ['record', 'My dashboard']], owner: [['owner', 'Back office'], ['checks', 'Test results']] };
const routeBase = route;
route = function () {
  COINS.win = cfg().win; COINS.play = cfg().play;
  const top = (location.hash.slice(1) || 'play').split('-')[0], own = top === 'owner' || top === 'checks', cur = { challenge: 'play', result: 'record' }[top] || top;
  $('.top nav').innerHTML = NAVS[own ? 'owner' : 'customer'].map(([k, n]) => `<a href="#${k}" ${k === cur ? 'aria-current="page"' : ''}>${n}</a>`).join('');
  $('#switch').innerHTML = `<a href="#play" ${own ? '' : 'aria-current="true"'}>Customer</a><a href="#owner" ${own ? 'aria-current="true"' : ''}>Owner</a>`;
  routeBase();
};
addEventListener('offline', () => toast('Connection lost. Your challenge is saved on this device.')); addEventListener('online', () => toast('You are back online. Carry on where you left off.'));
