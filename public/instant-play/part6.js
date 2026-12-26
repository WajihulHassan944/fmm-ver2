/* Part 6: ranks, achievements, leaderboards, rewards and achievements.
   Loaded after app.js and owner.js. Uses their helpers and never contacts a server. */
const SURPRISE = 'The fights displayed in our library showcase previous combat sports events. Your mystery fight will be randomly selected from your chosen combat sport. Every challenge is a new opportunity to test your prediction skills.';
const SPORT_ART = { boxing: '50% 12%', mma: '50% 15%', kickboxing: '30% 20%', bareknuckle: '50% 20%', wrestling: '50% 30%' };
const statNames = k => SPORTS[k].stats.map(x => x[1].toLowerCase()).join(', ');
const waitingDialog = () => { dlg.innerHTML = `<div class="dl"><h2>You already have a fight waiting</h2><p>Finish your ${SPORTS[S.active.sport].name} challenge first. One challenge runs at a time, and it cannot be swapped.</p><div class="row"><button class="btn gold" data-do="gochal">Resume my challenge</button><button class="btn line" data-do="close">Keep browsing</button></div></div>`; if (!dlg.open) dlg.showModal(); };

/* ---------- player numbers ---------- */
function myStats() {
  const E = S.entries, wins = E.filter(e => e.win).length; let streak = 0, best = 0, run = 0;
  for (const e of E) { if (!e.win) break; streak++; }
  for (const e of E) { run = e.win ? run + 1 : 0; best = Math.max(best, run); }
  return { n: E.length, wins, rate: E.length ? Math.round(wins / E.length * 100) : 0, pts: E.reduce((t, e) => t + e.score, 0), streak, best, high: Math.max(0, ...E.map(e => e.score)), sports: new Set(E.map(e => e.sport)).size };
}
const RANKS = [[0, 'Prospect'], [1500, 'Contender'], [5000, 'Main Event'], [12000, 'Champion']];
const rankOf = p => RANKS.reduce((r, x, i) => p >= x[0] ? i : r, 0);
const BADGES = [
  ['1', 'First bell', 'Finish one challenge', m => [m.n, 1]],
  ['W', 'Beat the score', 'Reach a target score', m => [m.wins, 1]],
  ['KO', 'Finish caller', 'Call the exact finish', () => [S.entries.filter(e => e.sum.KO).length, 1]],
  ['3', 'Hot streak', 'Win three in a row', m => [m.best, 3]],
  ['RW', 'Round reader', 'Call five round winners in one fight', () => [Math.max(0, ...S.entries.map(e => e.sum.RW / PTS.RW)), 5]],
  ['+200', 'Big night', 'Beat a target by 200 points', () => [Math.max(0, ...S.entries.map(e => e.score - e.target)), 200]],
  ['5', 'Five-sport fan', 'Play all five sports', m => [m.sports, 5]],
  ['10', 'Ten rounds deep', 'Finish ten challenges', m => [m.n, 10]],
];
const badgeState = () => { const m = myStats(); return BADGES.map(([g, n, d, f]) => { const [v, of] = f(m); return { g, n, d, v: Math.min(v, of), of, got: v >= of }; }); };
const badgeHTML = b => `<li class="${b.got ? 'got' : ''}"><i aria-hidden="true">${b.g}</i><div><b>${b.n}</b><span>${b.d}</span><small>${b.got ? 'Earned' : `${b.v} of ${b.of}`}</small></div></li>`;

/* ---------- leaderboard ---------- */
function board(sport) {
  const by = {}; for (const p of allPlays()) if (sport === 'all' || p.sport === sport) { const r = by[p.who] ||= { who: p.who, n: 0, w: 0, pts: 0, high: 0 }; r.n++; r.w += p.win ? 1 : 0; r.pts += p.score; r.high = Math.max(r.high, p.score); }
  return Object.values(by).sort((a, b) => b.pts - a.pts || b.w - a.w).map((r, i) => ({ ...r, rank: i + 1 }));
}
const boardTable = rows => `<table class="lb"><thead><tr><th class="num">Rank</th><th>Player</th><th class="num">Points</th><th class="num">Wins</th><th class="num x">Played</th><th class="num x">Best score</th></tr></thead><tbody>${rows.map(r => `<tr class="${r.who === 'You' ? 'me' : ''}"><td class="num" data-l="Rank"><b>${r.rank}</b></td><td data-l="Player">${esc(whoLabel(r.who))}</td><td class="num" data-l="Points">${fmt(r.pts)}</td><td class="num" data-l="Wins">${r.w}</td><td class="num x" data-l="Played">${r.n}</td><td class="num x" data-l="Best score">${fmt(r.high)}</td></tr>`).join('')}</tbody></table>`;
const sportChips = (act, cur) => `<div class="chips" role="group" aria-label="Choose a sport">${[['all', 'All five sports'], ...Object.entries(SPORTS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button type="button" data-do="${act}" data-id="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;

/* ---------- Shadow Fight library ---------- */
const libState = { sport: 'all', q: '', sort: 'new' };
function libList() {
  const q = libState.q.trim().toLowerCase(), t = f => Date.parse(f.date) || 0;
  const L = pool(S).filter(f => (libState.sport === 'all' || f.sport === libState.sport) && `${f.a} ${f.b} ${f.venue} ${f.date}`.toLowerCase().includes(q)).sort((x, y) => libState.sort === 'name' ? x.a.localeCompare(y.a) : libState.sort === 'old' ? t(x) - t(y) : t(y) - t(x));
  $('#libn').textContent = `${L.length} ${L.length === 1 ? 'fight' : 'fights'}`;
  $('#libg').innerHTML = L.map(f => poster(f, 'button', S.fresh.includes(f.id))).join('') || '<p>No fights match that search. Try another fighter or sport.</p>';
}
/* ---------- leaderboard and rewards pages ---------- */
VIEWS.leaderboard = () => {
  const sp = UI.board || 'all', rows = board(sp), me = rows.find(r => r.who === 'You');
  app.innerHTML = `<section class="band"><div class="in"><h2>Leaderboard</h2><p style="margin:8px 0 18px">Every point from every finished challenge counts. ${me ? `You are number ${me.rank} of ${rows.length}.` : 'Finish a challenge to join the board.'}</p>${sportChips('boardsport', sp)}<div style="margin-top:18px">${boardTable(rows)}</div><p class="note" style="margin:16px 0 22px">Sample players are made up for this preview.</p><button class="btn gold" data-do="playnow">Play now</button></div></section>`;
};
VIEWS.rewards = () => {
  const m = myStats(), i = rankOf(m.pts), next = RANKS[i + 1], from = RANKS[i][0], B = badgeState(), coins = S.tx.reduce((t, x) => t + x.amount, 0);
  app.innerHTML = `<section class="band redb"><div class="in rank"><div><p>Your rank</p><h2>${RANKS[i][1]}</h2><div class="meter"><i style="width:${next ? (m.pts - from) / (next[0] - from) * 100 : 100}%"></i></div><p>${next ? `${fmt(next[0] - m.pts)} more points to reach ${next[1]}.` : 'You reached the top rank.'}</p></div><div><p>Demo FM COINS</p><h2><i class="coin">FM</i> ${fmt(coins)}</h2><p>${COINS.play} for finishing a challenge, plus ${COINS.win} for beating the target. Demo coins have no cash value.</p></div></div></section>
  <section class="band"><div class="in"><h2>Achievements</h2><p style="margin:8px 0 20px">${B.filter(b => b.got).length} of ${B.length} earned.</p><ul class="badges">${B.map(badgeHTML).join('')}</ul><h2 style="margin:44px 0 16px">Ranks</h2><ol class="ranks">${RANKS.map(([p, n], k) => `<li class="${k <= i ? 'got' : ''}"><b>${n}</b>${p ? fmt(p) + ' points' : 'Where everyone starts'}</li>`).join('')}</ol><button class="btn gold" style="margin-top:26px" data-do="playnow">Play now</button></div></section>`;
};

/* ---------- entering a challenge ---------- */
function sportRules(sport, tapped) {
  const sp = SPORTS[sport];
  dlg.innerHTML = `<div class="dl"><h2>Your ${sp.name} challenge</h2>${tapped ? `<p>You tapped <b>${esc(tapped.a)} vs ${esc(tapped.b)}</b>. That sets your sport to ${sp.name}. Your own fight will be a surprise.</p>` : ''}<p>${SURPRISE}</p><h3>How this scorecard pays</h3>${rulesHTML(sport)}
  <ul class="tight"><li>Reach the target or better and you win.</li><li>${isWr(sport) ? 'You predict the whole match on one card.' : 'If the fight ends early, the rounds after the finish do not score.'}</li><li>Rewards are demo FM COINS with no cash value.</li></ul>
  <div class="row"><button class="btn gold" data-do="deal" data-id="${tapped ? esc(tapped.id) : ''}" data-sport="${sport}">Get my surprise fight</button><button class="btn line" data-do="close">Not now</button></div></div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
Object.assign(ACT, {
  poster: d => { load(); S.active ? waitingDialog() : sportRules(fightOf(S, d.id).sport, fightOf(S, d.id)); },
  playsport: d => { load(); S.active ? waitingDialog() : sportRules(d.id); },
  playnow: () => { load(); if (S.active) return waitingDialog(); dlg.innerHTML = `<div class="dl"><h2>Choose your sport</h2><p>Your mystery fight comes from the sport you pick.</p><div class="picksp">${Object.entries(SPORTS).map(([k, v]) => { const on = cfg().open && cfg().sports[k] && eligible(S, k).length; return `<div class="ps"><button class="btn" data-do="playsport" data-id="${k}" ${on ? '' : 'disabled'} style="background-image:linear-gradient(#0a020420,#0a0204e6),url(/instant-play/img/sport-${k}.jpg);background-position:0 0,${SPORT_ART[k]}">${v.name}${on ? '' : '<small>No challenges available right now</small>'}</button>${on ? '' : `<a class="plink" href="#practice-${k}">Practice ${v.name} for free</a>`}</div>`; }).join('')}</div><div><button class="btn line" data-do="close">Not now</button></div></div>`; dlg.showModal(); },
  deal: d => { try { assign(S, d.id || null, Math.random, d.sport); save(); dlg.close(); go('challenge'); } catch (e) { save(); dlg.innerHTML = `<div class="dl"><h2>No fight to deal right now</h2><p>${esc(e.message)}</p><div class="row"><button class="btn" data-do="close">Close</button></div></div>`; } },
  libsport: d => { libState.sport = d.id; $$('.chips button').forEach(b => b.ariaPressed = b.dataset.id === d.id); libList(); },
  boardsport: d => { UI.board = d.id; const y = scrollY; route(); scrollTo(0, y); },
});
