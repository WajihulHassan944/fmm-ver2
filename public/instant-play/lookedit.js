/* Owner: choose how the animated fighters look for one fight, with a live picture. */
const edit3 = edit; edit = function () {
  const f = fightOf(S, UI.own.id), h = edit3(); if (!f) return h; const L = looksOf(f);
  const sel = (s, k, opts, v) => `<label class="fd">${{ tone: 'Skin tone', hair: 'Hair', build: 'Build', trunk: 'Shorts' }[k]}<select class="f" id="lk_${s}_${k}" data-do="look" data-id="${f.id}" data-s="${s}" data-k="${k}">${Object.entries(opts).map(([o, l]) => `<option value="${o}" ${o === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  setTimeout(() => { const c = $('#lkcv'); if (c) mountSim(c, f.sport, { looks: L }); }, 0);
  return h + `<h3 style="margin:34px 0 8px">Animated fighters</h3><p class="note" style="margin-bottom:12px">These are generic figures, not portraits. Players see them in the animation after their card is locked.</p><canvas id="lkcv" class="lkcv" role="img" aria-label="The two animated fighters"></canvas><label class="sw" style="margin:12px 0"><input type="checkbox" data-do="lookw" data-id="${f.id}" ${womens(f) ? 'checked' : ''}>This is a women’s fight</label><div class="lkg">${[0, 1].map(s => `<div><h4>${esc(s ? f.b : f.a)}</h4>${sel(s, 'tone', LOOK.tone, L[s].tone)}${sel(s, 'hair', LOOK.hair, L[s].hair)}${sel(s, 'build', LOOK.build, L[s].key)}${sel(s, 'trunk', LOOK.trunk[s], L[s].trunk)}</div>`).join('')}</div>`;
};
const saveLook = (id, patch, focus) => { keepY(() => { setFight(S, id, patch); record(S, 'owner', 'Animated fighter look changed'); save(); }); $(focus)?.focus({ preventScroll: true }); };
Object.assign(ACT, {
  look: (d, b) => { const f = fightOf(S, d.id), keepL = looksOf(f).map(x => ({ tone: x.tone, hair: x.hair, build: x.key, trunk: x.trunk })); keepL[d.s][d.k] = b.value; saveLook(d.id, { look: keepL }, `#lk_${d.s}_${d.k}`); },
  lookw: (d, b) => saveLook(d.id, { women: b.checked, look: undefined }, '[data-do=lookw]'),
});
