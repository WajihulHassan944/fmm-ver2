/* Jointed fighter figures: drawn in code. The looks are generic choices and are not portraits of real people. Used on posters and in the fight simulation. */
const Fig = (() => {
  const L = { th: .25, sh: .25, ua: .168, fa: .16 };
  const base = { hip: [0, -.455], lean: .12, lh: [.27, -.80], rh: [.15, -.775], lf: [.18, 0], rf: [-.18, 0], hd: [0, 0], rot: 0, up: 0 };
  const P = {
    guard: {}, low: { hip: [0, -.41], lean: .24, lh: [.27, -.70], rh: [.17, -.67] },
    jab: { hip: [.05, -.445], lean: .2, lh: [.45, -.80], rh: [.17, -.80] },
    cross: { hip: [.09, -.44], lean: .34, rh: [.50, -.79], lh: [.24, -.75], rf: [-.17, 0] },
    hook: { hip: [.06, -.44], lean: .22, lh: [.36, -.86], rh: [.16, -.8] },
    upper: { hip: [.09, -.42], lean: .22, rh: [.36, -.88], lh: [.25, -.74] },
    body: { hip: [.08, -.385], lean: .46, rh: [.47, -.53], lh: [.30, -.68], lf: [.24, 0] },
    head: { hip: [-.03, -.50], lean: -.5, rf: [.43, -.80], lh: [.10, -.70], rh: [-.26, -.62], lf: [.04, 0] },
    kick: { hip: [-.02, -.485], lean: -.3, rf: [.47, -.52], lh: [.16, -.79], rh: [-.16, -.58], lf: [.05, 0] },
    knee: { hip: [.10, -.50], lean: -.08, rf: [.17, -.33], lh: [.33, -.80], rh: [.30, -.72], lf: [.05, 0] },
    elbow: { hip: [.10, -.455], lean: .28, rh: [.22, -.90], lh: [.28, -.72] },
    hit: { hip: [-.06, -.43], lean: -.30, lh: [.12, -.66], rh: [.02, -.62], hd: [-.035, .01], lf: [.13, 0], rf: [-.22, 0] },
    grab: { hip: [.02, -.39], lean: .62, lh: [.47, -.62], rh: [.42, -.52], lf: [.2, 0], rf: [-.24, 0] },
    lift: { hip: [0, -.45], lean: -.04, lh: [.15, -1.03], rh: [-.10, -1.03] },
    win: { hip: [0, -.475], lean: -.03, lh: [.20, -1.02], rh: [-.19, -1.02], lf: [.12, 0], rf: [-.12, 0], hd: [0, -.01] },
    down: { hip: [0, -.44], lean: -.05, lh: [.20, -.80], rh: [-.20, -.82], lf: [.11, 0], rf: [-.05, 0], rot: -1.5, up: .06 },
    perch: { hip: [0, -.37], lean: .34, lh: [.30, -.72], rh: [-.16, -.66], lf: [.10, 0], rf: [-.08, 0] },
    clinch: { hip: [.03, -.44], lean: .30, lh: [.36, -.84], rh: [.32, -.72], lf: [.16, 0], rf: [-.2, 0] },
    run: { hip: [.03, -.46], lean: .26, lh: [.24, -.66], rh: [-.12, -.62], lf: [.26, -.06], rf: [-.26, -.10] },
    run2: { hip: [.03, -.47], lean: .26, lh: [-.02, -.60], rh: [.22, -.68], lf: [-.24, -.12], rf: [.24, -.04] },
    line: { hip: [.06, -.45], lean: .16, lh: [.42, -.76], rh: [.46, -.74], lf: [.2, 0], rf: [-.2, 0] },
    splash: { hip: [0, -.30], lean: 1.35, lh: [.42, -.42], rh: [.36, -.12], lf: [-.44, -.42], rf: [-.46, -.30] },
    /* on the mat: x is always toward the other fighter */
    shoot: { hip: [.02, -.31], lean: 1.02, lh: [.40, -.40], rh: [.36, -.30], lf: [.2, 0], rf: [-.32, 0] },
    gback: { hip: [0, -.09], lean: -1.42, lh: [.05, -.36], rh: [-.03, -.34], lf: [.30, -.30], rf: [.30, -.02] },
    gflat: { hip: [0, -.085], lean: -1.54, lh: [-.02, -.05], rh: [.0, -.06], lf: [.47, -.03], rf: [.45, -.02] },
    ghit: { hip: [0, -.085], lean: -1.52, lh: [-.08, -.30], rh: [-.13, -.28], lf: [.32, -.22], rf: [.32, -.02], hd: [-.02, .01] },
    gup: { hip: [.02, -.09], lean: -1.2, lh: [.22, -.44], rh: [-.02, -.36], lf: [.30, -.26], rf: [.30, -.02] },
    upk: { hip: [0, -.13], lean: -1.3, lh: [-.02, -.36], rh: [-.08, -.34], lf: [.28, -.44], rf: [.28, -.02] },
    gtop: { hip: [-.06, -.235], lean: .5, lh: [.27, -.22], rh: [.10, -.56], lf: [-.33, -.03], rf: [-.38, -.02] },
    gp: { hip: [-.02, -.235], lean: .92, lh: [.24, -.24], rh: [.44, -.17], lf: [-.33, -.03], rf: [-.38, -.02] },
    gel: { hip: [0, -.235], lean: 1.0, lh: [.26, -.20], rh: [.20, -.30], lf: [-.33, -.03], rf: [-.38, -.02] },
    gkn: { hip: [-.02, -.29], lean: .8, lh: [.30, -.24], rh: [.24, -.26], lf: [-.30, -.03], rf: [.06, -.12] },
    pin: { hip: [-.12, -.17], lean: 1.28, lh: [.36, -.05], rh: [.26, -.16], lf: [-.52, -.02], rf: [-.46, -.02] },
    choke: { hip: [0, -.10], lean: .02, lh: [.15, -.375], rh: [.10, -.40], lf: [.42, -.12], rf: [.40, -.03] },
    choked: { hip: [0, -.09], lean: -.34, lh: [.02, -.33], rh: [.05, -.31], lf: [.44, -.02], rf: [.36, -.02] },
    tap1: { hip: [0, -.09], lean: -.34, lh: [.02, -.33], rh: [.12, -.22], lf: [.44, -.02], rf: [.36, -.02] },
    tap2: { hip: [0, -.09], lean: -.34, lh: [.02, -.33], rh: [.13, -.03], lf: [.44, -.02], rf: [.36, -.02] },
    sit: { hip: [-.04, -.10], lean: .38, lh: [.20, -.24], rh: [.16, -.22], lf: [.30, 0], rf: [.24, 0] },
    stand: { hip: [0, -.475], lean: .02, lh: [.12, -.42], rh: [-.10, -.42], lf: [.1, 0], rf: [-.1, 0] },
  };
  for (const k in P) P[k] = { ...base, ...P[k] };
  const mix = (a, b, t) => { const o = {}; for (const k in base) o[k] = Array.isArray(base[k]) ? [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t] : a[k] + (b[k] - a[k]) * t; return o; };
  const ik = (p, q, a, b, s) => { let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1e-4; const m = (a + b) * .998; if (d > m) { q = [p[0] + dx * m / d, p[1] + dy * m / d]; d = m; dx = q[0] - p[0]; dy = q[1] - p[1]; } const c = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - c * c)) * s; return [[p[0] + dx * c / d - dy * h / d, p[1] + dy * c / d + dx * h / d], q]; };
  function segR(c, p, q, r1, r2, col, bulge = 1.14) {
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]), nx = -Math.sin(a), ny = Math.cos(a), mx = p[0] + (q[0] - p[0]) * .38, my = p[1] + (q[1] - p[1]) * .38, rm = Math.max(r1, r2) * bulge;
    c.beginPath(); c.moveTo(p[0] + nx * r1, p[1] + ny * r1); c.quadraticCurveTo(mx + nx * rm * 1.1, my + ny * rm * 1.1, q[0] + nx * r2, q[1] + ny * r2);
    c.arc(q[0], q[1], r2, a + Math.PI / 2, a - Math.PI / 2, true); c.quadraticCurveTo(mx - nx * rm * 1.1, my - ny * rm * 1.1, p[0] - nx * r1, p[1] - ny * r1); c.arc(p[0], p[1], r1, a - Math.PI / 2, a + Math.PI / 2, true); c.closePath();
    const g = c.createLinearGradient(mx - nx * rm, my - ny * rm, mx + nx * rm, my + ny * rm), f = ny < 0 || (ny === 0 && nx < 0); /* light from above and in front */
    g.addColorStop(f ? 1 : 0, col.lit); g.addColorStop(.34 + (f ? .32 : 0), col.mid); g.addColorStop(f ? 0 : 1, col.dark); c.fillStyle = g; c.fill();
  }
  function draw(c, pose, o) {
    const look = o.look || {}, B = look.build || 1, wo = !!look.w, seg = (c, p, q, r1, r2, col, bu) => segR(c, p, q, r1 * B * (wo ? .86 : 1), r2 * B * (wo ? .9 : 1), col, bu);
    const { x, y, h, dir = 1, col, gear = {} } = o, far = { lit: col.mid, mid: col.dark, dark: col.deep }, tr = o.trunk || col, fa = { ...tr, lit: tr.mid, mid: tr.dark };
    c.save(); c.translate(x, y - pose.up * h - (o.dy || 0)); c.scale(h * dir, h); c.rotate(pose.rot + (o.spin || 0));
    const H = pose.hip, s = Math.sin(pose.lean), k = Math.cos(pose.lean), at = (u0, v) => { const u = u0 * B * (wo ? v < -.17 ? .84 : v < -.03 ? .8 : 1.04 : 1); return [H[0] + u * k - v * s, H[1] + u * s + v * k]; }, C = at(0, -.27);
    const lh = at(.022, 0), rh = at(-.03, 0), ls = at(.062, -.262), rs = at(-.072, -.252);
    const [lk, lf] = ik(lh, pose.lf, L.th, L.sh, -1), [rk, rf] = ik(rh, pose.rf, L.th, L.sh, -1), [le, lw] = ik(ls, pose.lh, L.ua, L.fa, 1), [re, rw] = ik(rs, pose.rh, L.ua, L.fa, 1);
    const foot = (p, a, m) => { const d = Math.atan2(p[1] - a[1], p[0] - a[0]) - Math.PI / 2; c.save(); c.translate(p[0], p[1]); c.rotate(d); c.fillStyle = m; c.beginPath(); c.moveTo(-.032, -.055); c.lineTo(.03, -.055); c.quadraticCurveTo(.045, -.03, .092, -.018); c.quadraticCurveTo(.106, .004, .09, .008); c.lineTo(-.036, .008); c.quadraticCurveTo(-.05, -.02, -.032, -.055); c.fill(); c.restore(); };
    const leg = (hp, kn, ft, m, t, boot) => { seg(c, kn, ft, .044, .026, m, 1.18); if (gear.boot) seg(c, [kn[0] + (ft[0] - kn[0]) * (gear.boot === 'tall' ? .12 : .55), kn[1] + (ft[1] - kn[1]) * (gear.boot === 'tall' ? .12 : .55)], ft, gear.boot === 'tall' ? .048 : .036, .032, boot, 1.02); foot(ft, kn, gear.boot ? boot.mid : m.mid); seg(c, hp, kn, .074, .045, m, 1.08); if (gear.trunk !== 'brief') seg(c, hp, [hp[0] + (kn[0] - hp[0]) * (gear.trunk === 'long' ? .86 : .62), hp[1] + (kn[1] - hp[1]) * (gear.trunk === 'long' ? .86 : .62)], .083, gear.trunk === 'long' ? .066 : .078, t, 1.03); };
    const arm = (sh, el, wr, m, gl) => { seg(c, el, wr, .036, .024, m, 1.2); seg(c, sh, el, .05, .033, m, 1.16); const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]); c.save(); c.translate(wr[0], wr[1]); c.rotate(a);
      if (gear.hand === 'glove') { c.fillStyle = gl.dark; c.fillRect(-.03, -.03, .034, .06); const g = c.createLinearGradient(0, -.05, 0, .05); g.addColorStop(0, gl.lit); g.addColorStop(.5, gl.mid); g.addColorStop(1, gl.dark); c.fillStyle = g; c.beginPath(); c.ellipse(.036, 0, .053, .046, 0, 0, 7); c.fill(); c.fillStyle = gl.dark; c.beginPath(); c.ellipse(.022, .03, .028, .017, .3, 0, 7); c.fill(); }
      else { c.fillStyle = m.mid; c.beginPath(); c.roundRect(-.006, -.027, .056, .054, .02); c.fill(); if (gear.hand === 'bare') { c.strokeStyle = m.deep; c.lineWidth = .005; c.globalAlpha = .7; for (const q of [-.012, .001, .014]) { c.beginPath(); c.moveTo(.026, q); c.lineTo(.049, q); c.stroke(); } c.globalAlpha = 1; } if (gear.hand === 'mma') { c.fillStyle = gl.mid; c.beginPath(); c.roundRect(-.034, -.03, .064, .06, .014); c.fill(); } if (gear.hand === 'wrap') { c.fillStyle = gl.lit; c.fillRect(-.05, -.026, .036, .052); } if (gear.hand === 'tape') { c.fillStyle = gl.lit; c.fillRect(-.062, -.028, .05, .056); } }
      c.restore(); };
    if (o.only === 'arm') { arm(rs, re, rw, col, tr); c.restore(); return; }
    arm(ls, le, lw, far, { ...tr, lit: tr.mid, mid: tr.dark, dark: tr.deep || tr.dark }); leg(lh, lk, lf, far, fa, fa);
    leg(rh, rk, rf, col, tr, tr);
    /* neck, torso */
    const lay = Math.min(1, Math.max(0, (Math.abs(pose.lean) - .6) / .5)), hx = .045 + s * .05, hv = -.118, tx = .03 * k + .118 * s, ty = .03 * s - .118 * k, hc = [C[0] + hx + (tx - hx) * lay + pose.hd[0], C[1] + hv + (ty - hv) * lay + pose.hd[1]]; seg(c, at(-.004, -.255), [hc[0] - .012, hc[1] + .035], .046, .036, col, 1);
    const g = c.createLinearGradient(...at(.11, -.2), ...at(-.12, -.1)); g.addColorStop(0, col.lit); g.addColorStop(.32, col.mid); g.addColorStop(1, col.dark);
    c.fillStyle = g; c.beginPath(); c.moveTo(...at(.02, -.305)); c.bezierCurveTo(...at(.085, -.30), ...at(.122, -.26), ...at(.112, -.195)); c.bezierCurveTo(...at(.105, -.14), ...at(.078, -.08), ...at(.082, .02)); c.lineTo(...at(-.082, .02)); c.bezierCurveTo(...at(-.078, -.08), ...at(-.135, -.15), ...at(-.122, -.23)); c.bezierCurveTo(...at(-.112, -.292), ...at(-.06, -.31), ...at(.02, -.305)); c.fill();
    c.strokeStyle = col.deep; c.globalAlpha = .55; c.lineWidth = .007; c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(.104, -.19)); c.quadraticCurveTo(...at(.06, -.158), ...at(.012, -.178)); c.moveTo(...at(.046, -.15)); c.quadraticCurveTo(...at(.036, -.08), ...at(.04, -.02)); c.moveTo(...at(.078, -.118)); c.lineTo(...at(.044, -.112)); c.moveTo(...at(.074, -.078)); c.lineTo(...at(.042, -.074)); c.stroke(); c.globalAlpha = 1;
    if (wo) { const g2 = c.createLinearGradient(...at(.12, -.2), ...at(-.12, -.15)); g2.addColorStop(0, tr.lit); g2.addColorStop(.4, tr.mid); g2.addColorStop(1, tr.dark); c.fillStyle = g2; c.beginPath(); c.moveTo(...at(.055, -.292)); c.bezierCurveTo(...at(.12, -.27), ...at(.155, -.215), ...at(.125, -.165)); c.lineTo(...at(.105, -.135)); c.lineTo(...at(-.122, -.135)); c.quadraticCurveTo(...at(-.14, -.2), ...at(-.075, -.292)); c.quadraticCurveTo(...at(-.01, -.235), ...at(.055, -.292)); c.fill(); c.fillStyle = tr.belt || tr.lit; c.beginPath(); c.moveTo(...at(.108, -.148)); c.lineTo(...at(-.128, -.148)); c.lineTo(...at(-.124, -.130)); c.lineTo(...at(.102, -.130)); c.fill(); }
    /* trunks */
    c.fillStyle = tr.mid; c.beginPath(); c.moveTo(...at(.088, -.035)); c.lineTo(...at(-.088, -.035)); c.quadraticCurveTo(...at(-.10, .05), ...at(-.05, .085)); c.lineTo(...at(.05, .085)); c.quadraticCurveTo(...at(.105, .04), ...at(.088, -.035)); c.fill(); c.fillStyle = tr.belt || tr.lit; c.beginPath(); c.moveTo(...at(.09, -.052)); c.lineTo(...at(-.09, -.052)); c.lineTo(...at(-.09, -.022)); c.lineTo(...at(.09, -.022)); c.fill();
    /* head in profile */
    c.save(); c.translate(...hc); c.rotate(pose.lean * (.35 + .55 * lay) + pose.hd[0] * 5); const hg = c.createLinearGradient(.06, -.04, -.06, .03); hg.addColorStop(0, col.lit); hg.addColorStop(.4, col.mid); hg.addColorStop(1, col.dark); c.fillStyle = hg;
    c.beginPath(); c.moveTo(-.05, -.02); c.bezierCurveTo(-.056, -.085, .05, -.092, .052, -.03); c.lineTo(.053, -.014); c.lineTo(.066, .009); c.lineTo(.054, .015); c.quadraticCurveTo(.058, .028, .052, .034); c.quadraticCurveTo(.05, .062, .024, .058); c.quadraticCurveTo(-.02, .05, -.03, .03); c.quadraticCurveTo(-.048, .02, -.05, -.02); c.fill();
    hair(c, look.hair || 'short', look.tint || col.hair, col); c.fillStyle = col.deep; c.fillRect(.03, -.017, .02, .006); c.restore();
    arm(rs, re, rw, col, tr); c.restore();
  }
  /* head shape: x is the face side, y up is negative */
  const capOf = (c, low = 0) => { c.beginPath(); c.moveTo(-.052, .0 - low); c.bezierCurveTo(-.066, -.10, .052, -.106, .054, -.044); c.quadraticCurveTo(.03, -.062, .004, -.05); c.quadraticCurveTo(-.012, -.03, -.018, -.008 - low); c.quadraticCurveTo(-.04, .02 - low * 1.4, -.052, 0 - low); c.fill(); };
  const HAIR = {
    short: c => capOf(c), fade: c => { c.globalAlpha = .55; capOf(c); c.globalAlpha = 1; c.beginPath(); c.moveTo(-.045, -.045); c.bezierCurveTo(-.045, -.108, .05, -.108, .054, -.046); c.quadraticCurveTo(.0, -.066, -.045, -.045); c.fill(); },
    shaved: c => { c.globalAlpha = .28; capOf(c); c.globalAlpha = 1; },
    curly: c => { capOf(c); for (const [x, y, r] of [[-.05, -.03, .02], [-.046, -.058, .022], [-.026, -.08, .023], [0, -.088, .023], [.026, -.082, .022], [.045, -.064, .018], [-.045, -.006, .016]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
    long: c => { c.beginPath(); c.moveTo(-.03, -.07); c.bezierCurveTo(-.09, -.06, -.082, .03, -.092, .085); c.quadraticCurveTo(-.05, .1, -.02, .066); c.quadraticCurveTo(-.03, .02, -.012, -.02); c.fill(); capOf(c); },
    ponytail: c => { capOf(c); c.beginPath(); c.moveTo(-.044, -.062); c.bezierCurveTo(-.10, -.085, -.112, -.02, -.098, .06); c.quadraticCurveTo(-.088, .03, -.074, -.004); c.quadraticCurveTo(-.066, -.03, -.044, -.036); c.fill(); },
    braids: (c, col) => { capOf(c); c.strokeStyle = col.mid; c.lineWidth = .0045; for (const q of [-.03, -.008, .016]) { c.beginPath(); c.moveTo(q + .022, -.072); c.quadraticCurveTo(q - .01, -.066, q - .02, -.03); c.stroke(); } for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-.056 - i * .008, .0 + i * .021, .013 - i * .0012, .014, .3, 0, 7); c.fill(); } },
    bun: c => { capOf(c); c.beginPath(); c.arc(-.05, -.078, .027, 0, 7); c.fill(); },
    beard: c => { capOf(c); c.beginPath(); c.moveTo(-.024, .008); c.quadraticCurveTo(.012, .03, .05, .026); c.quadraticCurveTo(.056, .056, .036, .072); c.quadraticCurveTo(-.01, .07, -.026, .034); c.fill(); },
  };
  const hair = (c, kind, tint, col) => { c.fillStyle = tint; (HAIR[kind] || HAIR.short)(c, col); };
  const skin = { warm: { lit: '#ffb08f', mid: '#8d3a2b', dark: '#3b1110', deep: '#1a0506', hair: '#0c0304' }, gold: { lit: '#ffe3a0', mid: '#93662a', dark: '#3c2510', deep: '#190e05', hair: '#0d0703' }, t1: { lit: '#ffe6d6', mid: '#d6a088', dark: '#7c4a3c', deep: '#331713', hair: '#0c0304' }, t2: { lit: '#ffd7b4', mid: '#bd8260', dark: '#643826', deep: '#2a120c', hair: '#0c0304' }, t3: { lit: '#f2bb86', mid: '#9d613c', dark: '#4b2917', deep: '#1f0e07', hair: '#0c0304' }, t4: { lit: '#d99a69', mid: '#754428', dark: '#36190f', deep: '#170905', hair: '#090203' }, t5: { lit: '#b57a55', mid: '#532c1d', dark: '#26110b', deep: '#0f0503', hair: '#050102' }, stone: { lit: '#fffaf5', mid: '#a3968f', dark: '#4d413e', deep: '#241b1a', hair: '#1b1213' } };
  const cloth = { red: { lit: '#ff5a5f', mid: '#d3101f', dark: '#74060f', deep: '#3d0207', belt: '#fff' }, gold: { lit: '#ffeaa8', mid: '#e0a526', dark: '#855a0c', deep: '#4a3006', belt: '#fff' }, redblack: { lit: '#ff5a5f', mid: '#c50e1c', dark: '#65050d', deep: '#3d0207', belt: '#0d0506' }, redgold: { lit: '#ff5a5f', mid: '#d3101f', dark: '#74060f', deep: '#3d0207', belt: '#f0b732' }, goldblack: { lit: '#ffeaa8', mid: '#e0a526', dark: '#855a0c', deep: '#4a3006', belt: '#120808' }, goldred: { lit: '#fff0bd', mid: '#ecb53a', dark: '#93650f', deep: '#4a3006', belt: '#c50e1c' }, white: { lit: '#fff', mid: '#e8e1da', dark: '#9c918a', deep: '#5c534e', belt: '#d3101f' }, black: { lit: '#4a3a3c', mid: '#1a1011', dark: '#0a0506', deep: '#000', belt: '#d3101f' } };
  const GEAR = { boxing: { hand: 'glove', trunk: 'long', boot: 'short' }, mma: { hand: 'mma', trunk: 'short' }, kickboxing: { hand: 'glove', trunk: 'short' }, bareknuckle: { hand: 'bare', trunk: 'long' }, wrestling: { hand: 'tape', trunk: 'brief', boot: 'tall' } };
  return { P, mix, draw, skin, cloth, GEAR, HAIR };
})();
