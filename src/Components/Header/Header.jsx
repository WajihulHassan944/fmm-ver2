import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../Redux/authSlice';
import { logoutAffiliate } from '../../Redux/affiliateAuthSlice';
import Link from 'next/link';
import OptimizedImage from '@/Components/Common/OptimizedImage';
import { FMCoin } from '@/Components/Common/FMCoin';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { userHeaders } from '@/Utils/authFetch';
import { FaBars, FaBell, FaBullseye, FaCalendarAlt, FaChartLine, FaChevronDown, FaCrown, FaComments, FaCog, FaEllipsisH, FaFire, FaFistRaised, FaGift, FaHandshake, FaHome, FaMedal, FaNewspaper, FaQuestionCircle, FaPlus, FaSignOutAlt, FaTimes, FaTrophy, FaUserCircle, FaUsers, FaVideo } from 'react-icons/fa';
import { FMCoin as FaCoins } from '@/Components/Common/FMCoin';

const LOGO_URL = '/images/brand/fantasy-mmadness-main-logo-v23.jpg';
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://fantasymmadness-game-server-three.vercel.app';

const fightLinks = [
  { label: 'Upcoming Fights', href: '/upcomingfights', icon: FaFire },
  { label: 'Past Fights', href: '/past-fights', icon: FaMedal },
  { label: 'Fight Calendar', href: '/calendar-of-fights', icon: FaCalendarAlt },
  { label: 'Fight Blogs', href: '/blogs', icon: FaNewspaper },
  { label: 'Fight News', href: '/fights-news', icon: FaNewspaper },
  { label: 'Our Fighters', href: '/our-fighters', icon: FaUsers },
  { label: 'Past Fight Videos', href: '/past-fights-records', icon: FaVideo },
  { label: 'Fighter Tracker', href: '/fighter-performance-tracker', icon: FaChartLine },
  { label: 'Pro Wrestling', href: '/pro-wrestling', icon: FaCrown },
];

const contestLinks = [
  { label: 'Active Contests', href: '/upcomingfights', icon: FaBullseye },
  { label: 'Fantasy Leagues', href: '/FantasyLeagues', icon: FaTrophy },
  { label: 'Play For Free', href: '/free-demo', icon: FaCoins },
  { label: 'Rewards', href: '/fights-rewards', icon: FaMedal },
  { label: 'Pro Wrestling Contests', href: '/pro-wrestling', icon: FaCrown },
];

const companyLinks = [
  { label: 'Community', href: '/community-forum', icon: FaComments },
  { label: 'Sponsors', href: '/Sponsors', icon: FaHandshake },
  { label: 'Testimonials', href: '/testimonials', icon: FaTrophy },
  { label: 'Contact', href: '/contact', icon: FaQuestionCircle },
  { label: 'FAQs', href: '/faqs', icon: FaQuestionCircle },
];

const publicNav = [
    { label: 'HITAI / AI SCORING', href: '/technology', icon: FaChartLine },
  { label: 'Fights', href: '/upcomingfights', icon: FaFistRaised },
  { label: 'Make Predictions', href: '/play', icon: FaBullseye },
  { label: 'Leaderboard', href: '/leaderboard', icon: FaTrophy },
  { label: 'How To Play', href: '/how-to-play', icon: FaQuestionCircle },
  { label: 'FM COINS', href: '/fights-rewards', icon: FaCoins },
  { label: 'Founder', href: '/founder', icon: FaCrown },
  { label: 'Affiliates', href: '/affiliate-create-account', icon: FaUsers },
];

const playerNav = [
  {
    label: 'Fights',
    href: '/upcomingfights',
    icon: FaFistRaised,
    children: [
      { label: 'Upcoming Fights', href: '/upcomingfights', icon: FaFire },
      { label: 'Your Fights', href: '/YourFights', icon: FaBullseye },
      { label: 'Past Fights', href: '/past-fights', icon: FaMedal },
      { label: 'Fight Calendar', href: '/calendar-of-fights', icon: FaCalendarAlt },
    ],
  },
  { label: 'Contests', href: '/YourFights', icon: FaBullseye },
  { label: 'Pro Wrestling', href: '/pro-wrestling', icon: FaCrown },
  { label: 'Leaderboard', href: '/leaderboard', icon: FaTrophy },
  { label: 'FM COINS', href: '/fights-rewards', icon: FaCoins },
  { label: 'Community', href: '/community-forum', icon: FaComments },
  {
    label: 'More',
    href: '#',
    icon: FaEllipsisH,
    children: [
      { label: 'Dashboard', href: '/UserDashboard', icon: FaHome },
      { label: 'Leagues', href: '/myLeagueRecords', icon: FaTrophy },
      { label: 'Profile', href: '/profile', icon: FaUserCircle },
      { label: 'Account Settings', href: '/account-settings', icon: FaCog },
      { label: 'Fantasy Chatroom', href: '/fantasy-chatroom', icon: FaComments },
    ],
  },
];

const affiliateNav = [
  { label: 'Dashboard', href: '/AffiliateDashboard', icon: FaHome },
  { label: 'Earnings', href: '/affiliate-money', icon: FaCoins },
  { label: 'Pro Wrestling', href: '/pro-wrestling', icon: FaCrown },
  { label: 'How It Works', href: '/how-to-play', icon: FaQuestionCircle },
  { label: 'League', href: '/affiliate-league', icon: FaTrophy },
  { label: 'Promotions', href: '/past-promotions', icon: FaMedal },
  { label: 'Guides', href: '/affiliate-guides', icon: FaNewspaper },
  {
    label: 'More',
    href: '#',
    icon: FaEllipsisH,
    children: [
      { label: 'Profile', href: '/AffiliateProfile', icon: FaUserCircle },
      { label: 'Account Settings', href: '/AffiliateAccountSettings', icon: FaCog },
      { label: 'Insights', href: '/AffiliatePromotion', icon: FaChartLine },
      { label: 'Chat', href: '/fantasy-chatroom', icon: FaComments },
    ],
  },
];

const sponsorNav = [
  { label: 'Dashboard', href: '/sponsor-dashboard', icon: FaHome },
  { label: 'Sponsors', href: '/Sponsors', icon: FaHandshake },
  { label: 'Community', href: '/community-forum', icon: FaComments },
  { label: 'Leaderboard', href: '/leaderboard', icon: FaTrophy },
  { label: 'Contact', href: '/contact', icon: FaQuestionCircle },
];

const flattenNav = (items) => items.flatMap((item) => (item.children?.length ? item.children : item));

const Header = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const pathname = router?.pathname || '';
  const asPath = router?.asPath || pathname;
  const isHomeRoute = pathname === '/' || pathname === '/home';
  const auth = useSelector((state) => state.auth);
  const affiliateAuth = useSelector((state) => state.affiliateAuth);
  const affiliate = affiliateAuth?.userAffiliate;
  const user = auth?.user;
  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const isAuthenticatedAffiliate = Boolean(affiliateAuth?.isAuthenticatedAffiliate);
  const [authStatusSponsor, setAuthStatusSponsor] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [playerNotifications, setPlayerNotifications] = useState([]);
  const [notificationUnread, setNotificationUnread] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setAuthStatusSponsor(localStorage.getItem('isSponsorAuthenticated') === 'true');
    }
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
    setMobileOpen(false);
    setNotificationOpen(false);
  }, [asPath]);

  useEffect(() => {
    if (!isAuthenticated) {
      setPlayerNotifications([]);
      setNotificationUnread(0);
      return undefined;
    }

    let cancelled = false;
    const loadNotifications = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/users/me/notifications`, {
          headers: userHeaders(),
          cache: 'no-store',
        });
        if (!response.ok) return;
        const payload = await response.json();
        if (cancelled) return;
        setPlayerNotifications(Array.isArray(payload?.notifications) ? payload.notifications : []);
        setNotificationUnread(Number(payload?.unread) || 0);
      } catch (_error) {
        // Keep the header usable during a temporary API interruption.
      }
    };

    loadNotifications();
    const timer = window.setInterval(loadNotifications, 30000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadNotifications();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [isAuthenticated]);

  const openPlayerNotifications = async () => {
    setNotificationOpen((current) => !current);
    if (!notificationUnread) return;
    setNotificationUnread(0);
    setPlayerNotifications((current) => current.map((item) => ({ ...item, unread: false })));
    try {
      await fetch(`${API_BASE}/api/users/me/notifications/read`, {
        method: 'POST',
        headers: userHeaders(),
      });
    } catch (_error) {
      // The feed remains visible; it can retry on the next open.
    }
  };

  const isActive = (href) => {
    if (!href || href === '#') return false;
    return asPath === href || asPath.startsWith(`${href}/`);
  };

  const userInitial = useMemo(() => {
    const displayName = user?.username || user?.firstName || user?.name || affiliate?.firstName || affiliate?.username || 'F';
    return displayName.charAt(0).toUpperCase();
  }, [affiliate?.firstName, affiliate?.username, user?.firstName, user?.name, user?.username]);

  const homeMobileWalletTokens = useMemo(() => {
    const values = [user?.tokens, user?.walletTokens, user?.wallet?.balance];
    for (const value of values) {
      const normalized = typeof value === 'string' ? value.replaceAll(',', '').trim() : value;
      const parsed = Number(normalized);
      if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
    }
    return 2450;
  }, [user?.tokens, user?.walletTokens, user?.wallet?.balance]);

  const currentNav = useMemo(() => {
    if (isAuthenticatedAffiliate) return affiliateNav;
    if (authStatusSponsor) return sponsorNav;
    if (isAuthenticated) return playerNav;
    return publicNav;
  }, [authStatusSponsor, isAuthenticated, isAuthenticatedAffiliate]);

  const dashboardHomeHref = useMemo(() => {
    if (isAuthenticatedAffiliate) return '/AffiliateDashboard';
    if (authStatusSponsor) return '/sponsor-dashboard';
    if (isAuthenticated) return '/UserDashboard';
    return '/';
  }, [authStatusSponsor, isAuthenticated, isAuthenticatedAffiliate]);

  const mobileAccountHref = useMemo(() => {
    if (isAuthenticatedAffiliate) return '/AffiliateProfile';
    if (authStatusSponsor) return '/sponsor-dashboard';
    if (isAuthenticated) return '/profile';
    return '/auth?mode=signup&role=player';
  }, [authStatusSponsor, isAuthenticated, isAuthenticatedAffiliate]);

  const mobileAccountLabel = isAuthenticated || isAuthenticatedAffiliate || authStatusSponsor
    ? 'Open account'
    : 'Create account';

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Successfully logged out 👋');
    router.push('/');
  };

  const handleLogoutAffiliate = () => {
    dispatch(logoutAffiliate());
    toast.success('Successfully logged out 👋');
    router.push('/');
  };

  const handleLogoutSponsor = () => {
    if (typeof window !== 'undefined') {
      // The token is the credential — clearing the display flag alone left a
      // usable sponsor session on the device after "sign out".
      localStorage.removeItem('sponsorAuthToken');
      localStorage.removeItem('isSponsorAuthenticated');
      localStorage.removeItem('sponsorData');
    }
    setAuthStatusSponsor(false);
    toast.success('Successfully logged out 👋');
    router.push('/');
  };

  const renderIcon = (Icon) => (Icon ? <Icon aria-hidden="true" /> : null);

  const renderNavItem = (item) => {
    const Icon = item.icon;

    if (item.children?.length) {
      const dropdownOpen = activeDropdown === item.label;
      const childActive = item.children.some((child) => isActive(child.href));

      return (
        <div className="theme-nav-dropdown" key={item.label} onMouseLeave={() => setActiveDropdown(null)}>
          <button
            type="button"
            className={`theme-nav-button ${dropdownOpen || childActive ? 'is-open' : ''}`}
            onClick={() => setActiveDropdown((current) => (current === item.label ? null : item.label))}
            onMouseEnter={() => setActiveDropdown(item.label)}
          >
            {renderIcon(Icon)}
            <span>{item.label}</span>
            <FaChevronDown className="theme-chevron" aria-hidden="true" />
          </button>
          {dropdownOpen && (
            <div className="theme-nav-menu">
              {item.children.map((child) => {
                const ChildIcon = child.icon;
                return (
                  <Link key={`${item.label}-${child.href}-${child.label}`} href={child.href} className={isActive(child.href) ? 'is-active' : ''}>
                    {renderIcon(ChildIcon)}
                    <span>{child.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link key={item.href} href={item.href} className={`theme-nav-link ${isActive(item.href) ? 'is-open' : ''}`}>
        {renderIcon(Icon)}
        <span>{item.label}</span>
      </Link>
    );
  };

  const renderAuthActions = () => {
    if (isAuthenticatedAffiliate) {
      return (
        <>
          <div className="theme-user-chip">
            {affiliate?.profileUrl ? <OptimizedImage src={affiliate.profileUrl} alt="Affiliate profile" width={36} height={36} sizes="36px" /> : <span>{userInitial}</span>}
            <strong>{affiliate?.firstName || 'Affiliate'}</strong>
          </div>
          <button type="button" className="theme-btn theme-btn-secondary theme-logout-btn" onClick={handleLogoutAffiliate}>
            <FaSignOutAlt aria-hidden="true" /> Logout
          </button>
        </>
      );
    }

    if (authStatusSponsor) {
      return (
        <>
          <div className="theme-user-chip"><span>S</span><strong>Sponsor</strong></div>
          <button type="button" className="theme-btn theme-btn-secondary theme-logout-btn" onClick={handleLogoutSponsor}>
            <FaSignOutAlt aria-hidden="true" /> Logout
          </button>
        </>
      );
    }

    if (isAuthenticated) {
      return (
        <>
          <div className="theme-user-chip"><span>{userInitial}</span><strong>{user?.username || user?.firstName || 'Player'}</strong></div>
          <button type="button" className="theme-btn theme-btn-secondary theme-logout-btn" onClick={handleLogout}>
            <FaSignOutAlt aria-hidden="true" /> Logout
          </button>
        </>
      );
    }

    return (
      <>
        <Link href="/auth" className="theme-btn theme-btn-secondary">Login</Link>
        <Link href="/auth?mode=signup&role=player" className="theme-btn theme-btn-primary">Sign Up Free</Link>
      </>
    );
  };

  const mobileLinks = [
    { label: 'HITAI / AI SCORING', href: '/technology', icon: FaChartLine },
    { label: 'Contests', href: '/upcomingfights', icon: FaTrophy },
    { label: 'Make Predictions', href: '/play', icon: FaBullseye },
    { label: 'Leaderboard', href: '/leaderboard', icon: FaCrown },
    { label: 'Leagues', href: '/FantasyLeagues', icon: FaTrophy },
    { label: 'Apparel', href: '/apparel', icon: FaGift },
    { label: 'Fight News', href: '/fights-news', icon: FaNewspaper },
    { label: 'Founder', href: '/founder', icon: FaCrown },
    { label: 'Affiliates', href: '/affiliate-create-account', icon: FaUsers },
    { label: 'Profile', href: mobileAccountHref, icon: FaUserCircle },
  ];

  return (
    <header className={`header theme-header fmm-refreshed-nav ${isHomeRoute ? 'is-home-route' : ''}`}>
      {isHomeRoute && (
        <div className="theme-home-mobile-chrome">
          <button
            type="button"
            className="theme-mobile-toggle theme-home-mobile-hamburger"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((current) => !current)}
          >
            {mobileOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>

          <Link
            href="/fights-rewards"
            className="theme-home-mobile-wallet"
            aria-label={`FM COINS balance: ${homeMobileWalletTokens.toLocaleString()}`}
          >
            <FMCoin size="md" motion="shine" />
            <strong>{homeMobileWalletTokens.toLocaleString()}</strong>
            <span className="theme-home-mobile-wallet-plus" aria-hidden="true">
              <FaPlus />
            </span>
          </Link>

          {isAuthenticated ? (
            <button
              type="button"
              className="theme-home-mobile-notifications"
              aria-label={notificationUnread ? `${notificationUnread} unread notifications` : 'Notifications'}
              aria-expanded={notificationOpen}
              onClick={openPlayerNotifications}
            >
              <FaBell aria-hidden="true" />
              {notificationUnread > 0 && (
                <span className="theme-home-mobile-badge" aria-hidden="true">{Math.min(notificationUnread, 99)}</span>
              )}
            </button>
          ) : (
            <Link href={mobileAccountHref} className="theme-home-mobile-notifications" aria-label={mobileAccountLabel}>
              <FaBell aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      {notificationOpen && isAuthenticated && (
        <aside
          className="theme-player-notification-panel"
          aria-label="Player notifications"
          style={{ position: 'absolute', right: 12, top: 64, zIndex: 1000, width: 'min(92vw, 380px)', maxHeight: '70vh', overflowY: 'auto', padding: 14, borderRadius: 14, background: '#111827', color: '#fff', boxShadow: '0 18px 48px rgba(0,0,0,.45)' }}
        >
          <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
            <strong>Notifications</strong>
            <button type="button" onClick={() => setNotificationOpen(false)} aria-label="Close notifications" style={{ color: '#fff', background: 'transparent', border: 0 }}><FaTimes /></button>
          </header>
          {playerNotifications.length ? playerNotifications.slice(0, 20).map((item) => (
            <Link
              key={item.id}
              href={item.gameMode === 'PRO_WRESTLING' && item.fightId ? `/pro-wrestling/matches/${encodeURIComponent(item.fightId)}` : item.fightId ? `/upcomingfights?fight=${encodeURIComponent(item.fightId)}` : '/UserDashboard'}
              style={{ display: 'block', padding: '10px 8px', marginBottom: 6, borderRadius: 8, color: '#fff', textDecoration: 'none', background: item.unread ? 'rgba(242,181,68,.18)' : 'rgba(255,255,255,.06)' }}
            >
              <strong style={{ display: 'block' }}>{item.title || 'Fantasy MMAdness update'}</strong>
              {item.body && <small style={{ color: '#d1d5db' }}>{item.body}</small>}
            </Link>
          )) : <p style={{ margin: 0, color: '#d1d5db' }}>No new notifications yet.</p>}
        </aside>
      )}

      <Link href={dashboardHomeHref} className="theme-brand" aria-label="Fantasy MMAdness home">
        <img
          className="theme-brand-logo theme-brand-logo-default"
          src={LOGO_URL}
          alt="Fantasy MMAdness"
          width="188"
          height="188"
          loading="eager"
          decoding="async"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/images/fmm-experience/fantasy-mmadness-logo.webp';
          }}
        />
        <span className="theme-mobile-wordmark" aria-hidden="true">
          <b>Fantasy</b>
          <strong>MMAdness</strong>
        </span>
      </Link>

      <style jsx global>{`
        .fmm-refreshed-nav .theme-nav { gap: clamp(5px, .75vw, 14px); }
        .fmm-refreshed-nav .theme-nav-link { font-weight:800; letter-spacing:.035em; text-transform:uppercase; border-radius:10px; transition:background .18s ease,color .18s ease; }
        .fmm-refreshed-nav .theme-nav-link:hover,.fmm-refreshed-nav .theme-nav-link.is-open { background:rgba(235,42,54,.15); color:#fff; }
        .fmm-refreshed-nav .theme-nav-link[href="/play"] { background:#df2634; color:#fff; padding:12px 14px; box-shadow:0 4px 20px rgba(223,38,52,.25); }
        .fmm-refreshed-nav .theme-nav-link[href="/technology"], .fmm-refreshed-nav .theme-mobile-menu a[href="/technology"] { background:#df2634 !important; color:#fff !important; border-radius:8px; }
        .fmm-refreshed-nav .theme-nav-link[href="/play"]:hover { background:#ff3443; }
        @media(max-width:1200px) { .fmm-refreshed-nav .theme-nav-link { font-size:11px; padding:9px 6px; } }
      `}</style>
      <nav className="theme-nav" aria-label="Primary navigation">
        {currentNav.map(renderNavItem)}
      </nav>

      <div className="theme-header-actions">
        <Link
          href={mobileAccountHref}
          className="theme-mobile-signup-icon"
          aria-label={mobileAccountLabel}
        >
          <FaUserCircle aria-hidden="true" />
        </Link>
        {renderAuthActions()}
        <button
          type="button"
          className="theme-mobile-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((current) => !current)}
        >
          {mobileOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="theme-mobile-menu">
          <Link href="/"><FaHome aria-hidden="true" /> Home</Link>
          {mobileLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={`mobile-${item.href}-${item.label}`} href={item.href} className={isActive(item.href) ? 'is-active' : ''}>
                {renderIcon(Icon)}
                <span>{item.label}</span>
              </Link>
            );
          })}
          {!isAuthenticated && !isAuthenticatedAffiliate && !authStatusSponsor && (
            <div className="theme-mobile-auth">
              <Link href="/auth">Login</Link>
              <Link href="/auth?mode=signup&role=player">Sign Up Free</Link>
            </div>
          )}
          {isAuthenticated && <button type="button" onClick={handleLogout}>Logout</button>}
          {isAuthenticatedAffiliate && <button type="button" onClick={handleLogoutAffiliate}>Logout</button>}
          {authStatusSponsor && <button type="button" onClick={handleLogoutSponsor}>Logout</button>}
        </div>
      )}
    </header>
  );
};

export default Header;
