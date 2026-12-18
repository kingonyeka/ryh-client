import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Camera and microphone stay allowed on our own origin for video consultations.
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=()' },
];

/**
 * Paths in the API's emails that this app names differently, or hasn't built yet (checked against
 * ryh-api's comms catalogue, 2026-12-15). Temporary redirects: delete a line once its page exists.
 */
const emailLinks = [
  ['/auth/login', '/login'],
  ['/auth/forgot-password', '/forgot-password'],
  ['/settings', '/profile/security'],
  ['/orders', '/profile/payments'],
  ['/start', '/book'],
  ['/coaching/join', '/enroll/cohort'],
  ['/coaching/schedule', '/calendar'],
  ['/coaching/classes/:id', '/calendar'],
  ['/coaching/assignments/:week', '/home'],
  // Single videos have no page yet: courses only for now (user).
  ['/videos/:slug', '/learn'],
  ['/certificates/:id', '/home'],
  ['/consultations/:id/waiting-room', '/consultations/:id/visit'],
] as const;

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // WebP only: AVIF is a little smaller but many times slower to encode, and the host's small
    // CPU encodes each size on its first request (user: pictures loaded slowly online).
    formats: ['image/webp'],
    // Next's widths without 3840: our largest sources are 2400px wide, so a 3840 copy only costs
    // encoding time.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560],
    // Optimised images are kept for 30 days (photos change with a new file name).
    minimumCacheTTL: 2_592_000,
    remotePatterns: [
      // Profile photos (`avatarUrl` from the identity API).
      { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
      // Course pictures from Vimeo (`thumbnailUrl`); other hosts get our own photos.
      { protocol: 'https', hostname: 'i.vimeocdn.com', pathname: '/**' },
    ],
  },
  async redirects() {
    return emailLinks.map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
