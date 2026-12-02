import {useState} from 'react';
const SITE_STYLES = `
  @keyframes fmmTick { from { transform: translateX(0) } to { transform: translateX(-50%) } }
  @keyframes fmmPulseDot { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
  [data-tick-rail]:hover { animation-play-state: paused; }

  .fmm-site a { transition: filter .14s ease, color .14s ease; }
  .fmm-site a:hover { filter: brightness(1.14); }
  .fmm-site button:hover:not(:disabled) { filter: brightness(1.12); }
  .fmm-site button:active:not(:disabled) { transform: translateY(1px); }
  .fmm-site input:focus, .fmm-site select:focus { outline: 2px solid #f5a623; outline-offset: 1px; border-color: #f5a623; }
  .fmm-site input::placeholder { color: rgba(255,255,255,.42); }
  .fmm-site select option { background: #0b0e18; color: #fff; }
  @keyframes fmmTicker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  /* The store no longer moves — its frames stay put and their contents fade. */
  @keyframes fmmShopFade { from { opacity: 0; transform: scale(1.03); } to { opacity: 1; transform: scale(1); } }
  @keyframes fmmBoardIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes fmmCrownGlow { 0%,100% { box-shadow: 0 0 0 rgba(245,166,35,0); } 50% { box-shadow: 0 0 18px rgba(245,166,35,.45); } }
  @media (max-width: 900px) { [data-fmm="store-wall"] { grid-template-columns: repeat(2, minmax(0,1fr)) !important; } }
  @media (max-width: 520px) { [data-fmm="store-wall"] { grid-template-columns: 1fr !important; } }
  @keyframes fmmPulse { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
  /* Nothing in the header may wrap — five uppercase links plus Sign in plus Join
     broke onto two lines between 760 and 1000px, which is the ragged bar. */
  [data-fmm="nav-row"] a { white-space: nowrap; }

  /* Collapse to the phone menu at 1000px, not 760px: that band is exactly where
     the row runs out of space. */
  @media (max-width: 1000px) {
    [data-fmm="nav-links"] { display: none !important; }
    [data-fmm="nav-burger"] { display: inline-flex !important; }
  }

  @media (max-width: 1080px) {
    [data-fmm="body-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="sidebar"] { position: static !important; }
  }
  /* No height overrides: below the 780px cap the whole photo scales with the
     screen, so nothing is ever cropped. */
  @media (max-width: 960px) {
    [data-fmm="three-grid"] { grid-template-columns: 1fr 1fr !important; }
    [data-fmm="leagues-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="footer-grid"] { grid-template-columns: 1fr 1fr !important; }
    [data-fmm="signup-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="hero-band"] { grid-template-columns: minmax(0,1fr) !important; text-align: center; }
    [data-fmm="hero-actions"] { justify-content: center !important; }
    [data-fmm="hero-title"] { font-size: 40px !important; }
  }
  @media (max-width: 760px) {
    [data-fmm="fights-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="three-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="store-grid"] { grid-template-columns: 1fr 1fr !important; }
    [data-fmm="footer-grid"] { grid-template-columns: minmax(0,1fr) 1fr 1fr !important; column-gap: 14px !important; row-gap: 4px !important; }
    [data-fmm="nav-links"] { display: none !important; }
    [data-fmm="hero-title"] { font-size: 32px !important; }
    [data-fmm="footer-grid"] > div:first-child { grid-column: 1 / -1; margin-bottom: 6px; }
    .fmm-site [data-fmm="footer-grid"] a { padding: 0; min-height: 32px; line-height: 32px; }
  }

  /* ---------------------------------------------------------------------
     PHONE. Below 760px the desktop nav links are hidden, so without these
     rules there is no way to reach Fight Cards, Leagues, Leaderboard or the
     Store on a phone — and the 32px gutters plus a 52px logo overflow a
     390px screen, pushing Sign in and Join off the edge.
     --------------------------------------------------------------------- */
  @media (max-width: 760px) {
    /* Nothing may scroll sideways — horizontal overflow is what puts buttons
       out of reach on a phone. */
    html, body { overflow-x: hidden; max-width: 100%; }
    .fmm-site { overflow-x: hidden; }

    [data-fmm="nav-row"] { padding: 0 14px !important; height: 62px !important; gap: 10px !important; }
    [data-fmm="nav-logo"] { width: 38px !important; height: 38px !important; }
    [data-fmm="nav-wordmark"] { font-size: 15px !important; }
    /* Sign in is reachable from the burger menu on a phone; keeping it here
       alongside Join is what broke the row. */
    [data-fmm="nav-signin"] { display: none !important; }
    [data-fmm="nav-join"] { height: 38px !important; padding: 0 14px !important; font-size: 12px !important; }
    [data-fmm="nav-burger"] { display: inline-flex !important; }

    /* Every section: phone gutters, not desktop ones. */
    [data-fmm="hero-band"],
    [data-fmm="body-grid"],
    [data-fmm="footer-grid"] { padding-left: 16px !important; padding-right: 16px !important; }
    /* This grid was never given a phone column rule at all — the 348px sidebar
       stayed fixed-width, overflowing a 375px screen and pushing the fight cards
       off to the side instead of stacking. */
    [data-fmm="body-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="signup-name-row"],
    [data-fmm="signup-dob-row"] { grid-template-columns: minmax(0,1fr) !important; gap: 10px !important; }

    /* 44px minimum on anything tappable. */
    .fmm-site a[href^="#"], .fmm-site a[href^="/"] { -webkit-tap-highlight-color: rgba(245,166,35,.25); }
    [data-fmm="footer-grid"] { grid-template-columns: minmax(0,1fr) 1fr 1fr !important; column-gap: 14px !important; row-gap: 0 !important; }
    [data-fmm="footer-grid"] a { display: inline-block; min-height: 36px; line-height: 36px !important; padding: 0 !important; }
    [data-fmm="footer-grid"] > div:first-child { grid-column: 1 / -1; margin-bottom: 6px; }
  }

  @media (max-width: 480px) {
    [data-fmm="hero-title"] { font-size: 27px !important; }
    [data-fmm="store-grid"] { grid-template-columns: minmax(0,1fr) !important; }
    [data-fmm="hero-actions"] { flex-direction: column !important; align-items: stretch !important; }
    [data-fmm="hero-actions"] > a { justify-content: center !important; }
  }

  /* The burger only exists on phones. */
  [data-fmm="nav-burger"] { display: none; }
  [data-fmm="mobile-menu"] a:active { background: rgba(245,166,35,.14); }
`;


export default function CurrentSiteNav(){const [menuOpen,setMenuOpen]=useState(false);return <><style jsx global>{SITE_STYLES + '@media(max-width:1250px){[data-fmm="nav-links"]{display:none!important}[data-fmm="nav-burger"]{display:inline-flex!important}}'}</style>        <div style={{ position: 'sticky', top: 0, zIndex: 60, background: 'rgba(7,9,15,.96)', borderBottom: '1px solid rgba(216,220,228,.14)', backdropFilter: 'blur(10px)' }}>
          <div data-fmm="nav-row" style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 32px', height: '76px', display: 'flex', alignItems: 'center', gap: '34px' }}>
            <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '0 0 auto' }}>
              <img data-fmm="nav-logo" src="/site/logo.jpg" alt="Fantasy MMAdness" width="52" height="52" style={{ display: 'block', width: '52px', height: '52px', borderRadius: '9px', border: '1px solid rgba(216,220,228,.3)', objectFit: 'cover' }} />
              <span data-fmm="nav-wordmark" style={{ fontFamily: '"Anton", sans-serif', fontSize: '19px', letterSpacing: '.04em', lineHeight: 1, color: '#fff' }}>FANTASY<span style={{ color: '#e11d2e' }}>MMADNESS</span></span>
            </a>

            <div data-fmm="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '26px', fontSize: '14.5px', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>
              <a href="/play" style={{ color: 'rgba(255,255,255,.82)' }}>Play Now</a>
              <a href="/how-to-play" style={{ color: 'rgba(255,255,255,.82)' }}>How to Play</a>
              <a href="/FantasyLeagues" style={{ color: 'rgba(255,255,255,.82)' }}>Leagues</a>
              <a href="/leaderboard" style={{ color: 'rgba(255,255,255,.82)' }}>Leaderboard</a>
              <a href="/founder" style={{ color: 'rgba(255,255,255,.82)' }}>Founder</a>
              <a href="/apparel" style={{ color: 'rgba(255,255,255,.82)' }}>Store</a>
              <a href="/technology" style={{background:"#e11d2e",color:"#fff",padding:"9px 12px",borderRadius:8}}>HITAI / AI SCORING</a>
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <a data-fmm="nav-signin" href="/auth" style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'rgba(255,255,255,.72)', padding: '10px 4px' }}>Sign in</a>
              <a data-fmm="nav-join" href="/auth?mode=signup&role=player" style={{ display: 'inline-flex', alignItems: 'center', height: '44px', padding: '0 22px', borderRadius: '999px', background: 'linear-gradient(96deg,#f5a623,#e11d2e)', color: '#17070a', fontFamily: '"Anton", sans-serif', fontSize: '14px', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>JOIN FREE</a>
              {/* Phone only. 44px square so it is a comfortable thumb target. */}
              <button
                type="button"
                data-fmm="nav-burger"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
                style={{ display: 'none', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: 10, background: 'rgba(255,255,255,.07)', border: '1px solid rgba(216,220,228,.22)', color: '#fff', cursor: 'pointer', padding: 0, flex: '0 0 auto' }}
              >
                <span style={{ display: 'block', width: 18, height: 12, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, right: 0, top: menuOpen ? 5 : 0, height: 2, background: '#fff', borderRadius: 2, transform: menuOpen ? 'rotate(45deg)' : 'none', transition: 'all .18s ease' }} />
                  <span style={{ position: 'absolute', left: 0, right: 0, top: 5, height: 2, background: '#fff', borderRadius: 2, opacity: menuOpen ? 0 : 1, transition: 'opacity .18s ease' }} />
                  <span style={{ position: 'absolute', left: 0, right: 0, top: menuOpen ? 5 : 10, height: 2, background: '#fff', borderRadius: 2, transform: menuOpen ? 'rotate(-45deg)' : 'none', transition: 'all .18s ease' }} />
                </span>
              </button>
            </div>
          </div>

          {/* Slide-down menu. Every destination the desktop nav has, plus Sign in,
              which the phone header drops for room. Tapping any of them closes it. */}
          {menuOpen ? (
            <div data-fmm="mobile-menu" style={{ borderTop: '1px solid rgba(216,220,228,.14)', background: 'rgba(7,9,15,.99)', padding: '6px 14px 14px' }}>
              {[['/play', 'Fight Cards'], ['/how-to-play', 'How to Play'], ['/FantasyLeagues', 'Leagues'], ['/leaderboard', 'Leaderboard'], ['/apparel', 'Store'], ['/founder', 'Founder'], ['/#apply', 'Apply as an Affiliate'], ['/technology', 'HITAI / AI SCORING'], ['/auth', 'Sign in']].map(([href, label]) => (
                <a
                  key={href + label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  style={{ display: 'block', padding: '14px 4px', minHeight: 44, borderBottom: '1px solid rgba(216,220,228,.09)', color: href === '/technology' ? '#fff' : 'rgba(255,255,255,.88)', background: href === '/technology' ? '#e11d2e' : 'transparent', fontSize: 15, fontWeight: 700, letterSpacing: '.03em', textTransform: 'uppercase' }}
                >
                  {label}
                </a>
              ))}
            </div>
          ) : null}
        </div>

</>}
