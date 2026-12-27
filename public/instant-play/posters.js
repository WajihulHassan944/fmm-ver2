/* Poster carousel, five sport collections, browsable library and owner poster manager. Loaded after part7.js. */
const DEFAULT_FEATURED = ['tyson-douglas', 'jones-gustafsson', 'hari-verhoeven', 'malignaggi-lobov', 'okada-omega', 'mayweather-pacquiao'];
const isFeat = f => f.feat ?? DEFAULT_FEATURED.includes(f.id);
const SPORT_KEYS = Object.keys(SPORTS);

/* Order: newly approved first, then the owner's order, then featured, then one from each sport in turn. */
function carOrder(L) {
  const by = SPORT_KEYS.map(k => L.filter(f => f.sport === k)), mixed = []; for (let i = 0; i < L.length; i++) by.forEach(b => b[i] && mixed.push(b[i]));
  const O = S.order || [], w = (f, i) => O.includes(f.id) ? O.indexOf(f.id) : S.fresh.includes(f.id) ? S.fresh.indexOf(f.id) - 100 : (O.length ? 1000 : 0) + (isFeat(f) ? 0 : 500) + i + (f.ready === false && !f.rp ? 5000 : 0);
  /* a fight poster after every few cutout cards */ let p = 0; const at = (f, i) => f.rp && !f.image && !O.includes(f.id) ? (O.length ? 1500 : 500) + 1.5 + 5 * p++ : w(f, i);
  return mixed.map((f, i) => [at(f, i), f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const tagOf = f => S.fresh.includes(f.id) && !(S.order || []).includes(f.id) ? 'New' : isFeat(f) ? 'Featured' : '';
const shown = sport => pool(S, sport).filter(f => cfg().sports[f.sport]);
const ARROW = { prev: '<svg viewBox="0 0 20 20"><path d="M13 2 5 10l8 8 2-2-6-6 6-6z"/></svg>', next: '<svg viewBox="0 0 20 20"><path d="m7 2 8 8-8 8-2-2 6-6-6-6z"/></svg>' };

drawCar = function () {
  const list = carOrder(shown(UI.sport === 'all' ? '' : UI.sport));
  $('#car').innerHTML = list.length ? `<div class="car" tabindex="0" role="region" aria-label="Featured Shadow Fights">${list.map(f => poster(f, 'button', tagOf(f))).join('')}</div>` : `<div class="paper" style="margin:8px 0 22px"><h2>No fights are open here</h2><p style="margin:8px 0 16px">New ones appear the moment they are approved.</p><button class="btn" data-do="sport" data-id="all">Show all sports</button></div>`;
  $('#auto').innerHTML = auto ? PAUSEIC : PLAYIC; $('#auto').ariaLabel = auto ? 'Pause rotation' : 'Start rotation';
  const c = $('.car'); if (!c) return; for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout'], ['touchstart', 'touchend']]) { c.addEventListener(on, () => hold = true, { passive: true }); c.addEventListener(off, () => hold = false, { passive: true }); }
  c.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); } });
};
function collection(k) {
  const L = carOrder(shown(k)), n = L.length, on = L.filter(f => f.ready !== false).length;
  return `<section class="coll" aria-labelledby="h_${k}"><div class="collp"><img src="/instant-play/img/sport-${k}.jpg" alt="" style="object-position:${SPORT_ART[k]}"><div><h2 id="h_${k}">${SPORTS[k].name} <span>Shadow Fights</span></h2><p>${on ? `${on} ${on === 1 ? 'fight' : 'fights'} in play${n > on ? `, ${n - on} more on the way` : ''}. Predict ${statNames(k)}.` : 'No challenges are available right now.'}</p><div class="row">${n ? `<a class="btn line" href="#library-${k}">Browse all ${n}</a>` : ''}${on ? '' : `<a class="btn line" href="#practice-${k}">Practice for free</a>`}</div></div></div>
  <div class="collr">${n ? '' : `<p class="none">New ${SPORTS[k].name} fights appear here as soon as they are added to the registry.</p>`}<div class="rail" id="r_${k}" tabindex="0" role="region" aria-label="${SPORTS[k].name} posters">${L.map(f => poster(f, 'button', tagOf(f))).join('')}</div>${n > 3 ? `<button class="ra l" data-do="rail" data-id="${k}" data-d="-1" aria-label="Previous ${SPORTS[k].name} posters">${ARROW.prev}</button><button class="ra r" data-do="rail" data-id="${k}" data-d="1" aria-label="Next ${SPORTS[k].name} posters">${ARROW.next}</button>` : ''}</div></section>`;
}
/* The one way into a challenge. It sits at the start of the page, above every poster. */
const playBtn = () => S.active ? `<a class="btn big pnow" href="#challenge">Resume my ${SPORTS[S.active.sport].name} challenge</a>` : '<button class="btn big pnow" data-do="playnow">PLAY NOW</button>';
const howBox = () => `<div class="howbox"><div><h3>Browse the fights</h3><p>Every poster is a past fight in our collection. Look around as much as you like. A poster never starts a challenge.</p></div><div class="r"><h3>Play a challenge</h3><p>${SURPRISE}</p></div></div>`;

VIEWS.play = () => {
  const m = myStats(), recent = allPlays().slice(0, 6), rows = board('all'), top = rows.slice(0, 5), me = rows.find(r => r.who === 'You');
  app.innerHTML = `<section class="hero band"><div class="in"><div class="htop"><div><h1><small>FM INSTANT PLAY</small><span class="ptf"><b>PREDICT</b> THE FIGHT</span></h1></div><div><p class="tag">Choose your sport. Score your card. Discover your mystery fight.</p>
  <div class="cta">${playBtn()}</div></div></div>
  <div class="bar">${sportChips('sport', UI.sport)}<div class="row ctl"><button type="button" data-do="prev" aria-label="Previous posters">${ARROW.prev}</button><button type="button" data-do="auto" id="auto" aria-label="Pause rotation"></button><button type="button" data-do="next" aria-label="Next posters">${ARROW.next}</button></div></div>
  <div id="car"></div>${howBox()}</div></section>
  <div class="colls">${SPORT_KEYS.map(collection).join('')}</div>
  <section class="band redb"><div class="in"><h2>Your next challenge starts now</h2><ol class="steps six"><li><h3>Choose your sport</h3><p>Press PLAY NOW and pick one of five.</p></li><li><h3>Get a mystery fight</h3><p>It is locked in, and the fighters stay hidden.</p></li><li><h3>Lock your picks</h3><p>Fill every box on that sport’s own card.</p></li><li><h3>Watch and score</h3><p>Every round counts.</p></li><li><h3>Beat your target</h3><p>Earn enough of the fight’s points to win.</p></li><li><h3>Play again</h3><p>A new fight is always ready.</p></li></ol></div></section>
  <section class="band paperb"><div class="in"><h2>Your numbers</h2><div class="parts">${[[m.n, 'Challenges played'], [m.wins, 'Targets beaten'], [m.rate + '%', 'Win rate'], [m.streak, 'Current win streak'], [fmt(m.pts), 'Total points']].map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join('')}</div>
  <div class="two" style="margin-top:34px"><div><h2 class="sm">Recent results</h2><ul class="recent">${recent.map(p => `<li><span><b>${esc(whoLabel(p.who))}</b>${SPORTS[p.sport].name}, ${p.pct}% needed</span><strong>${fmt(p.score)}</strong><span class="tagx ${p.win ? 'w' : 'l'}">${p.win ? 'Win' : 'Loss'}</span></li>`).join('')}</ul></div>
  <div><h2 class="sm">Free leaderboard</h2><ol class="recent">${top.map(r => `<li class="${r.who === 'You' ? 'me' : ''}"><i>${r.rank}</i><span><b>${esc(whoLabel(r.who))}</b>${r.w} ${r.w === 1 ? 'win' : 'wins'} in ${r.n}</span><strong>${fmt(r.pts)}</strong></li>`).join('')}</ol><div class="row" style="margin-top:14px"><a class="btn" href="#leaderboard">All leaderboards</a>${me ? `<span class="note">You are number ${me.rank}.</span>` : ''}</div></div></div><p class="note" style="margin-top:20px">Results from recent players.</p></div></section>
  <section class="band"><div class="in"><div class="hdr"><h2>Rewards and achievements</h2><a class="btn line" href="#rewards">See all rewards</a></div><ul class="badges">${badgeState().slice(0, 4).map(badgeHTML).join('')}</ul><div style="margin-top:30px">${sponsor('Instant Play title sponsor')}</div></div></section>${upcoming()}`;
  drawCar();
};

/* ---------- library: browsing is separate from entering ---------- */
libList = function () {
  const q = libState.q.trim().toLowerCase(), t = f => Date.parse(f.date) || 0;
  const L = shown(libState.sport === 'all' ? '' : libState.sport).filter(f => `${f.a} ${f.b} ${f.venue} ${f.date}`.toLowerCase().includes(q)).sort((x, y) => libState.sort === 'name' ? x.a.localeCompare(y.a) : libState.sort === 'old' ? t(x) - t(y) : t(y) - t(x));
  $('#libn').textContent = `${L.length} ${L.length === 1 ? 'fight' : 'fights'}`;
  $('#libg').innerHTML = L.map(f => `<div class="cell">${poster(f, 'button', tagOf(f))}<button class="btn line sm" data-do="facts" data-id="${f.id}">Fight details</button></div>`).join('') || '<p>No fights match that search. Try another fighter or sport.</p>';
};
VIEWS.library = h => {
  const k = h.split('-')[1]; if (SPORTS[k]) { libState.sport = k; libState.q = ''; } else if (h === 'library' && libState.from) libState.sport = 'all'; libState.from = !!SPORTS[k];
  app.innerHTML = `<section class="band"><div class="in"><h2 style="margin-bottom:18px">${SPORTS[k] ? SPORTS[k].name + ' Shadow Fights' : 'Shadow Fight library'}</h2><div class="cta" style="margin:0 0 20px">${playBtn()}</div>${howBox()}
  <div class="bar">${sportChips('libsport', libState.sport)}<div class="row"><input class="f" id="libq" type="search" placeholder="Search fighter, venue or year" aria-label="Search the library" value="${esc(libState.q)}"><select class="f" id="libs" aria-label="Sort fights">${[['new', 'Newest first'], ['old', 'Oldest first'], ['name', 'By fighter name']].map(([v, n]) => `<option value="${v}" ${v === libState.sort ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div><p class="note" id="libn" role="status"></p><div class="grid" id="libg"></div></div></section>`;
  $('#libq').addEventListener('input', e => { libState.q = e.target.value; libList(); }); $('#libs').addEventListener('change', e => { libState.sort = e.target.value; libList(); }); libList();
};
Object.assign(ACT, {
  rail: d => { const r = $('#r_' + d.id), w = r.firstElementChild.offsetWidth + 14, end = r.scrollWidth - r.clientWidth - 4, x = r.scrollLeft; r.scrollTo({ left: +d.d > 0 && x >= end ? 0 : +d.d < 0 && x < 24 ? end : x + d.d * w * Math.max(1, Math.floor(r.clientWidth / w) - 1), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  facts: d => { const f = fightOf(S, d.id); dlg.innerHTML = `<div class="dl facts">${poster(f, 'div')}<div><h2>${esc(f.a)} vs ${esc(f.b)}</h2><dl><dt>Sport</dt><dd>${SPORTS[f.sport].name}</dd>${/not recorded/i.test(f.date) || !f.date ? '' : `<dt>Date</dt><dd>${esc(f.date)}</dd>`}${/not recorded/i.test(f.venue) || !f.venue ? '' : `<dt>Event</dt><dd>${esc(f.venue)}</dd>`}${isWr(f.sport) || f.rounds ? `<dt>Length</dt><dd>${isWr(f.sport) ? 'One full match' : f.rounds + ' scheduled rounds'}</dd>` : ''}${f.ia ? `<dt>${esc(f.a)}</dt><dd>${esc(f.ia)}</dd>` : ''}${f.ib ? `<dt>${esc(f.b)}</dt><dd>${esc(f.ib)}</dd>` : ''}</dl><p class="note">${f.ready === false ? `<b>${esc(f.label || 'Coming Soon')}.</b> This fight is not open for challenges yet.` : `You are browsing. The result stays sealed, because this fight could be somebody’s mystery fight. To play, close this and press PLAY NOW.`}</p><div class="row" style="margin-top:16px"><button class="btn line" data-do="close">Close</button></div></div></div>`; dlg.showModal(); },
});

/* ---------- broken pictures: swap in the house poster and tell the owner ---------- */
const drawn = f => `/instant-play/img/p/${f.sport}-${f.style % 12}.jpg`;
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG' || !i.dataset.f || i.dataset.bad) return; const f = fightOf(S, i.dataset.f); if (!f) return; i.dataset.bad = 1; const duo = i.closest('.duo,.fpo'); if (duo) { if (f.rp) f.rp = ''; else f.pa = f.pb = ''; duo.outerHTML = posterImg(f); return; } i.src = drawn(f); if (f.image && !f.broken) { setFight(S, f.id, { broken: true }); notify(S, 'alert', `The poster image for ${f.a} vs ${f.b} is broken. The house poster is showing instead.`); save(); } }, true);

/* ---------- which picture each card shows: chosen automatically, and the owner can override it ---------- */
const ARTS = { auto: 'Automatic', cut: 'Fighter cutouts', poster: 'Registry poster', drawn: 'Drawn artwork' };
function artBox() {
  const L = S.art || []; if (!L.length) return ''; const n = k => L.filter(x => x.how === k).length, need = L.filter(x => x.why && x.choice !== 'drawn');
  return `<details class="artb" ${UI.own.art ? 'open' : ''} ontoggle="UI.own.art=this.open"><summary>Card pictures: ${n('cut')} with fighter cutouts, ${n('poster')} with registry posters, ${n('drawn')} with drawn artwork</summary><p class="note">New fights are prepared by themselves: backgrounds are removed and small or missing pictures are skipped. Your original photos never change. Choose a picture here to override it.${need.length ? ` <b>${need.length} could look better.</b> The reason is under each one, and they come first.` : ''}</p>
  <ul>${[...need, ...L.filter(x => !need.includes(x))].map(x => `<li>${posterImg({ ...x, image: '' })}<div><b>${esc(x.a)} vs ${esc(x.b)}</b><span>${SPORTS[x.sport].name}. ${x.own ? 'Showing your uploaded image' : 'Showing ' + { cut: 'fighter cutouts', poster: 'the registry poster', drawn: 'drawn artwork' }[x.how]}${x.ready ? '' : ', not in play yet'}.</span>${x.why && x.choice !== 'drawn' ? `<i>${esc(x.why)}</i>` : ''}</div><select class="f" data-do="artpick" data-id="${esc(x.id)}" aria-label="Picture for ${esc(x.a)} vs ${esc(x.b)}">${Object.entries(ARTS).map(([k, v]) => `<option value="${k}" ${k === x.choice ? 'selected' : ''} ${k === 'poster' && !x.poster ? 'disabled' : ''}>${v}</option>`).join('')}</select></li>`).join('')}</ul></details>`;
}

/* ---------- owner poster manager ---------- */
function posterMgr() {
  const L = carOrder(library(S).filter(f => f.status === 'approved')), W = waiting(), sp = UI.own.psp || 'all', V = L.filter(f => sp === 'all' || f.sport === sp);
  return `<div class="kpi">${[[V.filter(f => health(S, f).ok).length, 'Showing now', 1], [V.filter(isFeat).length, 'Featured'], [V.filter(f => f.image).length, 'Your own images'], [V.filter(f => !f.image).length, 'House posters'], [V.filter(f => f.broken).length, 'Broken images']].map(([a, b, h]) => `<div class="${h ? 'hot' : ''}"><b>${a}</b>${b}</div>`).join('')}</div>
  <div class="hdr"><p style="max-width:60ch">This is the carousel order, first to last. Newly approved fights join the front on their own. Upload only posters or photos you own or have a license for.</p><div class="row"><button class="btn gold" data-do="imgcheck">Check all images</button><button class="btn line" data-do="orderreset">Reset order</button></div></div><p id="imgr" role="status" style="margin:10px 0"></p>
  ${artBox()}${W.length ? `<p class="simbar"><b>${W.length} waiting for approval.</b> They appear here once approved. <a href="#owner" style="color:inherit">Review them</a></p>` : ''}${sportChips('pfilter', sp)}
  <div class="pm">${V.map(f => { const h = health(S, f), i = V.indexOf(f); return `<article class="${h.ok ? '' : 'off'}"><div class="pmi">${posterImg(f)}<b>${L.indexOf(f) + 1}</b></div><div><h3>${esc(f.a)} vs ${esc(f.b)}</h3><p class="note"><span class="tagx ${h.ok ? 'on' : ''}">${h.ok ? 'Showing' : h.why}</span> ${f.broken ? 'Image broken, replace it' : f.image ? 'Your image' : isReg(f) ? 'Registry poster' : isDuo(f) ? 'Fighter photos' : 'House poster'}</p>
  <div class="row"><label class="btn sm" style="cursor:pointer">${f.image ? 'Replace image' : 'Upload image'}<input type="file" class="vh" accept="image/png,image/jpeg,image/webp" data-do="upimg" data-id="${f.id}" aria-label="Upload an image for ${esc(f.a)} vs ${esc(f.b)}"></label>${f.image ? `<button class="btn line sm" data-do="rmimg" data-id="${f.id}">Remove image</button>` : `<button class="btn line sm" data-do="restyle" data-id="${f.id}">Next design</button>`}<button class="btn line sm" data-do="edit" data-id="${f.id}">Scores and details</button></div></div>
  <div class="pmc"><label class="sw"><input type="checkbox" data-do="feat" data-id="${f.id}" ${isFeat(f) ? 'checked' : ''}>Featured</label><label class="sw"><input type="checkbox" data-do="toggle" data-id="${f.id}" ${f.on ? 'checked' : ''}>Active</label><label class="fd"><span class="note">Sport</span><select class="f" data-do="setsport" data-id="${f.id}">${Object.entries(SPORTS).map(([k, v]) => `<option value="${k}" ${k === f.sport ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label></div>
  <div class="pmo"><button class="btn line sm" data-do="ord" data-id="${f.id}" data-d="top" ${i ? '' : 'disabled'}>First</button><button class="btn line sm" data-do="ord" data-id="${f.id}" data-d="-1" ${i ? '' : 'disabled'}>Earlier</button><button class="btn line sm" data-do="ord" data-id="${f.id}" data-d="1" ${i < V.length - 1 ? '' : 'disabled'}>Later</button></div></article>`; }).join('') || '<p>No posters in this sport.</p>'}</div>`;
}
Object.assign(ACT, {
  pfilter: d => { UI.own.psp = d.id; keepY(() => {}); },
  feat: (d, b) => keepY(() => { setFight(S, d.id, { feat: b.checked }); if (S.order && b.checked) S.order = [d.id, ...S.order.filter(x => x !== d.id)]; save(); }),
  ord: d => keepY(() => {
    const L = carOrder(library(S).filter(f => f.status === 'approved')).map(f => f.id), sp = UI.own.psp || 'all', V = L.filter(i => sp === 'all' || fightOf(S, i).sport === sp), at = V.indexOf(d.id), other = d.d === 'top' ? V[0] : V[at + +d.d]; if (!other || other === d.id) return;
    const R = L.filter(x => x !== d.id), j = R.indexOf(other); R.splice(d.d === '1' ? j + 1 : j, 0, d.id); S.order = R; save();
  }),
  orderreset: () => { S.order = null; save(); keepY(() => {}); toast('Order reset.'); },
  rmimg: d => keepY(() => { setFight(S, d.id, { image: '', broken: false }); save(); }),
  upimg: async (d, b) => { try { if (!b.files[0]) return; const image = await shrink(b.files[0]); keepY(() => { setFight(S, d.id, { image, broken: false }); }); toast(save() ? 'Poster saved.' : 'This browser is out of space, so the poster will last only until you close the page.'); } catch (e) { toast(e.message); } },
  imgcheck: async () => { const L = library(S), out = await Promise.all(L.map(f => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = f.image || drawn(f); }))); let n = 0; L.forEach((f, i) => { if (!!f.broken !== (!out[i] && !!f.image)) setFight(S, f.id, { broken: !out[i] }); if (!out[i]) { n++; notify(S, 'alert', `The poster image for ${f.a} vs ${f.b} is broken.`); } }); save(); keepY(() => {}); $('#imgr').textContent = n ? `${n} of ${L.length} images are broken. They are marked below, and players see the house poster.` : `All ${L.length} images load correctly.`; },
});
OWN7.splice(2, 0, ['owner-posters', 'Posters', posterMgr]);
