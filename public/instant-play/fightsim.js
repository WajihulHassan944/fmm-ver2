/* Animated fight simulation. Driven by the round numbers; it is never real footage. */
const POV = { warm: 'red', gold: 'gold' };
function mountSim(canvas, sport, opts) {
  const ctx = canvas.getContext('2d'), G = Fig.GEAR[sport], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const bg = new Image(); bg.src = '/instant-play/img/arena.jpg'; let place = null, W = 0, H = 0, raf = 0, dead = false, clock = 0, last = 0, flash = 0;
  /* the mat: MMA fights go down and get back up. These moves are for show; they are never counted or scored.
     They are written as simple calls (takedown, stand), so a list of moments from the real video can drive them later. */
  let mat = null, live = false, plan = 0, setup = null, turn = 0; const cur = [null, null], looks = opts.looks || [{}, {}];
  const onMat = () => mat && mat.phase === 'down', GM = { ST: ['gp', 'gp', 'gel'], EL: ['gel'], KN: ['gkn'], KI: ['gkn'], HP: ['gp'], TP: ['gp'], BP: ['gp'], K: ['gkn'], PM: ['gp'], FM: ['gp'] };
  function takedown(side, stay) { if (still || ending || mat) return; act.forEach(a => a.q = []); mat = { phase: 'shoot', t: clock, top: side, until: stay || 2.4 + Math.random() * 1.2 }; }
  function stand() { if (mat && mat.phase !== 'up') { if (mat.phase === 'shoot') mat = null; else mat = { ...mat, phase: 'up', t: clock }; act.forEach(a => a.q = []); } }
  /* short scenes for every sport. With moments marked from the real video they play in that order; without them, a few generic ones fill in.
     A knockdown is only ever shown when it was marked, because inventing one would be wrong about a real fight. */
  let sc = null, push = 0; const pend = [], LAST = { clinch: 1.7, press: 2.2, knock: 3.1, near: 2.9, hold: 2.9, run: 2.1, leap: 2.9, flurry: 1.3, slam: 1.5 };
  const AUTO = { boxing: ['clinch', 'press'], bareknuckle: ['clinch', 'press'], kickboxing: ['press', 'clinch'], mma: ['takedown', 'takedown', 'clinch', 'takedown', 'press'], wrestling: ['run', 'near', 'leap', 'hold'] };
  const fall = (s, d = 0) => opts.land && opts.land('', 'fall', s, d / Math.min(speed, 2.5));
  /* moments: [{ r: round, t: seconds into the round, k: what, s: who }], in time order */
  let done = -1; const follow = (r, sec) => { const L = opts.moments; if (!L) return; for (let i = done + 1; i < L.length; i++) { const m = L[i]; if (m.r > r || m.r === r && m.t > sec) break; done = i; if (m.r === r) moment(m.k, m.s); } };
  function moment(k, s) { if (!still && !ending && !setup) pend.push([k, s]); }
  function begin([k, s]) {
    if (k === 'up') return stand(); if (k === 'takedown') return takedown(s, opts.moments ? 99 : 0); act.forEach(a => a.q = []); if (k === 'slam') strike(s, 'PM');
    sc = { k, s, t: clock, d: LAST[k] || 1.5, n: 0 }; if (k === 'knock') { opts.land && opts.land('HP', 'hook', s, .12); fall(s, .5); } if (k === 'near') fall(s, .35); if (k === 'leap') { fall(s, .3); fall(s, 1.42); } if (k === 'run') fall(s, 1.15); if (k === 'hold') fall(s, .4);
  }
  /* [pose, slide in, height, facing] for the fighter doing it (me) and the other one */
  function scenePose(i, bob) {
    const u = clock - sc.t, me = sc.s === i, P = Fig.P, m = Fig.mix, s = Math.sin(clock * 6 + i), up = (a, from) => u < from ? a : u < from + .4 ? P.sit : u < from + .65 ? P.low : bob;
    if (sc.k === 'clinch') return [m(P.clinch, P.low, .12 + .1 * s), .085 + .008 * s];
    if (sc.k === 'knock') return me ? [bob, u > .35 ? -.2 : 0] : u < .1 ? [bob, 0] : [u < .3 ? P.hit : up(P.gflat, 1.7), .02];
    if (sc.k === 'near') return me ? [u < .35 ? P.shoot : u < 2.05 ? P.pin : up(P.sit, 2.0), u < 2.05 ? .19 : -.02] : [u < .35 ? P.hit : u < 1.95 ? P.gflat : u < 2.2 ? P.upk : up(P.gup, 2.1), u < 2.3 ? .19 : 0];
    if (sc.k === 'hold') return me ? [u < .35 ? P.shoot : u < 2.2 ? P.choke : up(P.sit, 2.1), u < 2.3 ? .17 : 0] : [u < .35 ? P.hit : u < 2.2 ? m(P.choked, P.tap1, .5 + .5 * s) : up(P.sit, 2.1), u < 2.3 ? .22 : 0, 0, u > .4 && u < 2.3];
    if (sc.k === 'run') { const st = Math.sin(clock * 17); if (me) return u < .45 ? [m(P.run, P.run2, .5 + .5 * st), -.62 * u / .45, 0, true] : u < 1.05 ? [m(P.run, P.run2, .5 + .5 * st), -.62 + .78 * (u - .45) / .6] : u < 1.35 ? [P.line, .18] : [bob, 0]; return u < 1.08 ? [bob, 0] : [u < 1.22 ? P.hit : u < 1.6 ? P.gflat : u < 1.85 ? P.sit : bob, .02]; }
    if (sc.k === 'leap') { if (!me) return [u < .3 ? P.hit : up(P.gflat, 2.1), .12]; if (u < .75) return [m(P.run, P.run2, .5 + .5 * Math.sin(clock * 15)), -.5 * Math.min(1, u / .4), .2 * Math.max(0, (u - .4) / .35)]; if (u < 1.0) return [P.perch, -.5, .22]; if (u < 1.45) { const v = (u - 1) / .45; return [m(P.perch, P.splash, Math.min(1, v * 1.6)), -.5 + .66 * v, .22 + .75 * v - .93 * v * v]; } return [u < 2.0 ? P.pin : up(P.sit, 1.95), u < 2.1 ? .16 : 0, 0]; }
    return null;
  }
  function matStep() {
    push += ((sc && sc.k === 'press' && clock - sc.t < 1.9 ? (sc.s ? -1 : 1) * .62 : 0) - push) * .07;
    if (sc && clock - sc.t > sc.d) { sc = null; plan = clock + (sport === 'wrestling' ? .9 : 2) + Math.random() * 1.4; }
    if (sc && sc.k === 'flurry' && clock - sc.t > sc.n * .24) { sc.n++; strike(sc.s, pick(sport === 'mma' || sport === 'kickboxing' ? ['ST', 'ST', 'KI'] : ['HP', 'HP', 'BP'])); }
    if (sc) return; if (mat && mat.phase === 'down' && pend.length && clock - mat.t > .8) { if (pend[0][0] === 'up') pend.shift(); stand(); }
    if (!mat && !setup && !ending && live) { if (pend.length) return begin(pend.shift()); if (!opts.moments && clock > plan) { const A = AUTO[sport]; begin([A[turn++ % A.length], Math.random() < .5 ? 0 : 1]); plan = clock + 9; return; } }
    if (!mat) return;
    const u = clock - mat.t; if (mat.phase === 'shoot' && u > .75) { mat.phase = 'down'; mat.t = clock; opts.land && opts.land('', 'fall', mat.top, 0); }
    else if (mat.phase === 'down' && !setup && u > mat.until) stand(); else if (mat.phase === 'up' && u > .7) { mat = null; plan = clock + 2.4 + Math.random() * 2.6; }
  }
  /* where each fighter should be while they are down: [pose, how far to slide in, facing the same way as the winner] */
  function matPose(i, base) {
    const top = mat.top === i, u = clock - mat.t, q = act[i].q[0], s = Math.sin(clock * 3.4 + i * 1.7) * .5 + .5; let w = 0;
    if (mat.phase === 'shoot') { const k = Math.min(1, u / .3); return top ? [Fig.mix(base, Fig.P.shoot, k), .16 * k + (u > .4 ? .1 : 0)] : u < .4 ? [base, 0] : [Fig.mix(Fig.P.hit, Fig.P.gback, Math.min(1, (u - .4) / .3)), 0]; }
    if (mat.phase === 'up') return [u < .28 ? (top ? Fig.P.gtop : Fig.P.sit) : u < .5 ? Fig.P.low : base, u < .28 ? .1 : 0];
    if (q && clock >= q.t) { const v = (clock - q.t) / q.d; if (v >= 1) act[i].q = []; else w = Math.sin(Math.PI * Math.min(1, v * 1.1)); }
    const m = w > 0 && q ? q.m : ''; if (top) return [Fig.mix(Fig.mix(Fig.P.gtop, Fig.P.gp, .12 + .16 * s), Fig.P[m === 'ghit' ? 'gtop' : m || 'gtop'], w), .19];
    return [Fig.mix(Fig.mix(Fig.P.gback, Fig.P.gup, .3 * s), Fig.P[m || 'gback'], w), .19];
  }
  /* the finish: a hold and a tap, a pin and three counts, or a knockout */
  function endPose(i, bob) {
    const u = clock - ending.t, win = ending.w === i, up = Math.min(1, Math.max(0, (u - ending.hold) / .55));
    if (ending.how === 'sub' || ending.how === 'pin') {
      const sub = ending.how === 'sub', beat = sub && u > .5 && u < ending.hold ? (u * 5 | 0) % 2 : 0;
      if (win) return [Fig.mix(Fig.P[sub ? 'choke' : 'pin'], Fig.P.win, up), (sub ? .15 : .19) * (1 - up)];
      return sub ? [Fig.mix(Fig.P[beat ? 'tap2' : 'tap1'], Fig.P.sit, up), .30 - .24 * up, true] : [Fig.P.gflat, .19 - .1 * up];
    }
    if (ending.how === 'ko' && ending.down) return win ? [Fig.mix(bob, Fig.P.win, Math.min(1, Math.max(0, (u - .8) / .5))), -.06] : [u < .18 ? Fig.P.hit : Fig.P.gflat, .02];
    if (ending.how === 'mat') return win ? [Fig.mix(Fig.P.gtop, Fig.P.win, Math.min(1, Math.max(0, (u - .4) / .6))), .1 * Math.max(0, 1 - u)] : [Fig.P.gflat, .16];
    return null;
  }
  const act = [{ q: [], x: 0 }, { q: [], x: 0 }]; let ending = null, speed = 1, paused = false; const cams = []; let spark = null, hype = 0;
  const fit = () => { const r = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); if (W && H) { place = document.createElement('canvas'); place.width = canvas.width; place.height = canvas.height; const p = place.getContext('2d'); p.scale(r, r); Venue.draw(p, W, H, sport); } };
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  const MOVES = { HP: ['jab', 'cross', 'hook', 'upper'], BP: ['body'], TP: ['jab', 'cross'], ST: ['jab', 'cross', 'hook'], KI: ['kick', 'head'], K: ['kick', 'head'], KN: ['knee'], EL: ['elbow'], PM: ['slam'], FM: ['slam'] };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function strike(side, code) {
    if (ending || setup || mat && !onMat() || sc && !['press', 'flurry'].includes(sc.k)) return; if (mat) { const a = act[side], b = act[1 - side], top = mat.top === side, d = .42; if (a.q.length && clock - a.q[0].t < a.q[0].d * .85) return; const m = top ? pick(GM[code] || ['gp']) : code === 'KI' ? 'upk' : 'gup'; opts.land && opts.land(code, m, side, d * .45 / Math.min(speed, 2.5)); a.q = [{ m, t: clock, d }]; if (top) { b.q = [{ m: 'ghit', t: clock + d * .3, d: d * .9 }]; spark = { t: clock + d * .45, side, mat: true }; } return; }
    const m = pick(MOVES[code] || ['jab']), d = m === 'slam' ? 1.5 : m === 'head' || m === 'kick' ? .55 : .36, a = act[side], b = act[1 - side];
    if (a.q.length && clock - a.q[0].t < a.q[0].d * .8) return; if (b.q[0] && b.q[0].m === 'slam' && clock - b.q[0].t < b.q[0].d) return;
    const touch = m === 'slam' ? 1.02 : d * .45; opts.land && opts.land(code, m, side, touch / Math.min(speed, 2.5)); if (!still) spark = { t: clock + touch, side, low: m === 'body' || m === 'kick' || m === 'knee', big: m === 'slam' };
    if (still) return; a.q = [{ m, t: clock, d }]; b.q = [{ m: m === 'slam' ? 'carried' : 'hit', t: clock + (m === 'slam' ? 0 : d * .25), d: d * (m === 'slam' ? 1 : .8) }]; if (m === 'slam') flash = clock + 1.05;
  }
  function poseOf(i) {
    const a = act[i], s = Math.sin(clock * 5.2 + i * 2), bob = Fig.mix(Fig.P.guard, Fig.P.low, .35 + .3 * s); bob.lh = [bob.lh[0] + .012 * s, bob.lh[1]]; let p = bob, e = { dx: 0, dy: 0, spin: 0 };
    if (ending) { const z = endPose(i, bob); if (z) return [z[0], { dx: z[1], dy: 0, spin: 0, flip: z[2], soft: 9 }]; } else if (setup) { const z = setupPose(i); if (z) return z; } else if (sc && scenePose(i, bob)) { const z = scenePose(i, bob); return [z[0], { dx: z[1] || 0, dy: z[2] || 0, spin: 0, flip: z[3], soft: 17 }]; } else if (mat) { const z = matPose(i, bob); return [z[0], { dx: z[1], dy: 0, spin: 0, soft: act[i].q[0] ? 26 : mat.phase === 'up' ? 16 : 12 }]; }
    if (ending) { const k = Math.min(1, (clock - ending.t) / .75), q = k * k; if (ending.w === i) return [Fig.mix(bob, Fig.P.win, Math.min(1, Math.max(0, (clock - ending.t - .7) / .5))), e]; if (ending.down) { e.dx = -.18 * q; return [Fig.mix(Fig.P.hit, Fig.P.down, q), e]; } return [Fig.mix(bob, Fig.P.stand, k), e]; }
    const q = a.q[0]; if (q && clock >= q.t) { const u = (clock - q.t) / q.d; if (u >= 1) a.q = []; else if (q.m === 'slam') { p = u < .2 ? Fig.mix(bob, Fig.P.grab, u / .2) : u < .4 ? Fig.mix(Fig.P.grab, Fig.P.lift, (u - .2) / .2) : u < .62 ? Fig.P.lift : Fig.mix(Fig.P.lift, Fig.P.low, Math.min(1, (u - .62) / .12)); }
      else if (q.m === 'carried') { const up = u < .2 ? 0 : u < .4 ? (u - .2) / .2 : u < .62 ? 1 : Math.max(0, 1 - (u - .62) / .1), lay = u > .62 ? Math.max(0, u > .85 ? 1 - (u - .85) / .15 : 1) : up; p = Fig.mix(Fig.P.hit, Fig.P.stand, .5); e.spin = -1.5 * Math.max(lay, up); e.dy = .95 * up + .05 * lay; e.dx = .25 * lay + .7 * up; }
      else { const w = Math.sin(Math.PI * Math.min(1, u * 1.15)); p = Fig.mix(bob, Fig.P[q.m], Math.max(0, w)); if (q.m !== 'hit') e.dx = .035 * w; else e.dx = -.03 * w; } }
    return [p, e];
  }
  /* the hold or the pin is already on when the clock runs out, so the ending makes sense */
  function setupPose(i) { const u = clock - setup.t, win = setup.w === i, sub = setup.how === 'sub'; if (u < .75) { mat = mat || { phase: 'shoot', t: setup.t, top: setup.w }; if (mat.phase === 'shoot') { const z = matPose(i, Fig.P.guard); return [z[0], { dx: z[1], dy: 0, spin: 0, soft: 14 }]; } } return [Fig.P[win ? (sub ? 'choke' : 'pin') : sub ? 'choked' : 'gflat'], { dx: sub ? (win ? .17 : .22) : .19, dy: 0, spin: 0, flip: sub && !win, soft: 9 }]; }
  /* ease between positions on the mat; punches while standing stay sharp */
  function eased(i, dt) { const [p, e] = poseOf(i), c = cur[i], k = !c || still ? 1 : 1 - Math.exp(-dt * (e.soft || (c.soft > .02 ? 14 : 1000))), f = e.flip ? -1 : 1, n = c ? { p: Fig.mix(c.p, p, k), dx: c.dx + (e.dx - c.dx) * k, dy: e.soft ? c.dy + (e.dy - c.dy) * k : e.dy, f: c.f + (f - c.f) * k, soft: e.soft ? 1 : (c.soft || 0) * .9 } : { p, dx: e.dx, dy: e.dy, f, soft: 0 }; cur[i] = n; return [n.p, { ...e, dx: n.dx, dy: n.dy, f: n.f }]; }
  function frame(t) {
    if (dead) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const step = paused ? 0 : dt * Math.min(speed, 2.5); if (!paused) { clock += step; matStep(); opts.tick && opts.tick(dt * speed); }
    if (!canvas.isConnected) return api.stop();
    ctx.clearRect(0, 0, W, H); if (bg.complete && bg.width) { const k = Math.max(W / bg.width, H / bg.height) * 1.08; ctx.drawImage(bg, (W - bg.width * k) / 2 + Math.sin(clock * .3) * 8, (H - bg.height * k) / 2 - H * .06, bg.width * k, bg.height * k); }
    if (opts.lights && !still) lights();
    const y = H * .9, h = Math.min(H * .74, W * .52), cx = W / 2;
    let g = ctx.createRadialGradient(cx, H * .45, 10, cx, H * .5, W * .45); g.addColorStop(0, 'rgba(255,120,90,.30)'); g.addColorStop(1, 'rgba(120,0,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (place) ctx.drawImage(place, 0, 0, W, H);
    const sway = Math.sin(clock * .7) * h * .07 + push * Math.min(h * .75, W * .24), gap = h * (ending ? .34 : sport === 'wrestling' ? .28 : .30), hold = sc && sc.k === 'hold' && clock - sc.t > .55 && clock - sc.t < 2.2 || ending && ending.how === 'sub' && clock - ending.t < ending.hold || setup && setup.how === 'sub' && clock - setup.t > .9, order = sc && ['hold', 'near', 'leap'].includes(sc.k) ? (sc.k === 'hold' ? [sc.s, 1 - sc.s] : [1 - sc.s, sc.s]) : ending && ending.how !== 'ko' ? (hold ? [ending.w, 1 - ending.w] : [1 - ending.w, ending.w]) : setup ? (hold ? [setup.w, 1 - setup.w] : [1 - setup.w, setup.w]) : mat ? [1 - mat.top, mat.top] : act[0].q[0] && act[0].q[0].m !== 'hit' ? [1, 0] : [0, 1], both = [eased(0, step), eased(1, step)];
    const figure = (i, only) => { const [p, e] = both[i], d = i ? -1 : 1, K = looks[i], x = cx + sway - d * gap + d * e.dx * h; if (!only) { ctx.fillStyle = 'rgba(40,5,8,.38)'; ctx.beginPath(); ctx.ellipse(x, y + 3, h * (.24 + .16 * Math.max(0, (-.3 - p.hip[1]) / -.3 + 1)) * 1, h * .032, 0, 0, 7); ctx.fill(); } Fig.draw(ctx, p, { x, y, h, dir: d * (Math.abs(e.f) < .5 ? (e.f < 0 ? -.5 : .5) : e.f), dy: e.dy * h, spin: e.spin, col: Fig.skin[K.tone] || Fig.skin[i ? 'gold' : 'warm'], trunk: Fig.cloth[K.trunk] || Fig.cloth[i ? 'gold' : 'red'], gear: G, look: K, only }); }; order.forEach(i => figure(i)); if (hold) figure(order[0], 'arm');
    if (opts.lights && spark && clock > spark.t && clock < spark.t + .13) { const u = (clock - spark.t) / .13, x = cx + sway + (spark.side ? -1 : 1) * h * (spark.mat ? .3 : spark.big ? .1 : .2), sy = spark.mat ? y - h * .17 : spark.big ? y - h * .05 : y - h * (spark.low ? .52 : .82), q = h * (.06 + .12 * u) * (spark.big ? 1.8 : 1); ctx.save(); ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = Math.max(2, h * .012); ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; ctx.moveTo(x + Math.cos(a) * q * .45, sy + Math.sin(a) * q * .45); ctx.lineTo(x + Math.cos(a) * q, sy + Math.sin(a) * q); } ctx.stroke(); ctx.restore(); }
    if (!still && clock > flash && clock < flash + .18) { ctx.fillStyle = 'rgba(255,240,220,.18)'; ctx.fillRect(0, 0, W, H); }
    raf = requestAnimationFrame(frame);
  }
  /* arena lights: two slow spotlights and tiny camera flashes in the crowd. Small and brief on purpose, and off for people who ask for less motion. */
  function lights() {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { const x = W * (.5 + s * .3), a = s * -.25 + Math.sin(clock * .55 + s) * .3, L = H * 1.15, w = .1, g = ctx.createLinearGradient(x, 0, x + Math.sin(a) * L, L); g.addColorStop(0, 'rgba(255,236,214,.26)'); g.addColorStop(1, 'rgba(255,236,214,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 4, -2); ctx.lineTo(x + 4, -2); ctx.lineTo(x + Math.sin(a + w) * L, L); ctx.lineTo(x + Math.sin(a - w) * L, L); ctx.fill(); }
    hype = Math.max(0, hype - .012); if (!paused && Math.random() < .035 + hype * .2) cams.push({ x: Math.random() * W, y: H * (.05 + Math.random() * .42), t: clock, r: H * (.018 + Math.random() * .03) });
    for (let i = cams.length; i--;) { const c = cams[i], u = (clock - c.t) / .14; if (u >= 1) { cams.splice(i, 1); continue; } const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 2); g.addColorStop(0, `rgba(255,255,255,${1 - u})`); g.addColorStop(.3, `rgba(230,240,255,${.5 * (1 - u)})`); g.addColorStop(1, 'rgba(200,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - c.r * 2, c.y - c.r * 2, c.r * 4, c.r * 4); }
    ctx.restore();
  }
  const api = { hype: n => hype = Math.max(hype, n), strike, end: (w, down, how) => { const lying = setup || mat && mat.phase !== 'up'; ending = { w, down, t: clock, how: how === 'sub' || how === 'pin' ? how : lying && down && mat.top === w ? 'mat' : 'ko', hold: how === 'pin' ? 1.7 : 2 }; if (still) ending.t -= 5; mat = setup = sc = null; pend.length = 0; act.forEach(a => a.q = []); },
    takedown, stand, go: () => { live = true; plan = clock + (sport === 'mma' ? 1 : 1.8) + Math.random() * 1.4; }, moment, follow, rest: () => { live = false; pend.length = 0; if (sc) sc = null; stand(); }, ready: (w, how) => { if (!setup && !ending && !still) { act.forEach(a => a.q = []); sc = null; pend.length = 0; const down = onMat() && mat.top === w; setup = { w, how, t: clock - (down ? .8 : 0) }; mat = down ? mat : null; opts.land && opts.land('', 'fall', w, down ? 0 : .6); } },
    resume: () => { ending = null; mat = setup = null; act.forEach(a => a.q = []); }, speed: s => speed = s, pause: p => paused = p, isPaused: () => paused, stop: () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); } };
  raf = requestAnimationFrame(frame); return api;
}
