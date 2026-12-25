/* The fight poster spin. It plays after a card is locked and only reveals a fight that was already chosen:
   the fight is dealt and sealed before the customer sees the card, and nothing here can change it. */
const SPIN = { key: 'fmip-spun', snd: 'fmip-spin-sound', ms: 5200, hold: 1900, raf: 0, timer: 0, ac: null };
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
/* Every other poster from the same sport, shuffled, with this customer's fight in its place. Neighbors are random, so nothing is staged as a near miss. */
function spinReel(e, rnd = Math.random) {
  const f = fightOf(S, e.fightId), others = pool(S, e.sport).filter(x => x.id !== f.id && x.id !== e.posterId), out = [];
  if (!others.length) return { list: [f], at: 0 };
  const deck = [f, ...others]; let bag = [];
  const draw = ban => { if (!bag.some(x => !ban.includes(x.id))) bag = [...deck]; const L = bag.filter(x => !ban.includes(x.id)), x = L[Math.floor(rnd() * L.length)] || deck[0]; bag.splice(bag.indexOf(x), 1); return x; };
  const at = 30; for (let i = 0; i < at; i++) { const last = out.at(-1)?.id; out.push(draw(i === at - 1 || deck.length > 2 ? [last, i === at - 1 ? f.id : ''] : [last])); }
  out.push(f); for (let i = 0; i < 4; i++) out.push(draw([out.at(-1).id])); return { list: out, at };
}
function tone(freq, len, vol, type = 'triangle') { if (keep(SPIN.snd) !== '1') return; try { const a = SPIN.ac ||= new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len); } catch (e) { /* no sound on this device */ } }
const bell = () => [[620, 1.6, .22], [1240, 1.1, .1], [1705, .7, .06]].forEach(x => tone(...x, 'sine'));
const sndText = () => keep(SPIN.snd) === '1' ? 'Sound is on' : 'Sound is off';
const revealShow = viewReveal;
function spinStop() { cancelAnimationFrame(SPIN.raf); clearTimeout(SPIN.timer); }
function spinDone(e) { spinStop(); keep(SPIN.key, e.id); if (S.active?.id !== e.id) return; revealShow(e); const h = $('.rev h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); }
viewReveal = function (e) {
  spinStop(); if (keep(SPIN.key) === e.id) return revealShow(e);
  fightOf(S, e.fightId); const { list, at } = SPIN.reel = spinReel(e), name = SPORTS[e.sport].name;
  app.innerHTML = `<section class="spin" id="spin"><div class="in"><p class="note">Your ${name} card is locked</p><h2 id="spt">Which fight did you get?</h2></div>
  <div class="reel" id="reel" aria-hidden="true"><div class="spstrip" id="spstrip">${list.map(f => poster(f, 'div')).join('')}</div><i class="frame"></i></div>
  <div class="in sub" id="spsub"><button class="btn big" data-do="spingo">Reveal my fight</button><div class="row"><button class="btn sm line" data-do="spinskip">Skip the spin</button><button class="btn sm line" data-do="spinsnd" aria-pressed="${keep(SPIN.snd) === '1'}">${sndText()}</button></div></div>
  <p class="note fair">Your fight was locked in before you made your picks. The spin only reveals it.</p><p class="vh" role="status" id="spsay"></p></section>`;
  $$('#spstrip img').forEach(x => x.loading = 'eager'); spinAt(at ? 1 : 0);
  setTimeout(() => { const b = $('[data-do=spingo]'), y = b && b.getBoundingClientRect().bottom + 70 - innerHeight; if (y > 0) scrollBy(0, Math.min(y, $('#spin').getBoundingClientRect().top - $('.top').offsetHeight)); }, 0); /* small screens: bring the button into view */
};
/* put poster number n (it can be a fraction) in the middle of the frame */
const spinAt = n => { const p = $$('#spstrip .poster'); if (!p.length) return; const step = p[1] ? p[1].offsetLeft - p[0].offsetLeft : 0; $('#spstrip').style.transform = `translate3d(${$('#reel').clientWidth / 2 - p[0].offsetWidth / 2 - n * step}px,0,0)`; };
addEventListener('resize', () => { if ($('#spin') && !$('#spin').classList.contains('go')) spinAt($('#spin').classList.contains('hit') ? SPIN.reel.at : SPIN.reel.at ? 1 : 0); });
Object.assign(ACT, {
  spinsnd: (d, b) => { keep(SPIN.snd, keep(SPIN.snd) === '1' ? '0' : '1'); b.textContent = sndText(); b.ariaPressed = keep(SPIN.snd) === '1'; tone(880, .12, .15); },
  spinskip: () => { if (S.active) spinDone(S.active); },
  spingo: () => {
    const box = $('#spin'), e = S.active; if (!box || !e || box.classList.contains('go')) return; const { at } = SPIN.reel, from = at ? 1 : 0, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    $('[data-do=spingo]').remove(); box.classList.add('go'); $('#spt').textContent = 'Here it comes…'; $('[data-do=spinskip]').focus({ preventScroll: true });
    const land = () => {
      const f = fightOf(S, e.fightId); spinAt(at); $$('#spstrip .poster')[at].classList.add('won'); box.classList.remove('go'); box.classList.add('hit'); bell(); try { navigator.vibrate?.(60); } catch (x) { /* fine */ }
      $('#spt').innerHTML = `<span>${esc(split(f.a)[1])}</span> <i>vs</i> <span>${esc(split(f.b)[1])}</span>`; $('#spsay').textContent = `Your fight is ${f.a} versus ${f.b}.`; SPIN.timer = setTimeout(() => { if (box.isConnected) spinDone(e); }, SPIN.hold);
    };
    if (calm || !at) return land();
    const t0 = performance.now(); let last = from;
    const step = now => { if (!box.isConnected) return; const u = Math.min(1, Math.max(0, (now - t0) / SPIN.ms)), n = from + (at - from) * (1 - (1 - u) ** 3.4); spinAt(n); const k = Math.round(n); if (k !== last) { last = k; tone(300 + 260 * u, .05, .09, 'square'); } if (u < 1) SPIN.raf = requestAnimationFrame(step); else land(); };
    SPIN.raf = requestAnimationFrame(step);
  },
});
