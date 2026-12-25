/* The ending: how near the card came, and what would have changed it. Everything is worked out by re-scoring the same card with the normal scoring. */
const NEAR = { loss: .1, win: .05 };
function oneChange(e, off) {
  const D = SPORTS[e.sport].stats, w = isWr(e.sport), at = i => w ? '' : ` in round ${i + 1}`, out = [], corner = s => s === 'A' ? 'Red' : 'Gold';
  const tryIt = (i, edit, text, size) => { const P = JSON.parse(JSON.stringify(e.picks)); edit(P[i]); const t = scoreCard(e.sport, off, P).total; if (t >= e.target) out.push({ text, size, by: t - e.target }); };
  for (let i = 0; i < off.n; i++) {
    const p = e.picks[i]; ['a', 'b'].forEach((k, s) => D.forEach(([, l], j) => { const mine = num(p[k][j]), act = off.stats[i][s][j]; if (mine !== act && act > 0 && mine != null) tryIt(i, q => q[k][j] = act, `You said ${mine} ${l.toLowerCase()} for ${s ? 'Gold' : 'Red'}${at(i)}. It was ${act}.`, Math.abs(mine - act)); }));
    if (p.w !== off.rw[i]) tryIt(i, q => q.w = off.rw[i], `You picked ${corner(p.w)} to win${w ? '' : ` round ${i + 1}`}. ${corner(off.rw[i])} won it.`, 50);
    if (!w && off.fin?.r === i + 1 && p.f !== off.fin.side) tryIt(i, q => q.f = off.fin.side, `You picked ${corner(p.f)} for the knockout${at(i)}. ${corner(off.fin.side)} got it.`, 90);
  }
  if (w && FINISH.includes(off.method) && e.picks[0].f !== off.method) tryIt(0, q => q.f = off.method, `You picked a different ending. The match ended by ${METHOD[off.method]}.`, 90);
  return out.sort((a, b) => a.size - b.size)[0];
}
function nearness(e, off) { const d = e.score - e.target; if (d >= 0) return d <= e.target * NEAR.win ? { d } : null; return -d <= e.target * NEAR.loss ? { d, one: oneChange(e, off) } : null; }
const result2 = viewResult; viewResult = function () {
  const e = S.entries.find(x => x.id === UI.result) || S.entries[0], first = e && celebratedId !== e.id; result2(); if (!e || !$('.verd')) return;
  const off = e.proof?.off || openVault(S, fightOf(S, e.fightId), e.id), near = nearness(e, off), card = scoreCard(e.sport, off, e.picks), w = isWr(e.sport), best = card.rounds.reduce((a, b) => b.total > a.total ? b : a), h = $('.verd h1'), duel = $('.verd .duel');
  const top = card.rounds.filter(r => r.fought).map(r => { const P = JSON.parse(JSON.stringify(e.picks)); P[r.r - 1] = perfectPicks(e.sport, off, e.rounds)[r.r - 1]; return { r: r.r, lost: scoreCard(e.sport, off, P).total - card.total }; }).reduce((a, b) => b.lost > a.lost ? b : a);
  if (near && !e.win) h.textContent = 'So close!'; else if (near) h.textContent = near.d ? 'Just made it!' : 'Right on the number!';
  const L = []; if (near && !e.win) L.push(`<b class="big">${fmt(-near.d)} point${near.d === -1 ? '' : 's'} short</b>`, near.one ? `<p><b>One pick would have won it.</b> ${near.one.text}</p>` : '');
  if (!w) { L.push(`<p>Your best round was round ${best.r}, worth ${fmt(best.total)} points.</p>`); if (!e.win && top.r !== best.r) L.push(`<p>Round ${top.r} got away. It had ${fmt(top.lost)} more points in it.</p>`); }
  if (L.join('')) duel.insertAdjacentHTML('afterend', `<div class="near">${L.join('')}</div>`); if (first) resultCall(e, near);
};
