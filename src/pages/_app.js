import { getAffiliatePreview } from '@/Utils/authFetch';
import "@/styles/split/globals.css";
import React from "react";
import "@/styles/upcomingfightsuser.css";
import "@/styles/pastfights.css";
import "@/styles/addtokenstowallet.css";
import "@/styles/profile.css";
import "@/styles/publicprofile.css";
import "@/styles/guide.css";
import "@/styles/addnewmatch.css";
import "@/styles/affiliatedashboardnew.css";
import "@/styles/affiliateleague.css";
import "@/styles/affiliatematchdetailscss.css";
import "@/styles/affiliateprofile.css";
import "@/styles/fightapproved.css";
import "@/styles/pastpromotions.css";
import "@/styles/promo.css";
import "@/styles/usersplayed.css";
import "@/styles/sponsors.css";
import "@/styles/newsfeed.css";
import "@/styles/homeleaderboard.css";
import "react-calendar/dist/Calendar.css";
import "@/styles/contact.css";
import "@/styles/calendaroffights.css";
import "@/styles/testimonials.css";
import "@/styles/adminaffiliateusers.css";
import "@/styles/admincalendar.css";
import "@/styles/admindeletefights.css";
import "@/styles/adminemail.css";
import "@/styles/adminhome.css";
import "@/styles/adminmatchdetailspromotion.css";
import "@/styles/adminpaymentpopup.css";
import "@/styles/adminpopup.css";
import "@/styles/adminpredictions.css";
import "@/styles/adminregisteredusers.css";
import "@/styles/adminshadowlibrary.css";
import "@/styles/adminsponsor.css";
import "@/styles/adminupcomingfightspopup.css";
import "@/styles/adminvisitorsanalytics.css";
import "@/styles/adminyoutubelibrary.css";
import "@/styles/faqs.css";
import "@/styles/threaddetails.css";
import "@/styles/adminaddnewblog.css";
import "@/styles/blogs.css";
import "@/styles/invite.css";
import "@/styles/fantasyChatroom.css";
import "@/styles/FighterTracker.css";
import "@/styles/referralLeaderboard.css";
import "@/styles/homeleaderboardtwo.css";
import "@/styles/mockpredictionsgame.css";
import "@/styles/split/new-theme.css";
import "@/styles/route-experience.css";
// Base experience rules must live in the compiled cascade. Runtime-injected
// copies are disabled on authenticated affiliate routes below so they cannot
// load after and override the premium workspace.
import "@/styles/experience-theme.css";
import "@/styles/affiliate-experience-final.css";
import "@/styles/admin-experience.css";
import "@/styles/split/frontend-final.css";
import "@/styles/design-port.css";
import "@/styles/final-route-polish.css";
import "@/styles/admin-targeted-finish.css";
import "@/styles/final-campaign-community-pass.css";
import "@/styles/final-fantasy-readability-mock.css";
import "@/styles/premium-backgrounds-phase-two.css";
import "@/styles/user-dashboard-premium-final.css";
import "@/styles/split/client-feedback-final.css";
import "@/styles/targeted-dashboard-checkout-logo-fix.css";
import "@/styles/pro-wrestling-client-corrections.css";
import "@/styles/adminswarm.css";
import "@/styles/admin-growth-data-quality.css";
import "@/styles/phase4-seo-pages.css";
import "@/styles/client-end-user-fixes.css";
import "@/styles/fm-coins-system.css";
import "@/styles/public-fight-detail.css";
import "@/styles/home-mobile-design-phone.css";
import "@/styles/user-dashboard-mobile-phone.css";
import "@/styles/phone-app-theme-all-pages.css";
import "@/styles/home-design-reference-lock.css";
import "@/styles/homepage-final-premium-polish.css";
import "@/styles/home-mobile-game-concept.css";
import "@/styles/home-mobile-banner-menu-followup.css";
import "@/styles/home-mobile-nav-logo-featured-final.css";
import "@/styles/home-mobile-client-redesign-v3.css";
import "@/styles/home-mobile-client-static-v4.css";
import "@/styles/home-mobile-roadmap-v7.css";
import "@/styles/home-mobile-roadmap-v8-stability.css";
import "@/styles/home-mobile-premium-v9.css";
import "@/styles/home-mobile-app-fixed-v11.css";
import "@/styles/fmm-responsive-brand-alignment-v13.css";
import "@/styles/fmm-home-identical-desktop-v14.css";
import "@/styles/fmm-client-feedback-quality-buttons-v15.css";
import "@/styles/fmm-home-desktop-cleanup-v16.css";
import "@/styles/fmm-desktop-home-polish-v17.css";
import "@/styles/fmm-client-feedback-final-v18.css";
import "@/styles/fmm-client-final-v19.css";
import "@/styles/fmm-client-v20-apparel-admin-logo.css";
import "@/styles/fmm-client-v21-desktop-apparel-centering.css";
import "@/styles/fmm-client-v22-phone-live-fixes.css";
import "@/styles/fmm-client-v23-phone-logo-coins.css";
import "@/styles/fmm-client-v24-home-heading-font.css";
import "@/styles/fmm-client-v25-phone-reference-lock.css";
import "@/styles/fmm-client-v28-phone-reference-sync.css";
import "@/styles/fmm-client-v31-home-reference-corrections.css";
import "@/styles/fmm-client-v32-reference-code-home.css";
import "@/styles/fmm-client-v33-featured-dashboard-sync.css";
import "@/styles/fmm-client-v34-upcoming-event-repair.css";
import "@/styles/fmm-client-v35-final-home-design.css";
import "@/styles/fmm-client-v36-home-final-tuning.css";
import "@/styles/fmm-client-v37-desktop-home-category-fix.css";
import "@/styles/fmm-client-v38-final-touchups.css";
import "@/styles/fmm-client-v39-clickthrough-fixes.css";
import "@/styles/fmm-client-v40-clean-home-migration.css";
import "@/styles/fmm-client-v41-home-functional-cleanup.css";
import "@/styles/fmm-client-v42-final-standalone-fixes.css";
import "@/styles/fmm-client-v43-home-desktop-navbar.css";
import "@/styles/fmm-client-v44-etsy-mobile-coins.css";
import "@/styles/fmm-client-v46-final-home-click-visual-fixes.css";
import "@/styles/fmm-client-v47-final-demo-handshake-events.css";
import "@/styles/fmm-client-v49-demo-navigation-chest-final.css";
import "@fontsource/anton/400.css";
import "@fontsource/rajdhani/500.css";
import "@fontsource/rajdhani/600.css";
import "@fontsource/rajdhani/700.css";
import "@/styles/fantasy-mobile-app-exact.css";
import "@/styles/fmm-client-v62-unified-theme-performance.css";
// LAST: single source of truth for the hero banner geometry. Must stay last —
// it exists to outrank the eight earlier sheets that each set their own
// .fmm-app-hero size and cropping with !important.
import "@/styles/fmm-hero-fit-final.css";
// Final, route-scoped source of truth for the complete affiliate journey.
// This intentionally loads after the legacy experience sheets.
import "@/styles/fmm-affiliate-premium-v63.css";
import "@/styles/fmm-player-fight-center-v64.css";
import "@/styles/fmm-full-card-promoter-v70.css";
// Final correction layers for authenticated operations screens. Keep last so
// older shared sheets cannot restore raw/legacy form geometry.
import "@/styles/fmm-admin-desks-v67.css";
import "@/styles/fmm-affiliate-campaign-v68.css";
// Last authenticated layer: finishes remaining Affiliate, Player and legacy
// Back Office surfaces without changing their API or business logic.
import "@/styles/fmm-complete-experience-v72.css";
import "@/styles/fmm-component-rebuild-v73.css";
import "@/styles/fmm-backoffice-command-v74.css";
// Final visual source of truth for the unified account portal and both fight
// operations desks. It deliberately changes presentation only; the connected
// auth, fight-economy and round-scoring handlers remain in their components.
import "@/styles/fmm-login-desks-v75.css";
// Component-level v76 desk correction. This remains last so legacy admin
// sheets cannot reorder the scoring workflow or flatten fight-type controls.
import "@/styles/fmm-operations-desks-v76.css";
import "@/styles/fmm-admin-invites-input-v77.css";
// Final scoring-only reference layer. Must remain after all admin desk sheets.
import "@/styles/fmm-scoring-desk-reference-v78.css";
// Final promoter cash-entry and public FM conversion presentation.
import "@/styles/fmm-promoter-money-v79.css";
// Affiliate-owned roster management, loaded after legacy league styles.
import "@/styles/fmm-affiliate-roster-v80.css";
import Script from "next/script";
import dynamic from "next/dynamic";
import Head from "next/head";
import { Provider } from "react-redux";
import { wrapper } from "../Redux/store"; // Updated for next-redux-wrapper
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "@/Redux/userSlice";
import { setAffiliateUser } from "@/Redux/affiliateSlice";
import { setAdminAuthenticated } from "@/Redux/adminAuthSlice";
import { fetchUser } from "@/Redux/authSlice";
import { fetchAffiliate } from "@/Redux/affiliateAuthSlice";
import { playMusic, stopMusic } from "@/Redux/musicSlice";
import Header from "@/Components/Header/Header";
import SeoHead from "@/Components/SEO/SeoHead";
import { API_BASE_URL } from "@/Utils/swarmApi";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { shouldUseRouteExperienceFrame } from "@/Utils/routeExperience";

const scheduleWhenIdle = (callback, timeout = 2500) => {
  if (typeof window === "undefined") return undefined;

  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback?.(id);
  }

  const id = window.setTimeout(callback, Math.min(timeout, 2500));
  return () => window.clearTimeout(id);
};

const Footer = dynamic(() => import("@/Components/Footer/Footer"), {
  loading: () => null,
});

const FantasyMobileExperience = dynamic(
  () => import("@/Components/MobileApp/FantasyMobileExperience"),
  {
    ssr: false,
    // THIS is what flashed the old header. While the app chunk downloads, this
    // placeholder paints — and it pointed at the OLD banner files
    // (hero-banner-crop-v62 / hero-banner-new) while the real hero renders
    // hero-banner-v2. The swap was visible as a jump to a different image.
    //
    // It now loads the SAME files, at the same 16:9 box, so the placeholder and
    // the real hero are pixel-identical: there is nothing to see change.
    loading: () => (
      <div className="fmm-app-route-loading" aria-label="Loading Fantasy MMAdness">
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet="/images/mobile-home/final-v35/hero-banner-v2-mobile.jpg"
            width={900}
            height={507}
          />
          <img
            src="/images/mobile-home/final-v35/hero-banner-v2.jpg"
            alt="Fantasy MMAdness"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="fmm-app-route-loading-bar" />
      </div>
    ),
  },
);

const AdminHeader = dynamic(() => import("@/Components/Header/AdminHeader"), {
  loading: () => null,
});

const SupportWidget = dynamic(() => import("@/Components/SupportWidget"), {
  ssr: false,
  loading: () => null,
});

const RouteExperienceFrame = dynamic(
  () => import("@/Components/Theme/RouteExperienceFrame"),
  {
    loading: ({ children }) => <>{children}</>,
  },
);

const AUTH_PROFILE_CRITICAL_PREFIXES = [
  "/UserDashboard",
  "/YourFights",
  "/profile",
  "/account-settings",
  "/checkout",
  "/my-fantasy-team",
  "/fight",
  "/AffiliateDashboard",
  "/AffiliateProfile",
  "/AffiliateAccountSettings",
  "/AffiliatePromotion",
  "/administration",
];

const routeMatchesPrefix = (pathname = "", prefixes = []) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

const MOBILE_APP_ROUTE_TABS = {
  // "/" is deliberately NOT here. It used to map to the app, which made _app.js
  // render the phone experience on the homepage — stretched across a laptop, with
  // the real website underneath it. The homepage is the website; the app lives at
  // The authenticated player app starts at the current dashboard route.
  "/UserDashboard": "home",
  "/fights": "contests",
  "/upcomingfights": "contests",
  "/YourFights": "contests",
  "/leaderboard": "leaderboard",
  "/FantasyLeagues": "leagues",
  "/myLeagueRecords": "leagues",
  "/watch-party": "watch",
  "/profile": "profile",
  "/account-settings": "settings",
  "/free-demo": "demo",
  "/mock-game": "demo",
  "/blogs": "blogs",
  "/fights-news": "blogs",
};

const EXACT_MOBILE_QUERY = "(max-width: 767px)";
const FULLSCREEN_PROTOTYPE_ROUTES = new Set([
  "/leaderboard",
  "/FantasyLeagues",
  "/watch-party",
]);
const IMMERSIVE_ROUTES = new Set([
  ...FULLSCREEN_PROTOTYPE_ROUTES,
  "/contact",
  "/checkout",
]);

class SiteErrorBoundary extends React.Component {
  state = { hasError: false, message: '', stack: '' };
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || String(error), stack: error?.stack || '' };
  }
  componentDidCatch(error, info) {
    console.error('Site render crashed:', error, info?.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14, padding: 24, background: '#05080d', color: '#f5f7fb', fontFamily: 'sans-serif', textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Something went wrong loading this page.</div>
          <div style={{ fontSize: 14, opacity: 0.7, maxWidth: 500 }}>Please screenshot the box below and send it over, then try reloading.</div>
          <pre style={{ maxWidth: '90vw', width: 640, textAlign: 'left', whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 8, padding: 14, fontSize: 12, color: '#ffb4b4', maxHeight: 300, overflow: 'auto' }}>{this.state.message}{'\n\n'}{this.state.stack}</pre>
          <button type="button" onClick={() => window.location.reload()} style={{ padding: '10px 20px', borderRadius: 8, border: 'none', background: '#df111b', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App({ Component, ...rest }) {
  const { store, props } = wrapper.useWrappedStore(rest); // Wrapped store for SSR

  const router = useRouter();
  const loadMarketingScripts = !router.pathname.startsWith("/administration");
  const loadAds = loadMarketingScripts &&
    !["/auth", "/login", "/CreateAccount", "/AffiliateCreateAccount", "/affiliate-create-account", "/checkout"].includes(router.pathname);

  return (
    <>
      <SeoHead />
      {loadMarketingScripts && (
        <>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-TP1C9005WD"
            strategy="afterInteractive"
          />

          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              // Load website measurement promptly rather than waiting for browser idle.
              gtag('config', 'G-TP1C9005WD');
              // Preserve the existing Google Ads conversion configuration.
              gtag('config', 'AW-16787825610');
            `}
          </Script>
        </>
      )}

      {loadAds && (
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7572941850845854"
          crossOrigin="anonymous"
          strategy="lazyOnload"
        />
      )}

      <Provider store={store}>
        <SiteErrorBoundary>
          <AppContent>
            <Component {...props.pageProps} />
          </AppContent>
        </SiteErrorBoundary>
      </Provider>
    </>
  );
}

function AppContent({ children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isExactMobile, setIsExactMobile] = useState(false);
  const [affiliatePreview, setAffiliatePreview] = useState(null);

  useEffect(() => {
    setAffiliatePreview(getAffiliatePreview());
  }, [router.pathname]);

  const exitAffiliatePreview = () => {
    window.sessionStorage.removeItem('previewToken');
    window.sessionStorage.removeItem('previewContext');
    const destination = affiliatePreview?.backOffice
      ? `/administration/affiliate-command/${encodeURIComponent(affiliatePreview.id)}`
      : '/owner';
    window.location.replace(destination);
  };
  const isPlaying = useSelector((state) => state.music.isPlaying);
  const seekPosition = useSelector((state) => state.music.seekPosition);
  const howlerRef = useRef(null);
  const { isAdminAuthenticated } = useSelector((state) => state.adminAuth);
  // Preserve explicit campaign source on first arrival for subsequent signup-flow
  // integration. This is browser-side context, not a recorded visit or conversion.
  useEffect(() => {
    if (!router.isReady || typeof window === 'undefined') return;
    const query = new URLSearchParams(window.location.search);
    if (query.get('utm_source') !== 'fan_acquisition') return;
    const allowed = ['utm_source','utm_medium','utm_campaign','utm_content'];
    const attribution = {};
    for (const key of allowed) {
      const value = query.get(key);
      if (value) attribution[key] = value.slice(0, 128);
    }
    attribution.landingPath = window.location.pathname.slice(0, 256);
    attribution.capturedAt = new Date().toISOString();
    try { window.sessionStorage.setItem('fmm_fan_acquisition_attribution', JSON.stringify(attribution)); }
    catch (_error) { /* storage may be disabled; browsing must still work */ }
  }, [router.isReady, router.asPath]);

  const isAdministrationRoute = router.pathname.startsWith("/administration");
  const isAdminLoginRoute = router.pathname === "/administration/login";
  const isHomeExperienceRoute = router.pathname === "/" || router.pathname === "/home" || router.pathname === "/technology";
  const affiliateWorkspaceRoutes = new Set([
    "/AffiliateDashboard",
    "/AffiliateProfile",
    "/AffiliateAccountSettings",
    "/AffiliatePromotion",
    "/affiliate-money",
    "/affiliate-league",
    "/affiliate-guides",
    "/past-promotions",
    "/HowItWorks",
    "/promoter/full-cards",
  ]);
  const isAffiliateWorkspaceRoute = affiliateWorkspaceRoutes.has(router.pathname);
  const affiliateRoutesWithOwnNav = new Set([
    "/AffiliateDashboard",
    "/AffiliateProfile",
    "/AffiliateAccountSettings",
    "/AffiliatePromotion",
    "/affiliate-money",
    "/affiliate-league",
    "/past-promotions",
    "/promoter/full-cards",
  ]);
  const hasAffiliateWorkspaceNav = affiliateRoutesWithOwnNav.has(router.pathname);
  const playerWorkspaceRoutes = new Set([
    "/UserDashboard",
    "/YourFights",
    "/profile",
    "/account-settings",
  ]);
  const isPlayerWorkspaceRoute = playerWorkspaceRoutes.has(router.pathname);
  const standaloneAccountRoutes = new Set([
    "/auth",
    "/login",
    "/CreateAccount",
    "/AffiliateCreateAccount",
    "/affiliate-create-account",
  ]);
  const isStandaloneAccountRoute = standaloneAccountRoutes.has(router.pathname);
  // Administration, affiliate, player, and account routes all have a complete
  // compiled style cascade. Do not append the old public-site styles after the
  // Next.js bundle on these routes: doing so silently restores the legacy UI.
  const hasControlledExperienceCascade = isAdministrationRoute
    || isAffiliateWorkspaceRoute
    || isPlayerWorkspaceRoute
    || isStandaloneAccountRoute;
  const ownsAuthenticatedNavigation = hasAffiliateWorkspaceNav
    || isPlayerWorkspaceRoute
    || isStandaloneAccountRoute;
  const isStandaloneDemoRoute = ["/free-demo", "/mock-game", "/playforfree"].includes(router.pathname);
  const isModernFightDetailRoute = router.pathname === "/fight/[matchId]";
  // Keep the global site header hidden for admin and the standalone demo app.
  // The homepage still needs the normal desktop/laptop navbar, while CSS hides
  // it on phone so the standalone mobile app topbar remains clean.
  // The new homepage (pages/welcome.js, reused by pages/index.js) brings its own
  // nav and footer, so the legacy site chrome must not be layered on top of it.
  const exactMobileTab = MOBILE_APP_ROUTE_TABS[router.pathname] || null;
  const forcePrototypeExperience = Boolean(exactMobileTab);
  const isFounderRoute = ["/founder", "/about"].includes(router.pathname);
  const isModernPublicGuide = router.pathname === '/play' || router.pathname === '/how-to-play' || router.pathname === '/apparel';
  const hideLayout = router.pathname === "/technology" || isModernPublicGuide || isFounderRoute || isAdministrationRoute || isStandaloneDemoRoute
    || router.pathname.startsWith("/score")
    || router.pathname === "/" || router.pathname === "/welcome" || isModernFightDetailRoute || forcePrototypeExperience;
  const hideFooterChrome = isModernPublicGuide || isFounderRoute || isAdministrationRoute || isHomeExperienceRoute || isStandaloneDemoRoute || router.pathname.startsWith("/score") || IMMERSIVE_ROUTES.has(router.pathname);
  const showAdminChrome = isAdministrationRoute && !isAdminLoginRoute;
  const useRouteExperienceFrame = router.pathname !== "/technology" && !isModernPublicGuide && shouldUseRouteExperienceFrame(
    router.pathname,
  );
  // Product routes are one responsive app now: use the approved app shell on
  // both phone and desktop instead of falling back to legacy page bodies.
  // Render the phone shell in the initial HTML for mapped routes. CSS keeps it
  // hidden on desktop, while mobile no longer waits for a post-hydration chunk
  // and media-query state update before the app appears.
  const renderPrototypeExperience = Boolean(exactMobileTab);
  const renderLegacyExperience = !forcePrototypeExperience && (!exactMobileTab || !isExactMobile);
  const mainClassName = isAdministrationRoute
    ? isAdminLoginRoute
      ? "admin-login-main"
      : "admin-experience-main"
    : `site-experience-main${isHomeExperienceRoute ? " is-home-experience-main" : ""}${isStandaloneDemoRoute ? " is-standalone-demo-main" : ""}`;

  useEffect(() => {
    const media = window.matchMedia(EXACT_MOBILE_QUERY);
    const sync = () => setIsExactMobile(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    if (!router.isReady) return undefined;

    let cleanupScroll = () => {};
    const timer = window.setTimeout(() => {
      const header = document.querySelector(".header");
      if (!header) return;

      const handleScroll = () => {
        if (window.scrollY > 0) {
          header.style.backgroundColor = "black";
          return;
        }

        const darkRoutes = [
          "/community-forum",
          "/Sponsors",
          "/guides",
          "/our-fighters",
          "/faqs",
          "/about",
          "/past-fights-records",
          "/fights-rewards",
          "/sponsor-dashboard",
          "/global-leaderboard",
          "/testimonials",
          "/spin-wheel",
          "/calendar-of-fights",
          "/AffiliateDashboard",
          "/AffiliateProfile",
          "/AffiliateAccountSettings",
          "/past-promotions",
          "/past-fights",
          "/fight",
          "/referral-leaderboard",
          "/HowItWorks",
          "/affiliate-league",
          "/fantasy-tips",
          "/FantasyLeagues",
          "/invite",
          "/fighter-performance-tracker",
          "/leaderboard",
          "/mock-game",
          "/free-demo",
          "/UserDashboard",
          "/YourFights",
          "/trashed-fights",
          "/profile",
          "/account-settings",
          "/checkout",
          "/my-fantasy-team",
          "/pro-wrestling",
        ];

        const redRoutes = ["/fights-news"];
        const baseRoute = "/" + router.asPath.split("/")[1];

        if (darkRoutes.includes(baseRoute)) {
          header.style.backgroundColor = "#000000";
        } else if (redRoutes.includes(baseRoute)) {
          header.style.backgroundColor = "#dc1606";
        } else {
          header.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
        }
      };

      handleScroll();
      window.addEventListener("scroll", handleScroll, { passive: true });
      cleanupScroll = () => window.removeEventListener("scroll", handleScroll);
    }, 100);

    return () => {
      window.clearTimeout(timer);
      cleanupScroll();
    };
  }, [router.pathname, router.asPath, router.isReady]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const shouldFetchProfilesImmediately = routeMatchesPrefix(
      router.pathname,
      AUTH_PROFILE_CRITICAL_PREFIXES,
    );
    const cleanupFns = [];
    const runProfileFetch = (callback) => {
      if (shouldFetchProfilesImmediately) {
        callback();
        return undefined;
      }
      return scheduleWhenIdle(callback, 1800);
    };

    // Owner "view as": a read-only preview token in sessionStorage stands in for
    // the account being viewed, so the whole app hydrates as that person. It is
    // never written to localStorage, so it cannot outlive the tab or displace a
    // real login — and the server refuses any non-GET made with it.
    let previewToken = '';
    let previewType = '';
    try {
      previewToken = sessionStorage.getItem('previewToken') || '';
      previewType = JSON.parse(sessionStorage.getItem('previewContext') || '{}')?.type || '';
    } catch (error) { /* ignore */ }

    const userToken = previewToken && previewType !== 'affiliate'
      ? previewToken
      : localStorage.getItem("authToken");
    if (userToken) {
      dispatch(setUser({ token: userToken }));
      const cleanup = runProfileFetch(() => dispatch(fetchUser(userToken)));
      if (cleanup) cleanupFns.push(cleanup);
    }

    const affiliateToken = previewToken && previewType === 'affiliate'
      ? previewToken
      : localStorage.getItem("affiliateAuthToken");
    if (affiliateToken) {
      dispatch(setAffiliateUser({ token: affiliateToken }));
      const cleanup = runProfileFetch(() => dispatch(fetchAffiliate(affiliateToken)));
      if (cleanup) cleanupFns.push(cleanup);
    }

    const adminToken = localStorage.getItem("adminAuthToken");
    if (adminToken) {
      dispatch(setAdminAuthenticated({ token: adminToken }));
    }

    return () => cleanupFns.forEach((cleanup) => cleanup?.());
  }, [dispatch, router.pathname]);

  useEffect(() => {
    if (isPlaying && howlerRef.current) {
      console.log("Seeking to position:", seekPosition);
      howlerRef.current.seek(seekPosition);
    }
  }, [isPlaying, seekPosition]);

  const getOrCreateDeviceId = () => {
    let deviceId =
      typeof window !== "undefined" && localStorage.getItem("deviceId");
    if (!deviceId) {
      deviceId =
        globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("deviceId", deviceId);
    }
    return deviceId;
  };

  useEffect(() => {
    const cleanupIdle = scheduleWhenIdle(() => {
      const deviceId = getOrCreateDeviceId();

      fetch(`${API_BASE_URL}/track-click`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
        keepalive: true,
      }).catch((err) => console.error("Error tracking page view:", err));
    }, 4000);

    return () => cleanupIdle?.();
  }, []);

  const handleTogglePlayPause = () => {
    if (isPlaying) {
      const currentSeek = howlerRef.current?.seek() || 0;
      console.log("Stopping music. Current seek position:", currentSeek);
      dispatch(stopMusic(currentSeek));
    } else {
      console.log("Playing music from position:", seekPosition);
      dispatch(playMusic());
    }
  };

  return (
    <>
      <Head>
        {/* Legacy-only stylesheets: 570 KB that styles website pages the app
            never renders. Verified class-scoped (no body/html/:root/@font-face),
            so the app cannot depend on them. Originals kept in
            src/styles/_backup-legacy-css/ — to revert, move a file back and
            re-add its import above. */}
        {renderLegacyExperience && (
          <>
            <link rel="stylesheet" href="/legacy-css/featured-fight-stage-final.css" />
            <link rel="stylesheet" href="/legacy-css/pro-wrestling.css" />
            <link rel="stylesheet" href="/legacy-css/experience-theme.css" />
            <link rel="stylesheet" href="/legacy-css/affiliate-experience-final.css" />
            {/* Legacy halves of the four split sheets — 492 KB the app route no
                longer parses. Ordered as they were bundled, so the cascade
                between them is preserved. */}
            <link rel="stylesheet" href="/legacy-css/globals.css" />
            <link rel="stylesheet" href="/legacy-css/frontend-final.css" />
            <link rel="stylesheet" href="/legacy-css/new-theme.css" />
            <link rel="stylesheet" href="/legacy-css/client-feedback-final.css" />
          </>
        )}

        {/* Start the banner download in the document head rather than waiting for
            the placeholder to render. Both sizes are declared with the same media
            queries the <picture> uses, so the browser fetches exactly one. */}
        <link
          rel="preload"
          as="image"
          href="/images/mobile-home/final-v35/hero-banner-v2-mobile.jpg"
          media="(max-width: 767px)"
          fetchpriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/mobile-home/final-v35/hero-banner-v2.jpg"
          media="(min-width: 768px)"
          fetchpriority="high"
        />
      </Head>

      <style jsx global>{`
        /* Phone: the app owns the whole viewport, exactly as before. */
        .fmm-app-desktop-shell { width: 100%; }

        @media (min-width: 768px) {
          /* Desktop: stop stretching a phone layout across a monitor. The app
             sits in a fixed phone-width column on a branded backdrop, so every
             internal layout gets the width it was designed for. */
          .fmm-app-desktop-shell {
            min-height: 100vh;
            background:
              radial-gradient(900px 520px at 50% -8%, rgba(242,181,68,.10), transparent 62%),
              #05060a;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            padding: 0;
          }
          .fmm-app-desktop-column {
            width: 100%;
            max-width: 460px;
            min-height: 100vh;
            background: #05060a;
            border-left: 1px solid rgba(255,255,255,.09);
            border-right: 1px solid rgba(255,255,255,.09);
            box-shadow: 0 0 70px rgba(0,0,0,.65);
            position: relative;
          }
          /* The feedback button is position:fixed, which is correct — it must
             stay pinned to the viewport while the app scrolls. Only its
             horizontal anchor is wrong on desktop: right:12 puts it against the
             monitor edge instead of the column. Pull it to the column's right
             edge (half the 460px column, less the 12px inset) and leave the
             vertical pinning alone. Deliberately scoped to this one element —
             a blanket [style*="fixed"] rule would silently change behaviour for
             any element that ever uses fixed positioning. */
          .fmm-feedback-fab { right: calc(50% - 218px) !important; }
        }
      `}</style>

      <div style={{ position: "fixed", inset: 0, zIndex: 2147483647, pointerEvents: "none" }}>
        <ToastContainer position="top-center" autoClose={3500} style={{ pointerEvents: "auto" }} />
      </div>

      {/* Never show the legacy site header while the app is rendering — it has
          its own topbar. This used to key off isExactMobile, so viewing the app
          at anything wider than the phone breakpoint (a laptop, a resized
          window) stacked the old site header above the app's real one. */}
      {!hideLayout && !renderPrototypeExperience && !ownsAuthenticatedNavigation && <Header />}
      {renderLegacyExperience && showAdminChrome && <AdminHeader />}
      {!isAdminLoginRoute && <SupportWidget />}
      {renderPrototypeExperience && (
        <div className="fmm-app-desktop-shell">
          <div className="fmm-app-desktop-column">
            <FantasyMobileExperience initialTab={exactMobileTab} forceRender={forcePrototypeExperience} />
          </div>
        </div>
      )}

      {renderLegacyExperience && affiliatePreview && (
        <div role="status" style={{ padding: '12px 20px', color: '#fff', background: '#28201a' }}>
          <strong>Viewing {affiliatePreview.name}’s affiliate workspace</strong>
          {' · Read-only walkthrough '}
          <button type="button" onClick={exitAffiliatePreview}>{affiliatePreview.backOffice ? 'Return to owner fight controls' : 'Exit walkthrough'}</button>
        </div>
      )}
      {renderLegacyExperience && <main className={mainClassName}>
        {useRouteExperienceFrame ? (
          <RouteExperienceFrame pathname={router.pathname}>
            {children}
          </RouteExperienceFrame>
        ) : (
          children
        )}
      </main>}
      {renderLegacyExperience && !hideFooterChrome && <Footer />}
    </>
  );
}

export default App;
