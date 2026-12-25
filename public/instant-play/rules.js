/* Challenge rules: 60% winning threshold, entry terms, held offers, limits, activity log.
   Loaded after engine.js and data.js. Replaces assign() and settle() from engine.js.
   Every amount here is simulated. There is no payment code in this preview. */
const DEFAULTS = {
  open: true, freeOn: true, paidOn: true, sports: { boxing: true, mma: true, kickboxing: true, bareknuckle: true, wrestling: true },
  pct: 60, showTarget: false, win: 500, play: 50, fee: 5, prize: null, rev: 4, max: 20, minFree: 0,
};
const SIM_START = 50;
function cfgOf(S) {
  if (!S.cfg || S.cfg.pct == null) { const o = S.cfg || {}; S.cfg = JSON.parse(JSON.stringify(DEFAULTS)); for (const k in DEFAULTS) if (o[k] != null) S.cfg[k] = o[k]; }
  /* Final scoring decision, 24 Dec: the original FANTASY MMADNESS card rules apply. There is no limit on finish calls. */
  if (S.cfg.rev !== 4) { if (S.cfg.rev !== 3) Object.assign(S.cfg, { showTarget: false, prize: null }); delete S.cfg.oneFinish; S.cfg.rev = 4; }
  return S.cfg;
}
/* SHA-256, used to seal the target before a player fills in the card. */
function sha256(str) {
  const b = unescape(encodeURIComponent(str)), n = b.length, W = [], K = [], H = []; let p = 2, c = 0; const fr = x => (x - Math.floor(x)) * 4294967296 | 0;
  for (; c < 64; p++) { let ok = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) { if (c < 8) H[c] = fr(Math.sqrt(p)); K[c++] = fr(Math.cbrt(p)); } }
  const L = ((n + 8 >> 6) + 1) * 16, M = Array(L).fill(0); for (let i = 0; i < n; i++) M[i >> 2] |= b.charCodeAt(i) << 24 - i % 4 * 8; M[n >> 2] |= 128 << 24 - n % 4 * 8; M[L - 1] = n * 8;
  const r = (x, k) => x >>> k | x << 32 - k;
  for (let i = 0; i < L; i += 16) { const h = H.slice(); for (let t = 0; t < 64; t++) { W[t] = t < 16 ? M[i + t] : (r(W[t - 2], 17) ^ r(W[t - 2], 19) ^ W[t - 2] >>> 10) + W[t - 7] + (r(W[t - 15], 7) ^ r(W[t - 15], 18) ^ W[t - 15] >>> 3) + W[t - 16] | 0; const a = h[7] + (r(h[4], 6) ^ r(h[4], 11) ^ r(h[4], 25)) + (h[4] & h[5] ^ ~h[4] & h[6]) + K[t] + W[t] | 0, e = (r(h[0], 2) ^ r(h[0], 13) ^ r(h[0], 22)) + (h[0] & h[1] ^ h[0] & h[2] ^ h[1] & h[2]) | 0; h.pop(); h.unshift(a + e | 0); h[4] = h[4] + a | 0; } for (let k = 0; k < 8; k++) H[k] = H[k] + h[k] | 0; }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
/* The sealed code covers the fight, its official card, the percentage, the maximum and the target. */
const sealText = e => ['FMIP', e.fightId, e.pct, e.max, e.target, e.salt, e.x].join('|');
const sealCode = e => sha256(sealText(e)).slice(0, 20).toUpperCase().match(/.{5}/g).join('-');
const sealOK = e => !e.code || sealCode(e) === e.code;
const logOf = S => S.log ||= [];
const record = (S, kind, text, entry) => { const L = logOf(S); L.unshift({ at: Date.now(), kind, text, entry }); if (L.length > 200) L.length = 200; };
const modeOf = e => e.mode || 'free';
const balance = S => SIM_START + (S.sim || []).reduce((t, x) => t + x.amount, 0);
const maxOfFight = f => { const o = unseal(f.x); return officialErrors(f.sport, o, f.rounds).length ? 0 : maxScore(f.sport, o, f.rounds); };

/* ---------- the winning target: a percentage of each fight's own maximum, rounded up ---------- */
const targetAt = (max, pct) => Math.ceil(max * pct / 100 - 1e-9);
const targetOf = (S, f) => targetAt(maxOfFight(f), cfgOf(S).pct);
/* The lowest score a real card can finish on that is at or above the target. Stats can add any whole number up to
   their total, but the 500 finish points come all at once, so some fights have gaps between possible scores. */
function nextScore(sport, off, target) {
  const w = isWr(sport), stats = off.stats.flat(2).reduce((a, b) => a + b, 0), each = w ? PTS.RW : PTS.RW + PTS.RL;
  const ends = w ? FINISH.includes(off.method) : !!off.fin, sp = PTS.SP * (w ? (ends ? 0 : 1) : off.n - (ends ? 1 : 0)); let best = 0;
  for (let k = 0; k <= off.n; k++) for (const ko of ends ? [0, PTS.KO] : [0]) { const base = k * each + ko + sp, v = Math.max(base, target); if (v <= base + stats && (!best || v < best)) best = v; }
  return best;
}
let eligible = (S, sport) => pool(S, sport).filter(f => nextScore(f.sport, unseal(f.x), targetOf(S, f)) > 0);
let termsOf = (S, f) => { const c = cfgOf(S), max = maxOfFight(f); return { max, pct: c.pct, target: targetAt(max, c.pct), fee: c.fee, prize: c.prize, reward: { win: c.win, play: c.play } }; };

const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const playedToday = (S, mode) => S.entries.filter(e => modeOf(e) === mode && e.at >= startOfDay()).length;
function checkOpen(S, sport) {
  const c = cfgOf(S); if (!c.open || (!c.freeOn && !c.paidOn)) fail('CLOSED', 'Instant Play is closed right now. Please check back soon.');
  if (!c.sports[sport]) fail('SPORT_OFF', `${SPORTS[sport].name} challenges are switched off right now. Please pick another sport.`);
}
/* The surprise fight is picked once and held, so nobody can reopen the window to shop for an easier target. */
function offerFor(S, sport, posterId, rnd = Math.random) {
  const O = S.offers ||= {}, name = SPORTS[sport].name, all = eligible(S, sport), held = O[sport] && all.find(f => f.id === O[sport].id); if (held) return { f: held, repeat: O[sport].repeat };
  const done = new Set(S.entries.map(e => e.fightId)); let L = all.filter(f => f.id !== posterId && !done.has(f.id)), repeat = false;
  if (!L.length) { L = all.filter(f => f.id !== posterId); repeat = true; }
  if (!L.length) { notify(S, 'alert', `${name} has no other fight to assign. A player was sent back to the library.`); fail('EMPTY_CATEGORY', `No ${name} challenge is available right now. Nothing was charged. Pick another sport, or try again once more fights are approved.`); }
  if (repeat) notify(S, 'info', `A player has finished every ${name} challenge, so repeats are now being used.`);
  const f = L[Math.floor(rnd() * L.length)]; O[sport] = { id: f.id, repeat }; return { f, repeat };
}
function assign(S, posterId, rnd = Math.random, sportOnly, mode = 'free') {
  if (S.active) return { entry: S.active, resumed: true };
  const c = cfgOf(S), poster = posterId ? fightOf(S, posterId) : SPORTS[sportOnly] && { sport: sportOnly };
  if (!poster) fail('NO_POSTER', 'That fight is no longer in the library.');
  const sport = poster.sport, name = SPORTS[sport].name; checkOpen(S, sport);
  if (mode === 'free' ? !c.freeOn : !c.paidOn) fail('MODE_OFF', `${mode === 'free' ? 'Free' : 'Paid'} challenges are switched off right now.`);
  if (c.max && playedToday(S, mode) >= c.max) { record(S, 'limit', `Daily limit of ${c.max} ${mode} challenges reached`); fail('LIMIT', `You have used all ${c.max} ${mode} challenges for today. Come back tomorrow.`); }
  if (mode === 'paid') {
    const n = S.entries.filter(e => modeOf(e) === 'free').length;
    if (n < c.minFree) fail('ENTRY_REQ', `Finish ${c.minFree} free ${c.minFree === 1 ? 'challenge' : 'challenges'} first. You have finished ${n}.`);
    if (balance(S) < c.fee) fail('NO_BALANCE', 'Your simulated balance is too low for this entry. You can add more pretend money for free.');
  }
  const { f, repeat } = offerFor(S, sport, posterId, rnd), t = termsOf(S, f), paid = mode === 'paid'; delete S.offers[sport];
  S.active = { id: uid('c'), fightId: f.id, posterId, sport, rounds: f.rounds, target: t.target, max: t.max, pct: t.pct, repeat, at: Date.now(), phase: 'card', picks: blankCard(sport, f.rounds), cur: 0, lockedAt: null, shown: 0, mode, reward: t.reward, fee: paid ? t.fee : 0, prize: paid ? t.prize : 0, open: c.showTarget, x: f.x, salt: sha256(uid('s') + Math.random() + Math.random()).slice(0, 16) }; S.active.code = sealCode(S.active);
  if (paid) (S.sim ||= []).unshift({ at: Date.now(), entry: S.active.id, amount: -c.fee, why: 'Simulated entry' });
  record(S, 'deal', `${name} ${mode} challenge entered. ${t.pct}% of the maximum needed. Target sealed as ${S.active.code}`, S.active.id);
  return { entry: S.active, resumed: false };
}

/* ---------- complete card: every box, every scheduled round ---------- */
const isFinish = v => v === 'A' || v === 'B' || FINISH.includes(v);
function missingIn(sport, p) {
  const D = SPORTS[sport].stats, out = [];
  D.forEach(([, l], k) => { for (const [s, n] of [['a', 'Red'], ['b', 'Gold']]) if (num(p[s][k]) == null) out.push(`${n} ${l.toLowerCase()}`); });
  if (!p.w) out.push(isWr(sport) ? 'match winner' : 'round winner'); if (!validEnd(sport, p.f)) out.push(isWr(sport) ? 'how the match ends' : 'knockout pick'); if (isWr(sport) && !(p.t in WR_TIMES)) out.push('match time range'); return out;
}
const boxesPer = sport => SPORTS[sport].stats.length * 2 + (isWr(sport) ? 3 : 2);
const boxesLeft = (sport, picks) => picks.reduce((t, p) => t + missingIn(sport, p).length, 0);
pickErrors = function (sport, picks, sched) {
  if (!Array.isArray(picks) || picks.length !== sched) return `This fight needs a ${sched}-round card.`;
  for (const [i, p] of picks.entries()) {
    for (const v of [...p.a, ...p.b]) { const n = num(v); if (n != null && (!Number.isInteger(n) || n < 0 || n > 999)) return `Round ${i + 1} has a number outside 0 to 999.`; }
    const m = missingIn(sport, p); if (m.length) return `${isWr(sport) ? 'Your card' : 'Round ' + (i + 1)} is not finished. Still needed: ${m.slice(0, 3).join(', ')}${m.length > 3 ? ` and ${m.length - 3} more` : ''}.`;
  }
  return '';
};
lockCard = function (S, id, picks) {
  const e = S.active && S.active.id === id ? S.active : S.entries.find(x => x.id === id);
  if (!e) fail('NO_ENTRY', 'That challenge could not be found.');
  if (e.lockedAt) { notify(S, 'info', 'A second submission for the same challenge was refused.'); record(S, 'refused', 'A second submission was refused', id); fail('ALREADY_ENTERED', 'This challenge already has a locked card. The second copy was refused.'); }
  const err = pickErrors(e.sport, picks, e.rounds); if (err) fail('BAD_CARD', err);
  e.picks = JSON.parse(JSON.stringify(picks)); e.lockedAt = Date.now(); e.phase = 'reveal'; Object.freeze(e.picks); record(S, 'lock', 'Full card locked', id); return e;
};

/* Second, separate calculation of the published rules, built from paired corner values. */
function recheck(sport, off, picks) {
  let t = 0; const w = isWr(sport);
  picks.forEach((p, i) => {
    if (i >= off.n) return;
    [p.a, p.b].forEach((side, s) => side.forEach((v, k) => { if (v !== '' && v != null && Number(v) <= off.stats[i][s][k]) t += Number(v); }));
    const pair = (x, hi, lo) => x === 'A' ? [hi, lo] : x === 'B' ? [lo, hi] : [0, 0];
    if (w) { if (p.w === off.rw[0]) t += 100; t += FINISH.includes(off.method) ? (p.f === off.method ? 500 : 0) : 25; return; }
    const pw = pair(p.w, 100, 25), aw = pair(off.rw[i], 100, 25); [0, 1].forEach(s => { if (pw[s] && pw[s] === aw[s]) t += aw[s]; });
    const end = off.fin && off.fin.r === i + 1; if (!end) t += 25; else if (p.f === off.fin.side) t += 500;
  });
  return t;
}
function settle(S, entryId) {
  const old = S.entries.find(x => x.id === entryId); if (old) return old;
  const e = S.active; if (!e || e.id !== entryId) fail('NO_ENTRY', 'That challenge could not be found.');
  const f = fightOf(S, e.fightId), off = openVault(S, f, e.id), card = scoreCard(e.sport, off, e.picks), again = recheck(e.sport, off, e.picks);
  if (again !== card.total) { notify(S, 'alert', `Two score calculations disagreed (${card.total} and ${again}). The reward was held.`); fail('SCORE_MISMATCH', 'We are double-checking this score. Your card is safe.'); }
  if (!sealOK(e)) { notify(S, 'alert', 'A sealed target did not match its code. The result was held.'); fail('SEAL_BROKEN', 'We are double-checking this challenge. Your card is safe.'); }
  const r = e.reward || { win: COINS.win, play: COINS.play };
  Object.assign(e, { score: card.total, sum: card.sum, win: card.total >= e.target, phase: 'done', doneAt: Date.now() }); e.coins = r.play + (e.win ? r.win : 0);
  /* Keep the proof with the entry, so later edits to a fight can never change a finished result. */
  e.proof = { off: JSON.parse(JSON.stringify(off)), a: f.a, b: f.b, date: f.date, venue: f.venue, max: maxScore(e.sport, off, e.rounds), ver: !!f.ver, src: f.src || '' };
  S.entries.unshift(e); S.active = null;
  if (!S.tx.some(x => x.entry === e.id)) {
    S.tx.unshift({ id: uid('t'), at: Date.now(), who: 'You', entry: e.id, amount: e.coins, why: e.win ? 'Beat the score' : 'Completed a challenge' });
    if (modeOf(e) === 'paid' && e.win && e.prize) (S.sim ||= []).unshift({ at: Date.now(), entry: e.id, amount: e.prize, why: 'Simulated prize' });
  }
  record(S, 'score', `Scored ${e.score} against ${e.target}: ${e.win ? 'win' : 'loss'}. Checked twice`, e.id);
  record(S, 'reward', `${e.coins} demo FM COINS credited${modeOf(e) === 'paid' && e.win && e.prize ? `, plus a simulated $${e.prize} prize` : ''}`, e.id);
  return e;
}

/* ---------- suspicious patterns ---------- */
function suspicious(plays, log) {
  const by = {}, out = []; plays.forEach(p => (by[p.who] ||= []).push(p));
  for (const [who, L] of Object.entries(by)) {
    const T = L.map(p => p.at).sort((a, b) => a - b); let best = 0; for (let i = 0, j = 0; i < T.length; i++) { while (T[i] - T[j] > 6e5) j++; best = Math.max(best, i - j + 1); }
    if (best >= 6) out.push({ who, what: `Finished ${best} challenges within 10 minutes` });
    const c = {}; L.forEach(p => { if (p.picks) { const k = p.sport + JSON.stringify(p.picks); c[k] = (c[k] || 0) + 1; } }); const m = Math.max(0, ...Object.values(c)); if (m >= 3) out.push({ who, what: `Sent the same card ${m} times` });
  }
  const r = (log || []).filter(x => x.kind === 'refused').length; if (r >= 2) out.push({ who: 'You', what: `Tried to submit a locked card ${r} times` });
  return out;
}

/* ---------- fight intake: checks run on each discovered fight ---------- */
const FEED = [
  { id: 'fd1', a: 'Max Holloway', b: 'Justin Gaethje', date: 'Apr 13, 2024', venue: 'T-Mobile Arena, Las Vegas', type: 'Mixed martial arts', rounds: 5, win: 'A', method: 'KO', fr: 5, stats: true },
  { id: 'fd2', a: 'Buster Douglas', b: 'Mike Tyson', date: 'Feb 11, 1990', venue: 'Tokyo Dome, Tokyo', type: 'Boxing', rounds: 12, win: 'A', method: 'KO', fr: 10, stats: true },
  { id: 'fd3', a: 'Eddie Alvarez', b: 'Chad Mendes', date: 'Apr 29, 2023', venue: '1stBank Center, Broomfield', type: 'Bare-knuckle boxing', rounds: 5, win: 'A', method: 'Decision', stats: true },
  { id: 'fd4', a: 'Muhammad Ali', b: 'Joe Frazier', date: 'Oct 1, 1975', venue: 'Araneta Coliseum, Quezon City', type: 'Boxing', rounds: 15, win: 'A', method: 'TKO', fr: 14, stats: true },
  { id: 'fd5', a: 'Rico Verhoeven', b: 'Badr Hari', date: 'Dec 10, 2016', venue: 'König Pilsener Arena, Oberhausen', type: 'Kickboxing', rounds: 3, win: 'A', method: 'TKO', fr: 2, stats: false },
  { id: 'fd6', a: 'Canelo Álvarez', b: 'Gennady Golovkin', date: 'Sep 16, 2017', venue: 'T-Mobile Arena, Las Vegas', type: 'Boxing', rounds: 12, win: '', method: 'Draw', stats: true },
  { id: 'fd7', a: 'The Rock', b: 'Hulk Hogan', date: 'Mar 17, 2002', venue: 'SkyDome, Toronto', type: 'Professional wrestling', rounds: 1, win: 'A', method: 'PINFALL', stats: true },
  { id: 'fd8', a: 'Muhammad Ali', b: 'Antonio Inoki', date: 'Jun 26, 1976', venue: 'Nippon Budokan, Tokyo', type: 'Boxer against wrestler, special rules', rounds: 15, win: '', method: 'Draw', stats: false },
];
const classify = t => /bare/i.test(t) ? 'bareknuckle' : /kick/i.test(t) ? 'kickboxing' : /mixed martial|\bmma\b/i.test(t) ? 'mma' : /special|against/i.test(t) ? '' : /wrestling/i.test(t) ? 'wrestling' : /boxing/i.test(t) ? 'boxing' : '';
const pairKey = f => [f.a, f.b].map(x => x.toLowerCase()).sort().join('|') + '|' + (/\d{4}/.exec(f.date) || [''])[0];
function vet(S, c) {
  const sport = classify(c.type), dup = library(S).find(f => pairKey(f) === pairKey(c) && f.feed !== c.id), here = library(S).find(f => f.feed === c.id);
  const T = [
    ['Fighters and event', !!(c.a && c.b && c.date && c.venue), 'Names, date and venue found', 'Event details are missing'],
    ['Combat sport', !!sport, sport && SPORTS[sport].name, 'Does not fit one of your five sports'],
    ['Duplicate check', !dup, 'Not in your library', `Already in your library as ${dup?.a} vs ${dup?.b}`],
    ['Scheduled rounds', !sport || !roundsWrong(sport, c.rounds), sport ? `Matches your ${roundsText(sport)}` : 'Not checked', sport && roundsWrong(sport, c.rounds)],
    ['Winner on record', !!c.win, 'Winner and finish recorded', 'Ended in a draw, so it cannot be scored fairly'],
    ['Round-by-round results', c.stats, 'Supplied (sample numbers)', 'Missing, so it cannot be scored'],
  ];
  return { c, sport, T, ok: T.every(t => t[1]), here };
}

/* ---------- import from the existing Shadow Fight Registry ----------
   Reads the same records the live site stores: matchFighterA/B, matchCategory, matchCategoryTwo, maxRounds,
   BoxingMatch or MMAMatch round stats, and Pro Wrestling officialStats. Read only: nothing is ever sent back. */
/* Owner corrections, 24 Dec 2026. Preview only: the registry itself is not changed. */
const OWNER_FIX = { '671a8ad617ad6752ffd1c22f': { skip: 'Video game gameplay, not a real fight' }, '66ee19d922a1cfee02c10738': { sport: 'boxing' } };
function fromRegistry(m) {
  const txt = v => String(v ?? '').trim(), n = v => Number.isFinite(Number(v)) && v !== null && v !== '' ? Math.round(Number(v)) : NaN, bad = why => ({ why, name: `${txt(m?.matchFighterA || m?.competitorA?.displayName) || 'Unnamed'} vs ${txt(m?.matchFighterB || m?.competitorB?.displayName) || 'unnamed'}` });
  if (!m || typeof m !== 'object') return bad('Not a fight record');
  const when = v => { const d = new Date(v); return v && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'Date not recorded'; };
  const fix = OWNER_FIX[txt(m._id?.$oid || m._id || m.id)] || {}; if (fix.skip) return bad(fix.skip);
  let sport, off, a, b, rounds, date, venue;
  if (m.gameMode === 'PRO_WRESTLING' || m.competitorA) {
    sport = 'wrestling'; a = txt(m.competitorA?.displayName); b = txt(m.competitorB?.displayName); rounds = 1; date = when(m.scheduledAt || m.matchDate); venue = txt(m.venue || m.eventName);
    const s = x => ['HP', 'BP', 'K', 'PM', 'FM'].map(k => n(x?.[k])), A = s(m.officialStats?.competitorA), B = s(m.officialStats?.competitorB);
    if (!['A', 'B'].includes(m.officialWinner)) return bad('No winner recorded'); off = { n: 1, rw: m.officialWinner, stats: [[A, B]], fin: null, method: txt(m.finishType).toUpperCase() || 'OTHER', winner: m.officialWinner };
  } else {
    sport = fix.sport || classify(txt(m.matchCategoryTwo)) || classify(txt(m.matchCategory)); if (!sport) return bad('Combat sport not recognized');
    a = txt(m.matchFighterA); b = txt(m.matchFighterB); date = when(m.matchDate); venue = txt(m.venue || m.matchName);
    const box = sport === 'boxing' || sport === 'bareknuckle', M = box ? m.BoxingMatch : m.MMAMatch, K = box ? ['HP', 'BP', 'TP'] : ['ST', 'KI', 'KN', 'EL'], order = L => [...(L || [])].sort((x, y) => (x.roundNumber || 0) - (y.roundNumber || 0)), one = order(M?.fighterOneStats), two = order(M?.fighterTwoStats);
    if (!one.length || one.length !== two.length) return bad('Round scores are missing'); rounds = Math.max(n(m.maxRounds) || 0, one.length);
    /* Older records keep the red corner's result in fighter one (RW, KO) and mirror it in fighter two (RL, SP).
       A gold finish is saved as KO 25 on fighter one. A round with no finish has KO 0 on fighter one, even where fighter two shows a placeholder KO 500 with SP 500. */
    const rw = one.map((r, i) => Number(r.RW) === PTS.RW ? 'A' : Number(two[i].RW) === PTS.RW || Number(r.RW) === PTS.RL && Number(two[i].RL) === PTS.RW ? 'B' : ''); if (rw.includes('')) return bad('A round has no winner');
    const mark = one.map((r, i) => Number(r.KO) === PTS.KO ? 'A' : Number(r.KO) === 25 && Number(two[i].KO) !== 25 || Number(two[i].KO) === PTS.KO && Number(two[i].SP) !== PTS.KO ? 'B' : ''), hits = mark.filter(Boolean).length, every = hits === mark.length && hits > 1;
    if (hits > 1 && !every) return bad('More than one finish is recorded');
    /* The earliest records marked a corner in every round. There, a finish only exists if the fight stopped before its scheduled rounds. */
    const end = every ? (one.length < rounds ? one.length - 1 : -1) : mark.findIndex(Boolean), fin = end < 0 ? null : { r: end + 1, side: mark[end] }, len = fin ? fin.r : one.length;
    off = { n: len, rw: rw.slice(0, len).join(''), stats: one.slice(0, len).map((r, i) => [r, two[i]].map(x => K.map(k => n(x[k])))), fin, method: fin ? 'KO' : 'Decision', old: every };
  }
  off.src = 'registry'; if (!a || !b) return bad('A fighter name is missing'); if ([a, b].some(x => /^test\b/i.test(x))) return bad('This looks like a test entry, not a real fight'); if (off.stats.flat(2).some(v => Number.isNaN(v))) return bad('Some round numbers are blank');
  const e = officialErrors(sport, off, rounds); if (e.length) return bad(e[0]);
  return { f: { id: 'reg-' + (txt(m._id || m.id) || uid('r')), src: 'registry', ver: true, sport, a, b, date, venue: venue || 'Venue not recorded', rounds, on: true, status: 'scored', video: 'simulation', vurl: /^https:\/\//.test(m.matchVideoUrl || '') ? m.matchVideoUrl : '', style: Math.abs([...a + b].reduce((t, c) => t * 31 + c.charCodeAt(0) | 0, 7)) % 12, x: seal({ ...off, method: off.method }) } };
}

/* Usual count ranges for a sport. Once three or more real fights are loaded, the middle 80% of their rounds sets the range. */
let rangeMemo = { k: '' };
function typicalOf(sport) {
  const L = library(S).filter(f => f.src === 'registry' && f.sport === sport); if (L.length < 3) return SPORTS[sport].typical;
  const k = L.length + sport + L[L.length - 1].id; if (rangeMemo[k]) return rangeMemo[k];
  const R = L.flatMap(f => unseal(f.x).stats.flat()); return (rangeMemo = { ...rangeMemo, [k]: SPORTS[sport].stats.map((_, q) => { const v = R.map(r => r[q]).sort((x, y) => x - y), at = p => v[Math.floor(p * (v.length - 1))]; return [at(.1), at(.9)]; }) })[k];
}
