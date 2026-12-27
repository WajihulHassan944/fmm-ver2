/* PRIVATE PREVIEW ONLY. The game server's own scoring, registry reading and verified list, unchanged, wrapped for guest mode. Not part of the launch version. */
const GUEST_LIB = (() => {
function sha256(str) {
  const b = unescape(encodeURIComponent(str)), n = b.length, W = [], K = [], H = []; let p = 2, c = 0; const fr = x => (x - Math.floor(x)) * 4294967296 | 0;
  for (; c < 64; p++) { let ok = true; for (let i = 2; i * i <= p; i++) if (p % i === 0) { ok = false; break; } if (ok) { if (c < 8) H[c] = fr(Math.sqrt(p)); K[c++] = fr(Math.cbrt(p)); } }
  const L = ((n + 8 >> 6) + 1) * 16, M = Array(L).fill(0); for (let i = 0; i < n; i++) M[i >> 2] |= b.charCodeAt(i) << 24 - i % 4 * 8; M[n >> 2] |= 128 << 24 - n % 4 * 8; M[L - 1] = n * 8;
  const r = (x, k) => x >>> k | x << 32 - k;
  for (let i = 0; i < L; i += 16) { const h = H.slice(); for (let t = 0; t < 64; t++) { W[t] = t < 16 ? M[i + t] : (r(W[t - 2], 17) ^ r(W[t - 2], 19) ^ W[t - 2] >>> 10) + W[t - 7] + (r(W[t - 15], 7) ^ r(W[t - 15], 18) ^ W[t - 15] >>> 3) + W[t - 16] | 0; const a = h[7] + (r(h[4], 6) ^ r(h[4], 11) ^ r(h[4], 25)) + (h[4] & h[5] ^ ~h[4] & h[6]) + K[t] + W[t] | 0, e = (r(h[0], 2) ^ r(h[0], 13) ^ r(h[0], 22)) + (h[0] & h[1] ^ h[0] & h[2] ^ h[1] & h[2]) | 0; h.pop(); h.unshift(a + e | 0); h[4] = h[4] + a | 0; } for (let k = 0; k < 8; k++) H[k] = H[k] + h[k] | 0; }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
/* The sealed code covers the fight, its official card, the percentage, the maximum and the target. */
const made = {}, files = {
'./rules': (module, exports, require) => {
'use strict';
/* FM INSTANT PLAY scoring rules, server side.
   Same five scoring cards and point values as the approved preview. No other module may award points. */
const PTS = Object.freeze({ RW: 100, RL: 25, KO: 500, SP: 25 });
const PUNCH = ['HP', 'BP', 'TP'], STRIKE = ['ST', 'KI', 'KN', 'EL'];
const SPORTS = Object.freeze({
  boxing: { name: 'Boxing', stats: PUNCH },
  mma: { name: 'MMA', stats: STRIKE },
  kickboxing: { name: 'Kickboxing', stats: STRIKE },
  bareknuckle: { name: 'Bare Knuckle', stats: PUNCH },
  wrestling: { name: 'Pro Wrestling', stats: ['HP', 'BP', 'K', 'PM', 'FM'] },
});
const FINISH = ['PINFALL', 'SUBMISSION'], ENDINGS = [...FINISH, 'DQ', 'COUNT_OUT', 'NO_CONTEST', 'OTHER'];
const isSport = s => Object.prototype.hasOwnProperty.call(SPORTS, s);
const isWr = s => s === 'wrestling';
const count = v => Number.isInteger(v) && v >= 0 && v <= 999;

function officialErrors(sport, off, sched) {
  const e = []; if (!isSport(sport)) return ['Unknown sport.'];
  const k = SPORTS[sport].stats.length, wr = isWr(sport);
  if (!off || !Array.isArray(off.stats) || !off.stats.length || typeof off.rw !== 'string') return ['No round scores have been entered.'];
  if (!Number.isInteger(sched) || sched < 1 || sched > 15 || (wr && sched !== 1)) e.push('The number of scheduled rounds is not valid.');
  if (off.stats.length !== off.n || off.rw.length !== off.n) e.push('Round scores and round winners do not cover the same rounds.');
  if (/[^AB]/.test(off.rw)) e.push('A round winner is missing.');
  if (off.n > sched) e.push(`Scored ${off.n} rounds, but only ${sched} are scheduled.`);
  if (wr) { if (!ENDINGS.includes(off.method)) e.push('How the match ended is not recorded.'); }
  else {
    if (!off.fin && off.n !== sched) e.push('The fight stops early but no finish is recorded.');
    if (off.fin && (off.fin.r !== off.n || !['A', 'B'].includes(off.fin.side))) e.push('The finish is not in the last scored round.');
  }
  off.stats.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 2) return e.push(`Round ${i + 1} needs both corners.`);
    r.forEach(side => {
      if (!Array.isArray(side) || side.length !== k) e.push(`Round ${i + 1} does not match the ${SPORTS[sport].name} card.`);
      else if (!side.every(count)) e.push(`Round ${i + 1} has a number that is negative, blank or impossible.`);
    });
  });
  return [...new Set(e)];
}

/* Scheduled rounds used by FANTASY MMADNESS. A fight of any other length stays out of play. */
const ROUNDS = { boxing: [12], mma: [3, 5], kickboxing: [5], bareknuckle: [5], wrestling: [1] };
const TIMES = ['UNDER_5', '5_TO_9_59', '10_TO_14_59', '15_TO_19_59', '20_TO_29_59', '30_PLUS'];
const CARD_ENDS = ['PINFALL', 'SUBMISSION', 'DQ', 'COUNT_OUT', 'OTHER'];

/* Returns a clean copy of the card, or a plain message saying what is wrong. Nothing unexpected is kept. */
function readCard(sport, picks, sched) {
  const k = SPORTS[sport].stats.length, wr = isWr(sport), ends = wr ? CARD_ENDS : ['A', 'B'], out = [];
  if (!Array.isArray(picks) || picks.length !== sched) return { error: `This fight needs a ${sched}-round card.` };
  for (const [i, p] of picks.entries()) {
    const where = wr ? 'Your card' : `Round ${i + 1}`;
    if (!p || !Array.isArray(p.a) || !Array.isArray(p.b) || p.a.length !== k || p.b.length !== k) return { error: `${where} does not match the ${SPORTS[sport].name} card.` };
    if ([...p.a, ...p.b].some(v => v === '' || v == null)) return { error: `${where} is not finished. Every box is required.` };
    if (![...p.a, ...p.b].every(count)) return { error: `${where} has a number outside 0 to 999.` };
    if (p.w !== 'A' && p.w !== 'B') return { error: `${where} is not finished. Pick the winner.` };
    if (!ends.includes(p.f)) return { error: `${where} is not finished. ${wr ? 'Choose how the match ends.' : 'Make your knockout pick.'}` };
    if (wr && !TIMES.includes(p.t)) return { error: `${where} is not finished. Pick the match time range.` };
    out.push({ a: [...p.a], b: [...p.b], w: p.w, f: p.f, ...(wr ? { t: p.t } : {}) });
  }
  return { card: out };
}

/* First calculation: walks the card box by box. */
function scoreCard(sport, off, picks) {
  const wr = isWr(sport), sum = { stats: 0, RW: 0, RL: 0, KO: 0, SP: 0 }, rounds = [];
  picks.forEach((p, i) => {
    if (i >= off.n) return rounds.push(0); // never fought, pays nothing
    let stats = 0, RW = 0, RL = 0, KO = 0, SP = 0;
    ['a', 'b'].forEach((side, s) => p[side].forEach((v, k) => { if (v <= off.stats[i][s][k]) stats += v; }));
    if (p.w === off.rw[i]) { RW = PTS.RW; if (!wr) RL = PTS.RL; }
    if (wr) { if (!FINISH.includes(off.method)) SP = PTS.SP; else if (p.f === off.method) KO = PTS.KO; }
    else if (off.fin && off.fin.r === i + 1) { if (p.f === off.fin.side) KO = PTS.KO; }
    else SP = PTS.SP;
    sum.stats += stats; sum.RW += RW; sum.RL += RL; sum.KO += KO; sum.SP += SP;
    rounds.push(stats + RW + RL + KO + SP);
  });
  return { rounds, sum, total: rounds.reduce((a, b) => a + b, 0) };
}
/* Second calculation, written a different way. A result is only released when both agree. */
function recheck(sport, off, picks) {
  const wr = isWr(sport), fought = picks.slice(0, off.n); let t = 0;
  for (let s = 0; s < 2; s++) for (let k = 0; k < SPORTS[sport].stats.length; k++) t += fought.reduce((x, p, i) => { const v = (s ? p.b : p.a)[k]; return x + (off.stats[i][s][k] - v >= 0 ? v : 0); }, 0);
  t += fought.filter((p, i) => p.w === off.rw.charAt(i)).length * (wr ? 100 : 125);
  if (wr) return t + (off.method === 'PINFALL' || off.method === 'SUBMISSION' ? (fought[0].f === off.method) * 500 : 25);
  t += 25 * (off.fin ? off.n - 1 : off.n);
  return t + (off.fin && fought[off.fin.r - 1].f === off.fin.side ? 500 : 0);
}
const perfect = (sport, off) => off.stats.map((r, i) => ({ a: r[0], b: r[1], w: off.rw[i], f: isWr(sport) ? (CARD_ENDS.includes(off.method) ? off.method : 'OTHER') : off.fin && off.fin.r === i + 1 ? off.fin.side : 'A', ...(isWr(sport) ? { t: '20_TO_29_59' } : {}) }));
const maxScore = (sport, off) => scoreCard(sport, off, perfect(sport, off)).total;
const targetAt = (max, pct) => Math.ceil(max * pct / 100 - 1e-9);
/* Can any real card reach the target? The 500 finish points come all at once, so gaps are possible. */
function reachable(sport, off, target) {
  const wr = isWr(sport), stats = off.stats.flat(2).reduce((a, b) => a + b, 0), each = wr ? 100 : 125, ends = wr ? FINISH.includes(off.method) : !!off.fin, sp = PTS.SP * (wr ? (ends ? 0 : 1) : off.n - (ends ? 1 : 0));
  for (let k = 0; k <= off.n; k++) for (const ko of ends ? [0, PTS.KO] : [0]) { const base = k * each + ko + sp; if (Math.max(base, target) <= base + stats) return true; }
  return false;
}
module.exports = { PTS, SPORTS, ROUNDS, TIMES, CARD_ENDS, FINISH, ENDINGS, isSport, isWr, officialErrors, readCard, scoreCard, recheck, perfect, maxScore, targetAt, reachable };

},
'./verified': (module, exports, require) => {
'use strict';
/* The past fights the owner verified for private testing: registry record id, and a one-way fingerprint of the checked scores.
   These stay playable while their scores match. Any other fight has to be finalized in the registry first. No scores are kept in this file. */
module.exports = {
  '66ee19d922a1cfee02c10738': '3894231a55cf1c6b44d51e76',
  '66f1ecddb3b5b00399f591a0': '32624b15848c2329d7406d55',
  '66f84437600236a84a7bd3f7': '61e969637484ff159cfb8cb1',
  '66f847f7fa75204a3b74fc2f': 'ff16d64fc34ba7cf85db792b',
  '66fddfb77da13dbcb3275bfe': 'fb8e2aa335d473744cbc6a3a',
  '670065c40d44cd686b924d1c': '9a96be73e5a85cec08433354',
  '6701c3e8fcdfeb9336f9a384': 'e9231e99eed1a6db0557c882',
  '6702e576c59fc102b84623ed': 'eef147480d4b039bc5c27f0e',
  '6702e940f7b08be022afd0b3': 'eea08647f59d76e15a75b5af',
  '670d3e9462a22cd2b4a85122': '2f4b6d56ae24a4c07588b43b',
  '670e71f13a56df6bee85e7da': '7dc6dae1dca72aff0e411996',
  '670ead01986d6ed4ff245795': '8dc39bcda4edbe8ca5fe58b3',
  '670eb028ffc45c14982e03cb': '73581e7e1a4796c27bcb8314',
  '670eb4e087c825a7508f818e': '6e43589f2bfa916593ed8975',
  '67125efd56ed57ca9850ff32': '61ef8e3ee59a6fa6d6e2dfa4',
  '67126a2a7a0b3f68e11e4c6c': 'f14eae999377f056d630f906',
  '67126d4e1707db652acc0dcd': '561242608c202b947027ebbd',
  '67190560edbc5c94f298a9ea': 'bc127ecda27dc8db266dfef8',
  '671a6ea0c03003758a9a74d7': 'fc87ad6fc4ed4e87488b89e3',
  '671f895a16c4abee014ed819': 'fa3157d958dec0d90abde445',
  '6724e526da22ffea63b9d132': '8ad70fbc2c4b00926fd804df',
  '67261e7fee211829220d7f9b': '6726e83611f0cb3b7fbcec30',
  '672626b3e3878e12412a4ef2': 'efa99d12aace59bca4ed9ad7',
  '67262f4142a2dd2ecbd01580': 'b00b3dde54431fe2e3fe595c',
  '6726396d4e28b839e2939ad0': '1f28b207301c6324b924e9ba',
  '672770a6d588959ef4bfd8ff': 'ca82485b0aac609f7066c8a7',
  '67277e1b60e0eda386e9ba91': '5f8d8c7a5f7ea7e859c77cc0',
  '6728d6464361d8aef2174ecc': 'eeb99b66fdbcf7e6001b9cee',
  '672a733a5b85a16f5b420d7a': '69b67dffdd4648b3ac604aa3',
  '672bc4ab610a2898cb0be6b7': 'cd31841d756a66a246c797d9',
  '672ca8de403ba67f9a413fa9': '46fb64c88cb4b9016affc187',
  '672cb8a316c91f562965d1ab': 'f0cda0bece944fc00fc31f39',
  '672f8a7fc608bdd03108c077': '23bcb57ac4d181b95cb50900',
  '6730ee6c70455c873e7ae3c9': '1c9eb6b6577d45f027322e74',
  '67320992a85f105b7bd4cc5e': '775f25f856e78fdc2fc0d036',
  '6733fdb337ce85dee85307f2': '49d4debccba2c0178fe1d734',
  '6734b033991b674a312dc12c': '522836086d36e545925bc50a',
  '67351bf041f816922472680e': '5bed5def6c76798704c7054a',
  '67360ad5d75806fcc71018b5': 'f23cc21ad4477bebf06da26b',
  '67364870f1c46fd45821a585': '5fa5796a0913abba7851b20e',
  '6738a99a677602171c098897': 'a7218499839b07bd43a108eb',
};

},
'./videos': (module, exports, require) => {
'use strict';
/* Which real fight video may be shown. No database and no network here.
   The Shadow Fight Registry holds the link (matchVideoUrl) and what was found when that link was checked (fightVideo). There is no second list of videos.
   A video is offered only when YouTube says it exists and may play on other sites, AND it comes from an official channel or the owner approved it. */
const OFFICIAL = new Map([['toprank', 'Top Rank Boxing'], ['turki', 'Turki Alalshikh'], ['premierboxingchampions', 'Premier Boxing Champions'], ['ufc', 'UFC'], ['daznboxing', 'DAZN Boxing'], ['bkfc', 'Bare Knuckle Fighting Championship'], ['nbcsports', 'NBC Sports'], ['ufcbr', 'UFC Brasil'], ['skysportsboxing', 'Sky Sports Boxing'], ['goldenboyboxing', 'Golden Boy Boxing'], ['onechampionship', 'ONE Championship'], ['hbo', 'HBO']]);
/* What YouTube answered on Dec 27, 2026 for the links already in the registry. Used only until a fight's own check has been saved. */
const FOUND = {}, seed = (found, handle, ids) => ids.split(' ').forEach(id => { FOUND[id] = { id, found, handle, channel: OFFICIAL.get(handle) || '' }; });
seed('ok', 'toprank', 'gaOTSMB6hLQ EhWFFIicO08 n6ulwILFeOQ'); seed('ok', 'turki', 'B1RMZ2PIPvs UrFK01V4bkI cG__doom5yE tpwRR6iI1sE KUDFLzBz1qo');
seed('ok', 'premierboxingchampions', 'f9f4fhm4eTA 4dTzktjYIx4 WWxQRMcKJ4w H9uUfqKSbZw -rkOp8ub2R8 stJH6XgImoU'); seed('ok', 'ufc', 'lGXQFpdtGQY qUnUCbOswE8 -Ai-Qdew9wQ 9yv28rKSYpY');
seed('ok', 'daznboxing', 'MBqra1Pmj-Q rFTFsM4yrvc squ76dgiY2w'); seed('ok', 'bkfc', 'c4TyhG8PcA0 TZG9d6iIl-Q'); seed('ok', 'nbcsports', 'M2hOakfukCk'); seed('ok', 'ufcbr', 'xlSttJ9gSlo BhmXdMDDSxI P9PFUho950g');
seed('ok', 'skysportsboxing', 'emhWtrFZA2Q'); seed('ok', 'goldenboyboxing', 'qbJzMvDJ1SU'); seed('ok', 'onechampionship', 'GbqHe1lC1BE'); seed('ok', 'hbo', 'UM0bpk6pSBw');
seed('private', '', 'YoJBn7Y6mIU S_S8j9nl4tk lMWajagFs-s pDeIK7rt5W0 G1qUazfWK8o 3JEdZ30pb84'); seed('gone', '', '05m_Y13jNUg');
seed('ok', 'other', '5n4A_0Znd50 6-FBRCUmFBQ E6g0tWKOsc8 Er6nE4yjOwA NGK4rAfO574 yKdi_7cscd0 M-Inq5r61ZY r1EEajnM6JM');
/* An official upload of the same fight, for eight registry links that cannot be used. It plays until the owner saves another link. */
const BETTER = { 'yKdi_7cscd0': 'qUnUCbOswE8', 'G1qUazfWK8o': '-Ai-Qdew9wQ', '3JEdZ30pb84': '9yv28rKSYpY', 'lMWajagFs-s': 'BhmXdMDDSxI', 'pDeIK7rt5W0': 'P9PFUho950g', 'E6g0tWKOsc8': 'GbqHe1lC1BE', '6-FBRCUmFBQ': 'n6ulwILFeOQ', '5n4A_0Znd50': 'UM0bpk6pSBw' };

/* the same link shapes the game's player accepts. Anything else is not a video that can play here. */
function idOf(link) {
  let u; try { u = new URL(String(link || '').trim()); } catch (e) { return ''; }
  const host = u.hostname.replace(/^(www|m)\./, ''), p = u.pathname.split('/').filter(Boolean); if (u.protocol !== 'https:') return '';
  const id = host === 'youtu.be' ? p[0] : ['youtube.com', 'youtube-nocookie.com'].includes(host) ? (p[0] === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(p[0]) ? p[1] : '') : '';
  return /^[\w-]{11}$/.test(id || '') ? id : '';
}
const short = id => 'https://youtu.be/' + id;
const official = handle => OFFICIAL.has(String(handle || '').toLowerCase());
/* YouTube's answer, by status number: 200 exists and may play elsewhere, 401 not on other sites, 403 private, 404 or 400 gone. Anything else says nothing. */
const FROM = { 200: 'ok', 400: 'gone', 401: 'blocked', 403: 'private', 404: 'gone' };
function read(id, a) {
  const found = FROM[a?.status]; if (!found) return null; const cut = v => String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 140);
  return { id, found, title: found === 'ok' ? cut(a.title) : '', channel: found === 'ok' ? cut(a.channel) : '', handle: found === 'ok' ? (/youtube\.com\/@([\w.-]{1,60})$/.exec(String(a.url || ''))?.[1] || '').toLowerCase() : '' };
}
/* status: ready, approval, restricted, broken, missing or unchecked. Only "ready" is offered in the game. */
function status(link, check) {
  link = String(link || '').trim(); if (!link) return { status: 'missing', why: 'No video link has been added.' };
  const id = idOf(link); if (!id) return { status: 'broken', why: 'This is not a YouTube video link, so it cannot play inside the game.' };
  const c = check?.id === id && check.found ? check : FOUND[id], more = c ? { id, title: c.title || '', channel: c.channel || '', official: official(c.handle), at: c.at || null, plays: c.plays || '' } : { id };
  if (!c) return { ...more, status: 'unchecked', why: 'This link has not been checked yet.' };
  if (c.found === 'gone') return { ...more, status: 'broken', why: 'YouTube says this video was removed or never existed.' };
  if (c.found === 'private') return { ...more, status: 'broken', why: 'The person who posted this video made it private.' };
  if (c.found === 'blocked') return { ...more, status: 'restricted', why: 'The channel does not allow this video to play on other websites.' };
  if (c.plays === 'no') return { ...more, status: 'restricted', why: 'YouTube refused to play this video when it was tested.' };
  if (official(c.handle) || c.allowed === true) return { ...more, status: 'ready', approved: c.allowed === true, why: official(c.handle) ? 'Posted by an official channel.' : 'You approved this video.' };
  return { ...more, status: 'approval', why: 'This video works, but it was not posted by a channel known to be official.' };
}
/* the official upload that stands in for a link that cannot be used */
const better = (link, s) => s.status === 'ready' ? '' : BETTER[idOf(link)] ? short(BETTER[idOf(link)]) : '';
/* the link the game plays for a registry record, or nothing, which means the animation only */
function play(m) { const link = String(m?.matchVideoUrl || '').trim(), s = status(link, m?.fightVideo); return s.status === 'ready' ? link : better(link, s); }
module.exports = { idOf, read, status, better, play, official, OFFICIAL };

},
'./registry': (module, exports, require) => {
'use strict';
/* Reads fights from the existing Shadow Fight Registry. Read only: nothing here can write to it.
   Documented differences in the old records are cleaned while copying:
   - a knockout marker counts only in the round the fight really ended
   - a gold-corner round win is read from either fighter's record, so it pays 100 + 25 like red
   - both 500 and 25 finish markers mean the same thing, and a correct finish always pays 500 */
const { PTS, SPORTS, officialErrors } = require('./rules');
const { play: playVideo } = require('./videos');
const OWNER_FIX = {
  '671a8ad617ad6752ffd1c22f': { skip: 'Video game gameplay, not a real fight' },
  '66ee19d922a1cfee02c10738': { sport: 'boxing' },
  '670472bece8c1629c2c6b9c7': { skip: 'On hold until the owner confirms its scores and the full names' },
};
const txt = v => String(v ?? '').trim();
/* Spelling fixed while copying. The registry itself is not changed, and the owner can still edit any name. */
const SPELL = {
  'flyod mayweather': 'Floyd Mayweather', 'mikael mayer': 'Mikaela Mayer', 'frazer clark': 'Frazer Clarke', 'khallid graidia': 'Khalid Graidia',
  'endysemeleer': 'Endy Semeleer', 'tyjani beztatati': 'Tyjani Beztati', 'yuri farcus': 'Yuri Farcas', 'stepn thompson': 'Stephen Thompson',
  'subastian fundora': 'Sebastian Fundora', 'julio ceaser chavez': 'Julio Cesar Chavez', 'olek sandr usyk': 'Oleksandr Usyk', 'fernado vargas': 'Fernando Vargas',
  'jose louis castillo': 'Jose Luis Castillo', 'jaron boots enis': 'Jaron Ennis', 'jean siva': 'Jean Silva', 'connor benn': 'Conor Benn', 'alfred angulo': 'Alfredo Angulo', 'johny lawson': 'Jonny Lawson',
};
const PLACE = { 'don king': 'Don King', 'top rank': 'Top Rank', 'netflix': 'Netflix', 'nbc sports': 'NBC Sports', 'hbo after dark': 'HBO After Dark', 'mayweather promotions': 'Mayweather Promotions', 'premier boxing': 'Premier Boxing', 'bybbkb': 'BYB BKB' };
/* Many old names were typed in capitals. The copy uses normal capitals; the owner can still edit any name. */
const typed = v => { const t = txt(v).replace(/\s+/g, ' '); return t && t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s'’.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\bMc(\p{L})/gu, (_, b) => 'Mc' + b.toUpperCase()).replace(/\b(Ii|Iii|Iv)\b/g, x => x.toUpperCase()) : t; };
const person = v => { const t = typed(v); return SPELL[t.toLowerCase()] || t; }, place = v => PLACE[txt(v).toLowerCase()] || txt(v);
const n = v => (v !== null && v !== '' && v !== undefined && Number.isFinite(Number(v)) ? Math.round(Number(v)) : NaN);
const classify = t => /bare/i.test(t) ? 'bareknuckle' : /kick/i.test(t) ? 'kickboxing' : /mixed martial|\bmma\b/i.test(t) ? 'mma' : /special|against/i.test(t) ? '' : /wrestling/i.test(t) ? 'wrestling' : /boxing/i.test(t) ? 'boxing' : '';
const when = v => { const d = new Date(v); return v && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'Date not recorded'; };

/* A mystery contest moves a past fight to a new date, so the date it was really fought comes first. */
const fought = m => m.shadowOriginalMatchDate || m.matchDate, low = v => txt(v).toLowerCase(), wr = m => m.gameMode === 'PRO_WRESTLING' || !!m.competitorA;
const sportOf = m => wr(m) ? 'wrestling' : OWNER_FIX[txt(m._id)]?.sport || classify(txt(m.matchCategoryTwo)) || classify(txt(m.matchCategory));
const styleOf = (a, b) => Math.abs([...a + b].reduce((t, c) => t * 31 + c.charCodeAt(0) | 0, 7)) % 12;

function fromRegistry(m) {
  const id = txt(m?._id?.$oid || m?._id || m?.id), name = `${txt(m?.matchFighterA || m?.competitorA?.displayName) || 'Unnamed'} vs ${txt(m?.matchFighterB || m?.competitorB?.displayName) || 'unnamed'}`, bad = why => ({ id, name, why });
  if (!m || typeof m !== 'object' || !id) return bad('Not a fight record');
  const fix = OWNER_FIX[id] || {}; if (fix.skip) return bad(fix.skip);
  let sport, off, a, b, rounds, date, venue;
  if (m.gameMode === 'PRO_WRESTLING' || m.competitorA) {
    if (m.status && m.status !== 'FINALIZED') return bad('Not finished yet');
    sport = 'wrestling'; a = person(m.competitorA?.displayName); b = person(m.competitorB?.displayName); rounds = 1; date = when(m.scheduledAt || m.matchDate); venue = place(m.venue || m.eventName);
    const s = x => SPORTS.wrestling.stats.map(k => n(x?.[k]));
    if (!['A', 'B'].includes(m.officialWinner)) return bad('No winner recorded');
    off = { n: 1, rw: m.officialWinner, stats: [[s(m.officialStats?.competitorA), s(m.officialStats?.competitorB)]], fin: null, method: txt(m.finishType).toUpperCase() || 'OTHER', winner: m.officialWinner };
  } else {
    /* A finished fight that was reused as a mystery contest is left as Closed afterwards. */
    if (m.matchStatus && m.matchStatus !== 'Finished' && !(m.matchStatus === 'Closed' && m.shadowAutoPublished === true)) return bad('Not finished yet');
    sport = fix.sport || classify(txt(m.matchCategoryTwo)) || classify(txt(m.matchCategory)); if (!sport || sport === 'wrestling') return bad('Combat sport not recognized');
    a = person(m.matchFighterA); b = person(m.matchFighterB); date = when(fought(m)); venue = place(m.venue || m.matchName);
    const M = SPORTS[sport].stats.length === 3 ? m.BoxingMatch : m.MMAMatch, order = L => [...(L || [])].sort((x, y) => (x.roundNumber || 0) - (y.roundNumber || 0)), one = order(M?.fighterOneStats), two = order(M?.fighterTwoStats);
    if (!one.length || one.length !== two.length) return bad('Round scores are missing');
    rounds = Math.max(n(m.maxRounds) || 0, one.length);
    const rw = one.map((r, i) => Number(r.RW) === PTS.RW ? 'A' : Number(two[i].RW) === PTS.RW || (Number(r.RW) === PTS.RL && Number(two[i].RL) === PTS.RW) ? 'B' : ''); if (rw.includes('')) return bad('A round has no winner');
    const mark = one.map((r, i) => Number(r.KO) === PTS.KO ? 'A' : (Number(r.KO) === 25 && Number(two[i].KO) !== 25) || (Number(two[i].KO) === PTS.KO && Number(two[i].SP) !== PTS.KO) ? 'B' : ''), hits = mark.filter(Boolean).length, every = hits === mark.length && hits > 1;
    if (hits > 1 && !every) return bad('More than one finish is recorded');
    /* The earliest records marked a corner in every round. There, a finish exists only if the fight stopped early. */
    const end = every ? (one.length < rounds ? one.length - 1 : -1) : mark.findIndex(Boolean), fin = end < 0 ? null : { r: end + 1, side: mark[end] }, len = fin ? fin.r : one.length;
    off = { n: len, rw: rw.slice(0, len).join(''), stats: one.slice(0, len).map((r, i) => [r, two[i]].map(x => SPORTS[sport].stats.map(k => n(x[k])))), fin, method: fin ? 'KO' : 'Decision' };
  }
  if (!a || !b) return bad('A fighter name is missing');
  if ([a, b].some(x => /^test\b/i.test(x))) return bad('This looks like a test entry, not a real fight');
  if (off.stats.flat(2).some(Number.isNaN)) return bad('Some round numbers are blank');
  const e = officialErrors(sport, off, rounds); if (e.length) return bad(e[0]);
  const regImage = [m.fightPosterImage, m.promotionBackground].map(txt).find(u => /^https:\/\//.test(u)) || '';
  return { id, name, off, f: { sport, a, b, date, venue: venue || 'Venue not recorded', rounds, regImage, vurl: playVideo(m), style: styleOf(a, b) } };
}

/* The registry's own final step: only an administrator can mark a fight Finished, or a wrestling match FINALIZED. */
const finalized = m => wr(m) ? m.status === 'FINALIZED' : m.matchStatus === 'Finished';
/* What the fight library may show, scored or not. Never any scores. Returns null for anything the owner has not put on display:
   drafts, switched-off fights, test entries, fights on hold, contests still to come, and a mystery contest that is open right now. */
function listing(m, now = Date.now()) {
  const id = txt(m?._id); if (!id || OWNER_FIX[id]?.skip) return null;
  if ([m.matchStatus, m.status, m.matchShadowStatus].some(v => low(v) === 'draft') || m.draft === true || m.isDraft === true || low(m.matchShadowStatus) === 'inactive') return null;
  if (m.shadowIdentityHidden === true && low(m.matchShadowOpenStatus) !== 'closed') return null;
  const w = wr(m), sport = sportOf(m), t = new Date(fought(m)).getTime();
  if (!sport || /^(cancelled|canceled)$/i.test(txt(m.status)) || (w && !finalized(m) && !(fought(m) && t < now))) return null;
  const a = person(w ? m.competitorA?.displayName : m.matchFighterA), b = person(w ? m.competitorB?.displayName : m.matchFighterB); if (!a || !b || [a, b, txt(m.matchName)].some(x => /^test\b/i.test(x))) return null;
  /* The pictures the registry holds: both fighters and the fight poster. artwork.js decides which of them the card shows. */
  const ra = txt(w ? m.competitorA?.image : m.fighterAImage), rb = txt(w ? m.competitorB?.image : m.fighterBImage), rp = [m.fightPosterImage, m.promotionBackground].map(txt).find(u => /^https:\/\//.test(u)) || '';
  return { id, sport, a, b, date: when(fought(m)), venue: place(m.venue || (w ? m.eventName : m.matchName)) || 'Venue not recorded', rounds: w ? 1 : n(m.maxRounds) || 0, style: styleOf(a, b), ra, rb, rp, final: finalized(m) };
}
/* The same names and pictures the rest of the website shows: the fighter library first, then what is typed on the fight. */
function named(m) {
  const A = m.fighterAId?.displayName ? m.fighterAId : null, B = m.fighterBId?.displayName ? m.fighterBId : null;
  return { ...m, matchFighterA: A?.displayName || m.matchFighterA, matchFighterB: B?.displayName || m.matchFighterB, fighterAImage: (m.fighterAImageOverride && m.fighterAImage) || A?.primaryImage || m.fighterAImage, fighterBImage: (m.fighterBImageOverride && m.fighterBImage) || B?.primaryImage || m.fighterBImage };
}
module.exports = { fromRegistry, listing, finalized, named, OWNER_FIX };

},
'./artwork': (module, exports, require) => {
/* FM INSTANT PLAY artwork. Decides which picture each fight card shows, and prepares new fighter photos by itself.
   The registry's own photos are never changed. A cutout made here is saved as a separate copy in the website's existing Cloudinary storage,
   with the same background removal the website already uses. Nobody's face, body, hands or gear is ever retouched, only cropped. */
const CLOUD = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?:v\d+\/)?([\w./-]+)\.(png|webp|jpe?g|avif)$/i;
const idOf = u => CLOUD.exec(String(u || '').trim())?.[1] || '';
const clear = u => /\.(png|webp)$/i.test(u);
const PHOTO_MIN = 400, POSTER_MIN = 640;

/* Bare knuckle: a picture may show gloves or wraps, so only pictures that were looked at are used on their own. Checked Dec 27, 2026.
   BARE shows bare hands or no hands at all. The rest of BK_OK have wrapped wrists and are cropped to head and shoulders. */
const BARE = new Set(['xvjyros0nmatd3d3kgpr', 'x2rubf056szzvgu2y3qy', 'lfbmwc1q4qkqvzfvfleg', 'z6tjtzicjw5q37hhac6q'].map(x => 'combat_fighters/' + x));
const BK_OK = new Set([...BARE, ...['jb0lef9gzrxejfvq7qxe', 'aey7s44smjll27jqt1nt', 'obol0nayjjo4jjbhg9x9', 'ohs9paimzb0b0ac2yhif'].map(x => 'combat_fighters/' + x), 'promotion_backgrounds/jwjgcircps9zmny652hz']);
const CHOICES = ['auto', 'cut', 'poster', 'drawn'];

/* d: { sport, ra, rb, rp } from the registry. known(url): what was found when that picture was checked, or undefined.
   Returns what the card shows: rp (a fight poster), or pa and pb (two cutouts), or nothing, which means the drawn artwork. */
function resolve(d, choice, known) {
  const none = { pa: '', pb: '', rp: '', wide: false, bk: false }; if (!d || choice === 'drawn') return { ...none, how: 'drawn', why: d ? 'You chose the drawn artwork.' : '' };
  const bk = d.sport === 'bareknuckle', photo = u => { const id = idOf(u); if (!id) return ''; const k = known(u); return k ? k.ok ? k.use || u : '' : clear(u) ? u : ''; };
  const pa = photo(d.ra), pb = photo(d.rb), k = idOf(d.rp) && known(d.rp), cuts = !!(pa && pb), seen = u => !bk || choice !== 'auto' || BK_OK.has(idOf(u));
  const poster = () => ({ ...none, rp: d.rp, wide: k.w > k.h, how: 'poster', why: '' }), pair = () => ({ ...none, pa, pb, bk: bk && !(BARE.has(idOf(d.ra)) && BARE.has(idOf(d.rb))), how: 'cut', why: '' });
  if (choice === 'poster') return k?.w ? poster() : { ...(cuts && !bk ? pair() : { ...none, how: 'drawn' }), why: d.rp ? 'The registry poster no longer loads.' : 'The registry has no poster for this fight.' };
  if (choice === 'cut') return cuts ? pair() : { ...none, how: 'drawn', why: 'The registry needs a clear photo of both fighters, at least 400 pixels each way.' };
  if (k?.ok && seen(d.rp)) return poster(); if (cuts && seen(d.ra) && seen(d.rb)) return pair();
  return { ...none, how: 'drawn', why: cuts ? 'New bare-knuckle photos. Look for gloves or wraps, then choose Fighter cutouts.' : 'A photo is missing or too small. Add clear photos of at least 400 pixels to the fighter library.' };
}

/* Share of see-through pixels in a small PNG, read without any extra library. */
function seeThrough(buf) {
  const zlib = require('zlib'); if (buf.slice(1, 4).toString() !== 'PNG') return 0; let p = 8, w, h, depth, type, pal = null; const data = [];
  while (p < buf.length) { const n = buf.readUInt32BE(p), t = buf.toString('ascii', p + 4, p + 8), b = buf.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = b.readUInt32BE(0); h = b.readUInt32BE(4); depth = b[8]; type = b[9]; if (b[12]) return 0; } else if (t === 'tRNS') pal = Buffer.from(b); else if (t === 'IDAT') data.push(b); p += n + 12; }
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type]; if (!ch || (type !== 3 && depth !== 8) || (type === 3 && !pal) || type === 0 || type === 2) return 0;
  const raw = zlib.inflateSync(Buffer.concat(data)), bpp = Math.max(1, ch * depth >> 3), row = Math.ceil(w * ch * depth / 8); let prev = Buffer.alloc(row), q = 0, clearN = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++], cur = Buffer.from(raw.subarray(q, q + row)); q += row;
    for (let i = 0; i < row; i++) { const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = 0; if (f === 1) v = a; else if (f === 2) v = b; else if (f === 3) v = a + b >> 1; else if (f === 4) { const s = a + b - c, A = Math.abs(s - a), B = Math.abs(s - b), C = Math.abs(s - c); v = A <= B && A <= C ? a : B <= C ? b : c; } cur[i] = cur[i] + v & 255; }
    for (let x = 0; x < w; x++) { const al = type === 3 ? pal[cur[x * depth >> 3] >> 8 - depth - (x * depth & 7) & (1 << depth) - 1] ?? 255 : cur[x * ch + ch - 1]; if (al < 40) clearN++; } prev = cur;
  }
  return clearN / (w * h);
}

/* Looks at one picture. Free: its size, and for a photo whether the background is already clear. Only a photo that is large enough and still has
   a background is cut out, once, and the result is kept. Throws when the storage cannot be reached, so it is simply tried again later. */
async function prepare(url, kind, { fetch: get = fetch, upload, hash }) {
  const ask = async t => { const r = await get(t, { signal: AbortSignal.timeout(12000) }); if (r.status === 404 || r.status === 400) return null; if (!r.ok) throw new Error('storage answered ' + r.status); return r; };
  if (!idOf(url)) return { ok: false, why: 'gone' }; const r = await ask(url.replace('/upload/', '/upload/fl_getinfo/')), i = r && (await r.json()).input; if (!i?.width) return { ok: false, why: 'gone' };
  const out = { w: i.width, h: i.height }, small = Math.min(i.width, i.height) < (kind === 'poster' ? POSTER_MIN : PHOTO_MIN); if (small) return { ...out, ok: false, why: 'small' }; if (kind === 'poster') return { ...out, ok: true };
  const share = async u => { const s = await ask(u.replace('/upload/', '/upload/c_scale,w_48/f_png/').replace(/\.\w+$/, '.png')); return s ? seeThrough(Buffer.from(await s.arrayBuffer())) : 0; }, good = v => v > .04 && v < .93;
  if (clear(url) && good(await share(url))) return { ...out, ok: true }; if (!upload) return { ...out, ok: false, why: 'background' };
  const cut = url.replace('/upload/', '/upload/e_background_removal/f_png,q_auto:best,c_limit,w_900/').replace(/\.\w+$/, '.png'), use = await upload(cut, 'instant_play/cutouts/' + hash(url)); return good(await share(use)) ? { ...out, ok: true, use, cut: true } : { ...out, ok: false, why: 'cut' };
}
module.exports = { resolve, prepare, seeThrough, idOf, CHOICES, PHOTO_MIN, POSTER_MIN };

},
}; const need = n => { if (!made[n]) { const m = { exports: {} }; files[n](m, m.exports, need); made[n] = m.exports; } return made[n]; }; return { rules: need('./rules'), registry: need('./registry'), videos: need('./videos'), verified: need('./verified'), artwork: need('./artwork'), sha256 }; })();
