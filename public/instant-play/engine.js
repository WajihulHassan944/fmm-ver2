/* FM INSTANT PLAY — preview engine. No network calls, no wallet, no production data.
   Scoring follows the published Fantasy MMAdness rules (scoringRules.js, FAQ, pro-wrestling-core.js). */
const PTS = { RW: 100, RL: 25, KO: 500, SP: 25 };
const COINS = { win: 500, play: 50 };
const PUNCH = [['HP', 'Head punches'], ['BP', 'Body punches'], ['TP', 'Total punches']];
const STRIKE = [['ST', 'Strikes'], ['KI', 'Kicks'], ['KN', 'Knees'], ['EL', 'Elbows']];
const SPORTS = {
  boxing: { name: 'Boxing', stats: PUNCH, typical: [[5, 17], [2, 9], [8, 25]], rounds: 12 },
  mma: { name: 'MMA', stats: STRIKE, typical: [[8, 28], [2, 9], [0, 4], [0, 4]], rounds: 5 },
  kickboxing: { name: 'Kickboxing', stats: STRIKE, typical: [[10, 27], [5, 14], [1, 5], [0, 2]], rounds: 5 },
  bareknuckle: { name: 'Bare Knuckle', stats: PUNCH, typical: [[5, 15], [1, 6], [7, 20]], rounds: 5 },
  wrestling: { name: 'Pro Wrestling', stats: [['HP', 'Head punches'], ['BP', 'Body punches'], ['K', 'Kicks'], ['PM', 'Power moves'], ['FM', 'Finishers']], typical: [[14, 44], [8, 28], [7, 24], [4, 14], [1, 5]], rounds: 1 },
};
const FINISH = ['PINFALL', 'SUBMISSION'];
const fail = (code, msg) => { const e = new Error(msg); e.code = code; throw e; };
const isWr = s => s === 'wrestling';
const num = v => v === '' || v == null ? null : Number(v);

/* ---------- scoring ---------- */
function scoreCard(sport, off, picks) {
  const defs = SPORTS[sport].stats, sum = { stats: 0, RW: 0, RL: 0, KO: 0, SP: 0 };
  const rounds = picks.map((p, i) => {
    if (i >= off.n) return { r: i + 1, fought: false, stats: [], RW: 0, RL: 0, KO: 0, SP: 0, total: 0, pick: p };
    const row = { r: i + 1, fought: true, stats: [], RW: 0, RL: 0, KO: 0, SP: 0, pick: p, won: off.rw[i] };
    ['a', 'b'].forEach((side, s) => defs.forEach(([code, label], k) => {
      const pick = num(p[side][k]), act = off.stats[i][s][k];
      row.stats.push({ code, label, side: s ? 'B' : 'A', pick, act, pts: pick != null && pick <= act ? pick : 0 });
    }));
    if (p.w && p.w === off.rw[i]) { row.RW = PTS.RW; if (!isWr(sport)) row.RL = PTS.RL; }
    if (isWr(sport)) {
      if (FINISH.includes(off.method)) { if (p.f === off.method) row.KO = PTS.KO; } else row.SP = PTS.SP;
    } else if (off.fin && off.fin.r === i + 1) { row.finish = off.fin.side; if (p.f === off.fin.side) row.KO = PTS.KO; }
    else row.SP = PTS.SP;
    row.statPts = row.stats.reduce((t, x) => t + x.pts, 0);
    row.total = row.statPts + row.RW + row.RL + row.KO + row.SP;
    sum.stats += row.statPts; for (const c of ['RW', 'RL', 'KO', 'SP']) sum[c] += row[c];
    return row;
  });
  return { rounds, sum, total: rounds.reduce((t, r) => t + r.total, 0) };
}
/* Scheduled rounds used by FANTASY MMADNESS. A fight of any other length stays out of play. */
const ROUNDS = { boxing: [12], mma: [3, 5], kickboxing: [5], bareknuckle: [5], wrestling: [1] };
const roundsText = sport => isWr(sport) ? 'one 25-minute match' : ROUNDS[sport].join(' or ') + ' rounds';
const roundsWrong = (sport, n) => ROUNDS[sport].includes(n) ? '' : `${SPORTS[sport].name} is played over ${roundsText(sport)}. This fight was scheduled for ${n}.`;
/* The same finish types and time ranges as the live wrestling card. The time range pays no points there, or here. */
const WR_ENDS = { PINFALL: 'Pinfall finish', SUBMISSION: 'Submission finish', DQ: 'Disqualification / no finish market', COUNT_OUT: 'Count out / no finish market', OTHER: 'Other non-finish result' };
const WR_TIMES = { UNDER_5: 'Under 5 minutes', '5_TO_9_59': '5:00–9:59', '10_TO_14_59': '10:00–14:59', '15_TO_19_59': '15:00–19:59', '20_TO_29_59': '20:00–29:59', '30_PLUS': '30 minutes or more' };
const validEnd = (sport, v) => isWr(sport) ? v in WR_ENDS : v === 'A' || v === 'B';
const perfectPicks = (sport, off, sched) => Array.from({ length: sched }, (_, i) => i < off.n ? {
  a: off.stats[i][0].slice(), b: off.stats[i][1].slice(), w: off.rw[i],
  f: isWr(sport) ? (off.method in WR_ENDS ? off.method : 'OTHER') : off.fin && off.fin.r === i + 1 ? off.fin.side : 'A', ...(isWr(sport) ? { t: '20_TO_29_59' } : {}),
} : { a: SPORTS[sport].stats.map(() => 0), b: SPORTS[sport].stats.map(() => 0), w: 'A', f: 'A' });
const maxScore = (sport, off, sched) => scoreCard(sport, off, perfectPicks(sport, off, sched)).total;
const blankRound = sport => ({ a: SPORTS[sport].stats.map(() => ''), b: SPORTS[sport].stats.map(() => ''), w: '', f: '', ...(isWr(sport) ? { t: '' } : {}) });
const blankCard = (sport, n) => Array.from({ length: n }, () => blankRound(sport));
/* best case for a card, using only what the player typed */
function ceiling(sport, picks) {
  const st = picks.reduce((t, p) => t + [...p.a, ...p.b].reduce((x, v) => x + (num(v) || 0), 0), 0);
  const w = picks.filter(p => p.w).length, ko = picks.some(p => p.f === 'A' || p.f === 'B' || FINISH.includes(p.f));
  return st + w * (PTS.RW + (isWr(sport) ? 0 : PTS.RL)) + (ko ? PTS.KO + PTS.SP * (picks.length - 1) : PTS.SP * picks.length);
}

/* ---------- validation ---------- */
function officialErrors(sport, off, sched) {
  const e = [], k = SPORTS[sport].stats.length;
  if (!off || !Array.isArray(off.stats) || !off.stats.length) return ['No round scores have been entered.'];
  if (off.stats.length !== off.n || off.rw.length !== off.n) e.push('Round scores and round winners do not cover the same rounds.');
  if (off.n > sched) e.push(`Scored ${off.n} rounds, but only ${sched} are scheduled.`);
  if (!isWr(sport) && !off.fin && off.n !== sched) e.push('The fight stops early but no finish is recorded.');
  if (off.fin && off.fin.r !== off.n) e.push('The finish is not in the last scored round.');
  off.stats.forEach((r, i) => r.forEach(side => {
    if (side.length !== k) e.push(`Round ${i + 1} has ${side.length} stats; a ${SPORTS[sport].name} card needs ${k}.`);
    else if (side.some(v => !Number.isInteger(v) || v < 0 || v > 999)) e.push(`Round ${i + 1} has a number that is negative, blank or impossible.`);
    else if (k === 3 && !off.src && side[2] !== side[0] + side[1]) e.push(`Round ${i + 1}: total punches do not equal head plus body.`);
  }));
  return [...new Set(e)];
}
function targetErrors(target, max) {
  if (!Number.isInteger(target) || target < 1) return 'The target must be a whole number above zero.';
  if (target > max) return `Impossible target. The most this fight can pay is ${max.toLocaleString()} points.`;
  return '';
}
function pickErrors(sport, picks, sched) {
  if (!Array.isArray(picks) || picks.length !== sched) return `This fight needs a ${sched}-round card.`;
  for (const [i, p] of picks.entries()) for (const v of [...p.a, ...p.b]) {
    const n = num(v); if (n != null && (!Number.isInteger(n) || n < 0 || n > 999)) return `Round ${i + 1} has a number outside 0 to 999.`;
  }
  if (!picks.some(p => p.w)) return isWr(sport) ? 'Pick the match winner before submitting.' : 'Pick at least one round winner before submitting.';
  return '';
}

/* ---------- results vault: stands in for the production server ---------- */
const KEY = 'fm-instant-play';
const seal = o => btoa([...JSON.stringify(o)].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ KEY.charCodeAt(i % KEY.length))).join(''));
const unseal = s => JSON.parse([...atob(s)].map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ KEY.charCodeAt(i % KEY.length))).join(''));
let openVault = (S, fight, who) => {
  if (who !== 'owner') {
    const e = who && [S.active, ...S.entries].find(x => x && x.id === who);
    if (!e || e.fightId !== fight.id || !e.lockedAt) fail('RESULT_LOCKED', 'Results stay sealed until the predictions for this challenge are locked.');
  }
  const mine = who !== 'owner' && [S.active, ...S.entries].find(x => x && x.id === who);
  return unseal(mine && mine.x || fight.x);
};

/* ---------- state ---------- */
const newState = () => ({ v: 1, over: {}, added: [], active: null, entries: [], tx: [], notices: [], sponsors: true, fresh: [], seen: 0 });
const library = S => [...LIBRARY.map(f => ({ ...f, ...(S.over[f.id] || {}) })), ...S.added];
let fightOf = (S, id) => library(S).find(f => f.id === id);
const setFight = (S, id, patch) => { const a = S.added.find(f => f.id === id); if (a) Object.assign(a, patch); else S.over[id] = { ...(S.over[id] || {}), ...patch }; };
function health(S, f) {
  const off = f.x ? unseal(f.x) : null, errs = officialErrors(f.sport, off, f.rounds);
  const max = errs.length ? 0 : maxScore(f.sport, off, f.rounds), te = roundsWrong(f.sport, f.rounds);
  let why = '';
  if (errs.length) why = 'Score problem'; else if (te) why = 'Wrong number of rounds';
  else if (f.status !== 'approved') why = f.status === 'scored' ? 'Awaiting approval' : 'Not scored yet';
  else if (f.video === 'unavailable') why = 'Playback unavailable'; else if (!f.on) why = 'Turned off';
  return { ok: !why, why, errs, te, max };
}
const pool = (S, sport) => library(S).filter(f => (!sport || f.sport === sport) && health(S, f).ok);
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const notify = (S, level, text) => { S.notices.unshift({ id: uid('n'), at: Date.now(), level, text }); S.notices.length = Math.min(S.notices.length, 60); };

/* posterId: the card the player tapped, or null when they chose a sport directly */
function assign(S, posterId, rnd = Math.random, sportOnly) {
  if (S.active) return { entry: S.active, resumed: true };
  const poster = posterId ? fightOf(S, posterId) : SPORTS[sportOnly] && { sport: sportOnly }; if (!poster) fail('NO_POSTER', 'That poster is no longer in the library.');
  const all = pool(S, poster.sport), done = new Set(S.entries.map(e => e.fightId));
  let c = all.filter(f => f.id !== posterId && !done.has(f.id)), repeat = false;
  if (!c.length) { c = all.filter(f => f.id !== posterId); repeat = true; }
  if (!c.length) {
    notify(S, 'alert', `${SPORTS[poster.sport].name} has no other fight to assign. A player was sent back to the library.`);
    fail('EMPTY_CATEGORY', `No ${SPORTS[poster.sport].name} challenge is available right now. Nothing was charged. Pick another sport, or try again once more fights are approved.`);
  }
  if (repeat) notify(S, 'info', `A player has finished every ${SPORTS[poster.sport].name} challenge, so repeats are now being used.`);
  const f = c[Math.floor(rnd() * c.length)];
  S.active = { id: uid('c'), fightId: f.id, posterId, sport: f.sport, rounds: f.rounds, target: f.target, repeat, at: Date.now(), phase: 'card', picks: blankCard(f.sport, f.rounds), cur: 0, lockedAt: null, shown: 0 };
  return { entry: S.active, resumed: false };
}
function lockCard(S, entryId, picks) {
  const e = S.active && S.active.id === entryId ? S.active : S.entries.find(x => x.id === entryId);
  if (!e) fail('NO_ENTRY', 'That challenge could not be found.');
  if (e.lockedAt) { notify(S, 'info', 'A second submission for the same challenge was refused.'); fail('ALREADY_ENTERED', 'This challenge already has a locked card. The second copy was refused.'); }
  const err = pickErrors(e.sport, picks, e.rounds); if (err) fail('BAD_CARD', err);
  e.picks = JSON.parse(JSON.stringify(picks)); e.lockedAt = Date.now(); e.phase = 'reveal';
  Object.freeze(e.picks); return e;
}
function settle(S, entryId) {
  const old = S.entries.find(x => x.id === entryId); if (old) return old;
  const e = S.active; if (!e || e.id !== entryId) fail('NO_ENTRY', 'That challenge could not be found.');
  const off = openVault(S, fightOf(S, e.fightId), e.id), card = scoreCard(e.sport, off, e.picks);
  e.score = card.total; e.sum = card.sum; e.win = card.total >= e.target; e.phase = 'done'; e.doneAt = Date.now(); e.coins = COINS.play + (e.win ? COINS.win : 0);
  S.entries.unshift(e); S.active = null;
  S.tx.unshift({ id: uid('t'), at: Date.now(), who: 'You', entry: e.id, amount: e.coins, why: e.win ? 'Beat the score' : 'Completed a challenge' });
  return e;
}

