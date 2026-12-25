/* The place each sport is fought in, drawn once and reused: an eight-sided cage, square rings, and a round bare-knuckle ring.
   Our own drawings with no league logos or names on them. */
const Venue = (() => {
  const lerp = (a, b, t) => a + (b - a) * t;
  function floor(c, W, H, pts, lit, dark) { const g = c.createLinearGradient(0, H * .74, 0, H); g.addColorStop(0, lit); g.addColorStop(1, dark); c.fillStyle = g; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * W, y * H)); c.closePath(); c.fill(); }
  const oval = (c, W, H, rx, ry, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(W / 2, H * .9, W * rx, H * ry, 0, 0, 7); c.stroke(); };
  const bar = (c, W, H, a, b, w1, w2, col, hi) => { const x1 = a[0] * W, y1 = a[1] * H, x2 = b[0] * W, y2 = b[1] * H, n = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / n, ny = (x2 - x1) / n; const g = c.createLinearGradient(x1 - nx * w1, y1 - ny * w1, x1 + nx * w1, y1 + ny * w1); g.addColorStop(0, col); g.addColorStop(.4, hi); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.moveTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x2 + nx * w2, y2 + ny * w2); c.lineTo(x2 - nx * w2, y2 - ny * w2); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.fill(); };

  /* eight-sided cage seen from inside: each post is [x, floor, size]; nearer posts are bigger */
  function cage(c, W, H) {
    const P = [[-.16, 1.06, 1.12], [.045, .865, .74], [.265, .765, .53], [.735, .765, .53], [.955, .865, .74], [1.16, 1.06, 1.12]], top = p => [p[0], p[1] - p[2]], bot = p => [p[0], p[1]];
    floor(c, W, H, [...P.map(bot), [1.2, 1.1], [-.2, 1.1]], '#cbbab0', '#8c736b'); oval(c, W, H, .30, .105, 'rgba(150,12,24,.55)', Math.max(3, H * .012)); oval(c, W, H, .265, .092, 'rgba(150,12,24,.3)', 2);
    P.slice(0, -1).forEach((a, k) => {
      const b = P[k + 1], q = (u, v) => [lerp(a[0], b[0], u) * W, lerp(lerp(a[1], b[1], u), lerp(a[1] - a[2], b[1] - b[2], u), v) * H], n = k === 2 ? 30 : 18, m = 20;
      c.fillStyle = `rgba(10,2,4,${k === 2 ? .3 : .42})`; c.beginPath(); [q(0, 0), q(1, 0), q(1, 1), q(0, 1)].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.fill(); c.save(); c.clip();
      c.strokeStyle = k === 2 ? 'rgba(255,232,222,.24)' : 'rgba(255,232,222,.17)'; c.lineWidth = Math.max(1, H * .0022); c.beginPath(); for (let i = -m; i < n + m; i++) for (const s of [1, -1]) { const u0 = i / n, u1 = (i + s * m) / n; c.moveTo(...q(u0, 0)); c.lineTo(...q(u1, 1)); } c.stroke(); c.restore();
    });
    for (let i = 0; i < 5; i++) { const a = P[i], b = P[i + 1], w = p => H * .026 * p[2] / .53; bar(c, W, H, [a[0], a[1] - .008], [b[0], b[1] - .008], w(a) * .8, w(b) * .8, '#1a0508', '#5d1019'); bar(c, W, H, top(a), top(b), w(a), w(b), '#140406', '#a3121f'); }
    P.forEach(p => { const w = W * .013 * p[2] / .53; bar(c, W, H, bot(p), top(p), w, w, '#120305', '#3a2226'); bar(c, W, H, [p[0], p[1] - p[2] * .62], [p[0], p[1] - p[2] * .9], w * 1.02, w * 1.02, '#7c0a14', '#e02534'); });
  }

  /* square ring: corner posts, ropes, and pads that differ by sport */
  function square(c, W, H, sport) {
    const wr = sport === 'wrestling', kb = sport === 'kickboxing', BL = [.15, .775, .44], BR = [.85, .775, .44], FL = [-.22, 1.03, .78], FR = [1.22, 1.03, .78], lv = wr ? [.36, .65, .94] : [.26, .48, .70, .92];
    floor(c, W, H, [BL, BR, FR, [1.25, 1.1], [-.25, 1.1], FL].map(p => [p[0], p[1]]), ...(kb ? ['#8d8482', '#3f3636'] : wr ? ['#e4dcd6', '#a69892'] : ['#cfc0b6', '#8a746b'])); if (kb) { oval(c, W, H, .3, .1, 'rgba(211,16,31,.8)', Math.max(4, H * .02)); } else if (!wr) { oval(c, W, H, .2, .07, 'rgba(120,20,30,.28)', Math.max(3, H * .012)); }
    c.strokeStyle = 'rgba(60,20,24,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(BL[0] * W, BL[1] * H + 3); c.lineTo(BR[0] * W, BR[1] * H + 3); c.stroke();
    const cols = wr ? ['#fff', '#e01b2a', '#fff'] : kb ? ['#e01b2a', '#f4f0ee', '#e01b2a', '#f4f0ee'] : ['#f4f0ee', '#e01b2a', '#f0b732', '#e01b2a'], at = (p, f) => [p[0] * W, (p[1] - p[2] * f) * H];
    lv.forEach((f, i) => { for (const [a, b, s] of [[BL, FL, 0], [BR, FR, 0], [BL, BR, .012]]) { const [x1, y1] = at(a, f), [x2, y2] = at(b, f), w = Math.max(2.5, H * (wr ? .013 : .0105)); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = w * 1.5; const go = () => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + H * s, x2, y2); c.stroke(); }; go(); c.strokeStyle = cols[i]; c.lineWidth = w; go(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = w * .3; go(); } });
    if (!wr) for (const u of [.3, .7]) { const x = lerp(BL[0], BR[0], u) * W; c.strokeStyle = 'rgba(244,240,238,.7)'; c.lineWidth = Math.max(2, W * .003); c.beginPath(); c.moveTo(x, (BL[1] - BL[2] * lv[0]) * H + H * .01); c.lineTo(x, (BL[1] - BL[2] * lv.at(-1)) * H + H * .01); c.stroke(); }
    [[BL, '#6e0710', '#e02534'], [BR, '#7a5508', '#f0b732']].forEach(([p, d, l]) => { const w = W * .011; bar(c, W, H, [p[0], p[1] + .01], [p[0], p[1] - p[2] * 1.06], w * .7, w * .7, '#1c1415', '#7d7274'); if (wr) lv.forEach(f => { c.fillStyle = d; c.fillRect(p[0] * W - w * 1.7, (p[1] - p[2] * f) * H - H * .032, w * 3.4, H * .064); c.fillStyle = l; c.fillRect(p[0] * W - w * 1.35, (p[1] - p[2] * f) * H - H * .025, w * 2.7, H * .05); }); else bar(c, W, H, [p[0], p[1] - p[2] * .2], [p[0], p[1] - p[2] * .99], w * 1.35, w * 1.35, d, l); });
  }

  /* round ring with ropes, and the two lines fighters toe at the start of a bare-knuckle round */
  function round(c, W, H) {
    const at = (th, f) => { const s = Math.sin(th), size = .43 + .30 * (1 + s); return [(.5 + .60 * Math.cos(th)) * W, (.93 + .165 * s - size * f) * H, size]; }, A = -Math.PI, N = 48, arc = f => { c.beginPath(); for (let i = 0; i <= N; i++) { const p = at(A + (i / N) * Math.PI, f); c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } };
    c.save(); arc(0); c.lineTo(W * 1.2, H * 1.1); c.lineTo(-W * .2, H * 1.1); c.closePath(); const g = c.createLinearGradient(0, H * .75, 0, H); g.addColorStop(0, '#cdbdb2'); g.addColorStop(1, '#856c64'); c.fillStyle = g; c.fill(); c.restore();
    oval(c, W, H, .33, .10, 'rgba(120,16,26,.4)', Math.max(3, H * .012)); c.strokeStyle = '#a50b18'; c.lineWidth = Math.max(4, W * .007); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(W * (.5 + s * .045), H * .875); c.lineTo(W * (.5 + s * .052), H * .935); c.stroke(); }
    c.lineJoin = 'round'; [[.26, '#f4f0ee'], [.48, '#e01b2a'], [.70, '#f4f0ee'], [.92, '#e01b2a']].forEach(([f, col]) => { const w = Math.max(2.5, H * .0115); arc(f); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = w * 1.5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = w * .3; c.stroke(); });
    for (const d of [-168, -140, -112, -68, -40, -12]) { const th = d * Math.PI / 180, a = at(th, -.02), b = at(th, 1.02), w = W * .009 * a[2] / .43; bar(c, W, H, [a[0] / W, a[1] / H], [b[0] / W, b[1] / H], w, w, '#170d0e', '#7b6d6e'); const p = at(th, .2), q = at(th, .98); bar(c, W, H, [p[0] / W, p[1] / H], [q[0] / W, q[1] / H], w * 1.25, w * 1.25, d < -90 ? '#6e0710' : '#7a5508', d < -90 ? '#d3202f' : '#e6ac2b'); }
  }
  return { draw: (c, W, H, sport) => { c.save(); sport === 'mma' ? cage(c, W, H) : sport === 'bareknuckle' ? round(c, W, H) : square(c, W, H, sport); c.restore(); } };
})();
