import type { NextConfig } from 'next';

/**
 * Server-only. Where the Express backend lives. Clients never see it: every browser, WebView
 * and native request goes to this app's own `/api/*`, which is forwarded here (ARCHITECTURE §1).
 * TODO(deploy): set BACKEND_URL in the web host's environment.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Its badge sits on the Home tab and the account button. Errors still show.
  devIndicators: false,

  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
