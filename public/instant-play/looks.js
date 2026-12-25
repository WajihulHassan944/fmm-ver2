/* How the animated fighters look: build, skin tone, hair and shorts. Generic choices, never a real person's face.
   Each fighter gets a steady look from their name, and the owner can change it for any fight. */
const LOOK = {
  tone: { t1: 'Fair', t2: 'Light', t3: 'Tan', t4: 'Brown', t5: 'Deep' },
  hair: { short: 'Short', fade: 'Fade', shaved: 'Shaved', curly: 'Curly', beard: 'Beard', long: 'Long', ponytail: 'Ponytail', braids: 'Braids', bun: 'Bun' },
  build: { slim: 'Slim', fit: 'Fit', heavy: 'Heavy' }, trunk: [{ red: 'Red and white', redblack: 'Red and black', redgold: 'Red and gold' }, { gold: 'Gold and white', goldblack: 'Gold and black', goldred: 'Gold and red' }],
};
const BUILD = { slim: .9, fit: 1, heavy: 1.16 }, WOMEN = ['ronda rousey', 'holly holm', 'britain hart', 'paige vanzant', 'rachael ostovich', 'amanda serrano', 'katie taylor', 'alycia baumgardner', 'mikaela mayer', 'mikael mayer'];
const womens = f => f.women ?? [f.a, f.b].some(n => WOMEN.includes(String(n).toLowerCase()));
function lookOf(f, side) {
  let n = 7; for (const c of String(side ? f.b : f.a)) n = (n * 31 + c.charCodeAt(0)) >>> 0; const at = (L, s) => L[(n >>> s) % L.length], w = womens(f), got = f.look?.[side] || {};
  /* skin tone starts in the middle of the range, because a name says nothing about it; the owner can set it */
  const d = { tone: at(['t3', 't4'], 3), hair: at(w ? ['ponytail', 'braids', 'bun'] : ['short', 'fade', 'shaved', 'curly', 'beard'], 5), build: at(w ? ['slim', 'fit'] : ['slim', 'fit', 'fit', 'heavy'], 9), trunk: at(Object.keys(LOOK.trunk[side]), 13) };
  return { ...d, ...got };
}
function looksOf(f) { const L = [0, 1].map(s => lookOf(f, s)); if (!f.look && L[0].hair === L[1].hair) L[1].hair = womens(f) ? (L[0].hair === 'braids' ? 'bun' : 'braids') : L[0].hair === 'short' ? 'fade' : 'short'; return L.map(x => ({ ...x, key: x.build, build: BUILD[x.build], w: womens(f) })); }
