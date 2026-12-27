/* PRIVATE PREVIEW ONLY: guest mode. Answers the game's own requests inside this page, following the launch server's rules step by step.
   It reads the existing Shadow Fight Registry through the website's public address and never writes to it.
   No account, customer record, FM COINS balance or payment is touched. Progress is kept in this browser only. */
(() => {
  const web = window.fetch.bind(window);
  const R = GUEST_LIB.rules, KEY = 'FMIP guest', turn = b => b.map((x, i) => x ^ KEY.charCodeAt(i % KEY.length));
  const { fromRegistry, listing, finalized, named } = GUEST_LIB.registry, VERIFIED = GUEST_LIB.verified, HELD = new Set(['6702e576c59fc102b84623ed', '670e71f13a56df6bee85e7da', '66ee19d922a1cfee02c10738']);
  const D = { cfg: { open: true, freeOn: true, paidOn: false, sports: { boxing: true, mma: true, kickboxing: true, bareknuckle: true, wrestling: true }, pct: 60, showTarget: false, win: 500, play: 50, fee: 5, prize: null, max: 20, minFree: 0, rev: 4 }, order: null, sponsors: false, typical: {}, posters: [], off: {} };
  let L = [], readAt = 0, busy = null;
  /* Card pictures follow the launch rules. Fight posters are measured here; nothing is cut out or saved from a guest page. */
  const A = GUEST_LIB.artwork, seen = new Map(); const look = u => seen.get(u), measure = async u => { if (seen.has(u)) return; try { const r = await web(u.replace('/upload/', '/upload/fl_getinfo/')), i = r.ok ? (await r.json()).input : null; seen.set(u, i?.width ? { w: i.width, h: i.height, ok: Math.min(i.width, i.height) >= A.POSTER_MIN } : { ok: false }); } catch (e) { seen.set(u, { ok: false }); } };
  const pics = d => { const { how, why, ...x } = A.resolve(d, 'auto', look); return x; };
  /* the same steps as the launch server: list, check, then keep only finished, complete fights that are not held */
  /* Videos saved on the preview's Fight Video Management page. They stay in this browser. */
  const saved = () => { try { return localStorage.getItem('fmip-guest-videos') || '{}'; } catch (e) { return '{}'; } }; let savedAt = '';
  async function read() {
    const mineRaw = saved(), mine = JSON.parse(mineRaw); savedAt = mineRaw;
    const r = await web(String(window.FMIP_API || '') + '/shadow', { cache: 'no-store' }); if (!r.ok) throw new Error('registry'); const rows = (await r.json()).map(raw => named({ ...raw, ...(mine[raw._id] || {}), fighterAId: raw.fighterA || raw.fighterAId, fighterBId: raw.fighterB || raw.fighterBId })), ready = [], wait = [], off = {};
    await Promise.all([...new Set(rows.map(m => listing(m)?.rp).filter(u => u && A.idOf(u)))].map(measure));
    for (const m of rows) {
      const id = String(m._id); if (HELD.has(id)) continue; const d = listing(m), x = fromRegistry(m); if (!d) continue;
      const good = !!x.f && R.ROUNDS[x.f.sport].includes(x.f.rounds), print = good ? GUEST_LIB.sha256('fmip|' + x.id + '|' + JSON.stringify(x.off)).slice(0, 24) : '';
      if (good && (finalized(m) || VERIFIED[id] === print)) { const { regImage, vurl, ...f } = x.f; ready.push({ id: 'reg-' + id, ...f, image: '', feat: false, sample: false, ...pics(d), ready: true }); off['reg-' + id] = { o: x.off, vurl, ver: true, src: 'registry' }; }
      else { const { final, ra, rb, rp, ...f } = d; wait.push({ ...f, ...pics(d), id: 'reg-' + id, image: '', ready: false, label: final ? 'Not Yet Available' : 'Coming Soon' }); }
    }
    const pair = f => [f.sport, ...[f.a, f.b].map(x => x.toLowerCase()).sort(), f.date].join('|'), seen = new Set(ready.map(pair)); const W = wait.filter(f => !seen.has(pair(f)) && seen.add(pair(f)));
    L = ready.map(f => { const o = off[f.id].o, max = R.maxScore(f.sport, o); return { f, off: o, max }; }).filter(x => R.reachable(x.f.sport, x.off, R.targetAt(x.max, D.cfg.pct)));
    D.posters = [...L.map(x => x.f), ...W]; D.off = off;
    for (const k in R.SPORTS) { const M = L.filter(x => x.f.sport === k); if (M.length < 8) continue; const all = M.flatMap(x => x.off.stats.flat()); D.typical[k] = R.SPORTS[k].stats.map((_, q) => { const v = all.map(z => z[q]).sort((a, b) => a - b), at = p => v[Math.floor(p * (v.length - 1))]; return [at(.1), at(.9)]; }); }
    readAt = Date.now();
  }
  const follow = () => Date.now() - readAt < 60000 && saved() === savedAt ? null : (busy ||= read().finally(() => { busy = null; }));
  const SAVE = 'fmip-guest-2', clone = o => JSON.parse(JSON.stringify(o)), sha = GUEST_LIB.sha256, pick = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }, hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const empty = () => ({ E: [], held: {}, activeId: null }); let G = empty();
  try { const s = localStorage.getItem(SAVE); if (s) G = JSON.parse(new TextDecoder().decode(turn(Uint8Array.from(atob(s), c => c.charCodeAt(0))))); } catch (e) { G = empty(); }
  const keep = () => { try { let t = ''; turn(new TextEncoder().encode(JSON.stringify(G))).forEach(c => { t += String.fromCharCode(c); }); localStorage.setItem(SAVE, btoa(t)); } catch (e) { /* kept in memory only */ } };
  const no = (status, code, message, extra) => { throw Object.assign(new Error(message), { status, code, extra }); };
  const cfg = D.cfg;
  const seal = s => sha(['FMIP', s.fightId, s.pct, s.max, s.target, s.salt, s.x].join('|')).slice(0, 20).toUpperCase().match(/.{5}/g).join('-');
  const show = e => { const { s, day: _, seen, ...o } = e; o.phase = e.status === 'card' ? 'card' : 'reveal'; o.shown = 0; if (e.status === 'done') Object.assign(o, { fightId: s.fightId, max: s.max, target: s.target, salt: s.salt, x: s.x, proof: { off: s.off, a: s.f.a, b: s.f.b, date: s.f.date, venue: s.f.venue, max: s.max, ver: s.f.ver, src: s.f.src }, fight: D.off[s.fightId] ? { ...s.f, vurl: D.off[s.fightId].vurl } : s.f }); return clone(o); };
  const hold = (sport, posterId) => {
    const all = L.filter(x => x.f.sport === sport), name = R.SPORTS[sport].name, played = new Set(G.E.map(e => e.s.fightId)), h = G.held[sport], was = h && all.find(x => x.f.id === h); if (was) return { ...was, repeat: played.has(h) };
    let P = all.filter(x => x.f.id !== posterId && !played.has(x.f.id)), repeat = false; if (!P.length) { P = all.filter(x => x.f.id !== posterId); repeat = true; }
    if (!P.length) no(409, 'EMPTY_CATEGORY', `No ${name} challenge is available right now. Nothing was charged. Pick another sport.`); const x = P[pick(P.length)]; G.held[sport] = x.f.id; keep(); return { ...x, repeat };
  };
  const check = (sport, mode) => { if (!R.isSport(sport)) no(400, 'BAD_SPORT', 'Please pick one of the five sports.'); if (!cfg.sports[sport]) no(409, 'SPORT_OFF', 'That sport is switched off right now.'); if (mode && mode !== 'free') no(409, 'MODE_OFF', 'Paid challenges are switched off right now.'); };
  const find = id => G.E.find(e => e.id === id) || no(404, 'NO_ENTRY', 'That challenge could not be found.');
  const answer = (method, path, b, q) => {
    if (path === '/state') { const done = G.E.filter(e => e.status === 'done' && e.seen).slice().reverse(), act = G.E.find(e => e.id === G.activeId), seen = new Set(G.E.map(e => e.s.fightId));
      return { realMoney: false, cfg, order: D.order, sponsors: D.sponsors, posters: D.posters, typical: D.typical, recent: G.E.filter(e => e.status === 'done').slice(-6).reverse().map(e => ({ who: 'Guest', sport: e.sport, score: e.score, pct: e.pct, win: e.win, at: e.doneAt })),
        me: { who: 'Guest', active: act ? show(act) : null, entries: done.slice(0, 60).map(show), older: Math.max(0, done.length - 60), balance: 50, coins: G.E.reduce((t, e) => t + (e.coins || 0), 0), topups: 0, paid: null, left: Object.fromEntries(Object.keys(R.SPORTS).map(k => [k, L.filter(x => x.f.sport === k && !seen.has(x.f.id)).length])) } }; }
    if (path === '/offer') { check(b.sport); const x = hold(b.sport, b.posterId); return { pct: cfg.pct, fee: cfg.fee, prize: cfg.prize, reward: { win: cfg.win, play: cfg.play }, repeat: x.repeat }; }
    if (path === '/challenges') {
      check(b.sport, b.mode || 'free'); const old = G.E.find(e => e.id === G.activeId); if (old) return { entry: show(old), resumed: true }; const today = day(Date.now());
      if (cfg.max && G.E.filter(e => e.day === today).length >= cfg.max) no(429, 'LIMIT', `You have used all ${cfg.max} free challenges for today. Come back tomorrow.`);
      const { f, off, max, repeat } = hold(b.sport, b.posterId), i = D.off[f.id], s = { fightId: f.id, pct: cfg.pct, max, target: R.targetAt(max, cfg.pct), salt: hex(16), off, x: JSON.stringify(off), f: { ...f, ver: i.ver, src: i.src, vurl: i.vurl, women: i.women, look: i.look, moves: i.moves } }, blank = () => ({ a: R.SPORTS[f.sport].stats.map(() => ''), b: R.SPORTS[f.sport].stats.map(() => ''), w: '', f: '', ...(R.isWr(f.sport) ? { t: '' } : {}) });
      const e = { id: 'c' + Date.now().toString(36).padStart(9, '0') + hex(8), sport: f.sport, rounds: f.rounds, mode: 'free', posterId: b.posterId || null, status: 'card', seen: false, repeat, pct: cfg.pct, fee: 0, prize: 0, reward: { win: cfg.win, play: cfg.play }, open: false, code: seal(s), s, picks: Array.from({ length: f.rounds }, blank), cur: 0, at: Date.now(), day: today, lockedAt: null, coins: 0 };
      delete G.held[f.sport]; G.E.push(e); G.activeId = e.id; keep(); return { entry: show(e), resumed: false };
    }
    const m = /^\/challenges\/([^/]+)\/(draft|lock|finish)$/.exec(path); if (m) { const e = find(m[1]);
      if (m[2] === 'draft') { if (e.status === 'card') { e.picks = b.picks; e.cur = b.cur; keep(); } return { ok: true }; }
      if (m[2] === 'finish') { if (e.status !== 'done') no(409, 'NOT_LOCKED', 'Lock your card first.'); e.seen = true; if (G.activeId === e.id) G.activeId = null; keep(); return { ok: true }; }
      if (e.status !== 'card') no(409, 'ALREADY_ENTERED', 'This challenge already has a locked card. The second copy was refused.', { entry: show(e) });
      const { card, error } = R.readCard(e.sport, b.picks, e.rounds); if (error) no(400, 'BAD_CARD', error);
      const one = R.scoreCard(e.sport, e.s.off, card), two = R.recheck(e.sport, e.s.off, card); if (one.total !== two || one.total > e.s.max || seal(e.s) !== e.code) no(409, 'HELD', 'We are double-checking this challenge. Your card is safe.');
      const win = one.total >= e.s.target, now = Date.now(); Object.assign(e, { status: 'done', picks: card, lockedAt: now, doneAt: now, score: one.total, sum: one.sum, win, coins: e.reward.play + (win ? e.reward.win : 0) }); keep(); return { entry: show(e) };
    }
    if (path === '/leaderboard') { const from = q.get('per') === 'day' ? [day(Date.now())] : q.get('per') === 'week' ? Array.from({ length: 7 }, (_, i) => day(Date.now() - i * 864e5)) : null, sp = q.get('sport'), A = q.get('mode') === 'paid' ? [] : G.E.filter(e => e.status === 'done' && (!from || from.includes(e.day)) && (!R.isSport(sp) || e.sport === sp));
      if (q.get('per') === 'high') return { high: A.slice().sort((a, b) => b.score - a.score).slice(0, 15).map(e => ({ who: 'Guest', sport: e.sport, score: e.score, at: e.doneAt, me: true })) };
      return { rows: A.length ? [{ who: 'Guest', n: A.length, w: A.filter(e => e.win).length, pts: A.reduce((t, e) => t + e.score, 0), high: Math.max(...A.map(e => e.score)), rank: 1, me: true }] : [] }; }
    return no(404, 'NOT_FOUND', 'Not part of the guest demonstration.');
  };
  const out = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  window.fetch = async (url, o = {}) => { const m = /\/api\/instant-play(\/[^?]*)(?:\?(.*))?$/.exec(String(url)); if (!m) return web(url, o); try { try { await follow(); } catch (e) { if (!L.length) no(503, 'SERVER', 'The fight registry could not be read. Please try again in a moment.'); } return out(200, answer(o.method || 'GET', m[1], o.body ? JSON.parse(o.body) : {}, new URLSearchParams(m[2] || ''))); } catch (e) { if (!e.status) console.error(e); return out(e.status || 500, { code: e.code || 'SERVER', message: e.status ? e.message : 'Something went wrong. Please try again.', ...(e.extra || {}) }); } };
  /* Video check: opens one chosen fight as a finished card, so its real video can be watched in the game's own fight area. */
  const demo = id => { const x = L.find(y => y.f.id === id), i = D.off[id], { f, off, max } = x, n = R.SPORTS[f.sport].stats.length, s = { fightId: f.id, pct: cfg.pct, max, target: R.targetAt(max, cfg.pct), salt: hex(16), off, x: JSON.stringify(off), f: { ...f, ver: i.ver, src: i.src, vurl: i.vurl, women: i.women, look: i.look, moves: i.moves } };
    const picks = Array.from({ length: f.rounds }, () => ({ a: Array(n).fill('5'), b: Array(n).fill('5'), w: 'A', f: '' })), now = Date.now(), one = R.scoreCard(f.sport, off, picks);
    const e = { id: 'c' + now.toString(36).padStart(9, '0') + hex(8), sport: f.sport, rounds: f.rounds, mode: 'free', posterId: null, status: 'done', seen: false, repeat: false, pct: cfg.pct, fee: 0, prize: 0, reward: { win: cfg.win, play: cfg.play }, open: false, code: seal(s), s, picks, cur: 0, at: now, day: 'check', lockedAt: now, doneAt: now, score: one.total, sum: one.sum, win: one.total >= s.target, coins: 0 };
    G.E = G.E.filter(y => y.id !== G.activeId && y.day !== 'check'); G.E.push(e); G.activeId = e.id; keep(); };
  window.GUEST = { demo, fights: async () => { await follow(); return L.map(x => ({ ...x.f, vurl: D.off[x.f.id].vurl })); }, reset: () => { G = empty(); try { ['fmip-guest-2', 'fmip-draft', 'fmip-next'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* memory only */ } } };
})();
