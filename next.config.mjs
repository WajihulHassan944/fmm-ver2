/** @type {import('next').NextConfig} */
// FM INSTANT PLAY: only the private preview of the fm-instant-play branch turns itself on. This is the launch version: promoted to the live site, position 6 is on. NEXT_PUBLIC_INSTANT_PLAY=off switches it off.
if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'fm-instant-play') {
  process.env.NEXT_PUBLIC_INSTANT_PLAY ||= 'on';
  process.env.NEXT_PUBLIC_API_BASE_URL ||= 'https://fantasymmadness-game-server-three-taupe.vercel.app';
}

// PRIVATE GUEST PREVIEW. This branch is for evaluation only: even if promoted by mistake, position 6 and every game address stay off on the live site.
if (process.env.VERCEL_ENV === 'production') process.env.NEXT_PUBLIC_INSTANT_PLAY = 'off';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL && !/localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(process.env.NEXT_PUBLIC_SITE_URL)
      ? process.env.NEXT_PUBLIC_SITE_URL
      : 'https://www.fantasymmadness.com',
  },

  webpack: (config) => {
    config.ignoreWarnings = [/Failed to parse source map/];
    return config;
  },

  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn-icons-png.flaticon.com',
      },
      {
        protocol: 'https',
        hostname: 'fantasymmadness-game-server-three.vercel.app',
      },
    ],
  },

  // FM INSTANT PLAY. The one switch is NEXT_PUBLIC_INSTANT_PLAY. Anything but "on" sends every game address home.
  async redirects() {
    return process.env.NEXT_PUBLIC_INSTANT_PLAY === 'on' ? [] : [
      { source: '/instant-play', destination: '/', permanent: false },
      { source: '/instant-play/:path*', destination: '/', permanent: false },
    ];
  },
  async rewrites() {
    return process.env.NEXT_PUBLIC_INSTANT_PLAY !== 'on' ? [] : [
      { source: '/instant-play', destination: '/instant-play/index.html' },
      { source: '/instant-play/owner', destination: '/instant-play/owner.html' },
    ];
  },

  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/Fonts/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
    ];
  },
};

export default nextConfig;
