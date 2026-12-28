import Head from 'next/head';
import Link from 'next/link';
import { FaTrophy, FaArrowRight } from 'react-icons/fa';
import { FMCoin as FaCoins, formatFMCoinUsd } from '@/Components/Common/FMCoin';
import Section6 from '@/Components/InstantPlay/Section6';
import { fetchPublicFights, fetchPublicPredictionFights, resolvePublicMediaUrl } from '@/Utils/publicApi';
import { fetchPublishedWrestlingPromotions } from '@/Utils/affiliatePromotionFights';
import { formatFightDate, getFightCategory, getFightId, getPublicFightDuplicateKey } from '@/Utils/fightExperience';
import { isTerminalFight, resolveFightName } from '@/Utils/homepageFightSlots';
import { getDateOnlyKey } from '@/Utils/dateOnly';
import { getServerSideProps as homepageServerSideProps } from './welcome';

// Positions 1 to 5 are the homepage's own five cards, from the homepage's own data function: same fights, order,
// artwork and entry status. Changing a position in the back office changes both pages. Position 6 is always FM INSTANT PLAY.
// Any other fight that is open for entries is listed below them, under More Upcoming Fights. Finished fights are not listed; their records stay where they are.

// The homepage card words its amounts as "$5 ENTRY VALUE". Here the box already has a heading, so only the amount is shown.
const amount = (label) => String(label || '').replace(/ (ENTRY|PRIZE POOL) VALUE$/, '').replace('PRIZE TERMS PENDING', 'TBA');
const fightHref = (fight) => `${fight.gameMode === 'PRO_WRESTLING' ? '/pro-wrestling/matches' : '/fight'}/${encodeURIComponent(fight.id)}${fight.entryOpen ? '?play=1' : ''}`;

// Three across on a computer, two on a tablet, one on a phone. The Instant Play picture is the same height as the fight pictures.
const PLAY_GRID_CSS = `
.fmm-play-page .fmm-play-six{grid-template-columns:repeat(3,minmax(0,1fr))}
.fmm-play-six .fmm-play-card{display:flex;flex-direction:column}.fmm-play-six .fmm-play-card-copy{display:flex;flex:1;flex-direction:column}.fmm-play-six .fmm-play-money{margin-top:auto}
.fmm-play-six .fmm-play-slot{position:absolute;top:11px;right:11px;z-index:2;width:26px;height:26px;border-radius:50%;background:rgba(11,14,24,.82);border:1px solid rgba(255,255,255,.28);display:grid;place-items:center;font-size:12px;font-weight:800;font-style:normal;color:#fff}
.fmm-play-six .fmm-play-soon{min-height:300px;display:grid;place-content:center;text-align:center;border-style:dashed}
.fmm-play-page .fmm-play-more{margin:38px 0 18px;font-size:24px;line-height:1.2}
.fmm-play-six .ip6w{border-radius:17px}.fmm-play-six .ip6p,.fmm-play-six .ip6c{aspect-ratio:auto;height:270px}
@media(min-width:641px){.fmm-play-six .ip6f{flex:1;flex-direction:column;align-items:stretch;flex-wrap:nowrap}.fmm-play-six .ip6f>span{flex:none}.fmm-play-six .ip6f u{margin-top:auto;justify-content:center;height:49px}}
@media(max-width:999px){.fmm-play-page .fmm-play-six{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:700px){.fmm-play-six .ip6p,.fmm-play-six .ip6c{height:235px}}
@media(max-width:640px){.fmm-play-page .fmm-play-six{grid-template-columns:minmax(0,1fr)}}
`;

function PlayerNav() {
  return <nav aria-label="Player navigation" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,flexWrap:'wrap',padding:'18px clamp(16px,4vw,48px)',background:'#090b11',borderBottom:'1px solid rgba(239,38,56,.35)',color:'#fff'}}>
    <Link href="/" style={{fontWeight:900,color:'#fff',textDecoration:'none',letterSpacing:'.06em',fontSize:20}}>FANTASY <span style={{color:'#ed1b2f'}}>MMADNESS</span></Link>
    <div style={{display:'flex',gap:18,alignItems:'center',flexWrap:'wrap',fontWeight:800,fontSize:13}}>
      <Link href="/" style={{color:'#fff'}}>HOME</Link>
      <Link href="/how-to-play" style={{color:'#fff'}}>HOW TO PLAY</Link>
      <Link href="/play" style={{color:'#fff'}}>OPEN FIGHTS</Link>
      <Link href="/founder" style={{color:'#fff'}}>OUR STORY</Link>
    </div>
  </nav>;
}

function FightCard({ fight }) {
  return <article className="fmm-play-card">
    <div className="fmm-play-card-visual">
      <img src={fight.fighterAFace || fight.image} alt={fight.f1} />
      <b>VS</b>
      <img src={fight.fighterBFace || fight.image} alt={fight.f2} />
      <span>{fight.category}</span>
      {fight.slot ? <i className="fmm-play-slot" aria-hidden="true">{fight.slot}</i> : null}
    </div>
    <div className="fmm-play-card-copy">
      <small>{fight.when || fight.meta.split(' · ').slice(1).join(' · ')}{fight.entryOpen ? '' : ' · ENTRY CLOSED'}</small>
      <h2>{fight.f1} vs {fight.f2}</h2>
      <div className="fmm-play-money">
        <span><FaCoins/><small>ENTRY FEE</small><strong>{amount(fight.buyInLabel)}</strong><small style={{ color: "#f4c542", fontWeight: 800 }}>{fight.buyInCoinsLabel || '0 FM COINS'}</small></span>
        <span><FaTrophy style={{ color: "#f4c542" }}/><small>PRIZE POOL</small><strong>{amount(fight.potLabel)}</strong><small style={{ color: "#f4c542", fontWeight: 800 }}>{fight.potCoinsLabel}</small></span>
      </div>
      <Link href={fightHref(fight)} className="fmm-play-button" onClick={() => { if (typeof window !== "undefined" && typeof window.gtag === "function") window.gtag("event", "select_fight", { fight_id: fight.id.slice(0, 100), fight_category: fight.category.slice(0, 40), send_to: "G-TP1C9005WD" }); }}>{fight.entryOpen ? 'PLAY THIS FIGHT' : 'VIEW FIGHT'} <FaArrowRight /></Link>
      <p>{fight.entryOpen ? 'Next: verify eligibility, make your predictions, then submit your card.' : 'Entries are closed for this fight.'}</p>
    </div>
  </article>;
}

export default function PlayPage({ fights = [], more = [] }) {
  return <main className="fmm-play-page"><PlayerNav />
    <Head><title>Play Now | FANTASY MMADNESS</title><meta name="description" content="Choose an open combat sports fight, make predictions, and join the leaderboard." /></Head>
    <style>{PLAY_GRID_CSS}</style>
    <section className="fmm-play-shell fmm-play-open" style={{ paddingTop: 24 }}>
      <header><div><span>OPEN CONTESTS</span><h1 style={{ fontSize: 28, lineHeight: 1.2, margin: 0 }}>PICK A FIGHT</h1></div><p>Select a fight to enter the prediction room.</p></header>
      {!fights.length && !more.length && <div className="fmm-play-empty" style={{ marginBottom: 18 }}>No fights are open for new predictions right now. <Link href="/">VIEW UPCOMING FIGHTS →</Link></div>}
      <div className="fmm-play-grid fmm-play-six">
        {fights.map((fight) => fight.empty ? <article className="fmm-play-card fmm-play-soon" key={fight.id} aria-label={`Position ${fight.slot}: next fight to be announced`}>
          <strong>FIGHT {fight.slot}</strong>
          <p>Next fight to be announced</p>
        </article> : <FightCard fight={fight} key={fight.id} />)}
        <Section6 always />
      </div>
      {more.length > 0 && <>
        <h2 className="fmm-play-more">MORE UPCOMING FIGHTS</h2>
        <div className="fmm-play-grid fmm-play-six">{more.map((fight) => <FightCard fight={fight} key={fight.id} />)}</div>
      </>}
    </section>
  </main>;
}

// The extra list is for upcoming contests, not historical records that are still marked OPEN.
// Compare calendar dates in Eastern time so a TIME TBA fight remains eligible through its event day.
const entryIsOpen = (fight, now = new Date()) => {
  if (isTerminalFight(fight) || /draft/i.test(`${fight.matchStatus || ''} ${fight.status || ''}`)) return false;
  const date = getDateOnlyKey(fight.matchDateKey || fight.eventDateKey || fight.eventDate || fight.matchDate || fight.date || fight.scheduledAt);
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (name) => parts.find((p) => p.type === name)?.value;
  const today = `${part('year')}-${part('month')}-${part('day')}`;
  if (!date || date < today) return false;
  if (/closed/i.test(String(fight.matchShadowOpenStatus || ''))) return false;
  if (fight.lockAt && !(new Date(fight.lockAt).getTime() > now.getTime())) return false;
  if (typeof fight.entryOpen === 'boolean') return fight.entryOpen;
  const time = /^\d{1,2}:\d{2}/.test(String(fight.matchTime || '')) ? String(fight.matchTime).slice(0, 5).padStart(5, '0') : '23:59';
  const lock = fight.lockAt ? new Date(fight.lockAt).getTime() : new Date(`${date}T${time}:00`).getTime();
  return Number.isFinite(lock) && lock > now.getTime();
};

// Open fights that are not one of the five, soonest first, in the same shape as the homepage's cards.
async function moreOpenFights(featured) {
  const feeds = await Promise.allSettled([
    fetchPublicFights({ limit: 100, hydrateImages: true }),
    fetchPublicPredictionFights({ limit: 100, hydrateImages: true }),
    fetchPublishedWrestlingPromotions('OPEN'),
  ]);
  const byId = new Map();
  for (const fight of feeds.flatMap((feed) => feed.value || [])) {
    const id = String(getFightId(fight) || '');
    if (id && fight.sourceType !== 'shadow') byId.set(id, { ...(byId.get(id) || {}), ...fight });
  }
  // The same bout is never shown twice, even if it was entered twice.
  const shown = new Set(featured.map((fight) => byId.get(fight.id)).filter(Boolean).map(getPublicFightDuplicateKey));
  const featuredIds = new Set(featured.map((fight) => fight.id));
  return [...byId.entries()]
    .filter(([id, fight]) => !featuredIds.has(id) && entryIsOpen(fight) && resolveFightName(fight, 'A') && resolveFightName(fight, 'B'))
    .sort(([, a], [, b]) => new Date(a.matchDate || '9999') - new Date(b.matchDate || '9999'))
    .filter(([, fight]) => { const key = getPublicFightDuplicateKey(fight); if (shown.has(key)) return false; shown.add(key); return true; })
    .map(([id, fight]) => {
      const fee = Math.max(0, Math.round(Number(fight.matchTokens) || 0));
      const pot = Math.max(0, Math.round(Number(fight.potTarget) || 0), Math.round(Number(fight.pot) || 0));
      return {
        id, entryOpen: true, gameMode: fight.gameMode || '',
        category: getFightCategory(fight).toUpperCase().replace(/[-_]+/g, ' '),
        f1: resolveFightName(fight, 'A').toUpperCase(), f2: resolveFightName(fight, 'B').toUpperCase(),
        image: resolvePublicMediaUrl(fight.fightPosterImage) || '/site/fight-clash.webp',
        fighterAFace: resolvePublicMediaUrl(fight.fighterAImage || fight.fighterAPrimaryImage || fight.fighterAResolvedImage),
        fighterBFace: resolvePublicMediaUrl(fight.fighterBImage || fight.fighterBPrimaryImage || fight.fighterBResolvedImage),
        when: [fight.maxRounds ? `${fight.maxRounds} rounds` : '', formatFightDate(fight)].filter(Boolean).join(' · '),
        buyInLabel: fee ? formatFMCoinUsd(fee) : 'FREE', buyInCoinsLabel: fee ? `${fee.toLocaleString('en-US')} FM COINS` : '',
        potLabel: pot ? formatFMCoinUsd(pot) : 'TBA', potCoinsLabel: pot ? `${pot.toLocaleString('en-US')} FM COINS` : '',
      };
    });
}

export async function getServerSideProps(context) {
  const { props } = await homepageServerSideProps(context);
  // The homepage can fall back to example fights when the server is unreachable. They are never offered here.
  const fights = props.usingPreview || !props.apiReachable ? [] : props.fights;
  // If the extra list cannot be read, the six main positions still show.
  const more = await moreOpenFights(fights).catch((error) => { console.error('More upcoming fights unavailable:', error); return []; });
  return { props: { fights, more: JSON.parse(JSON.stringify(more)) } };
}
