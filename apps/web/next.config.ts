import type { NextConfig } from 'next';

/**
 * Server-only. Where the Express backend lives. Clients never see it: every browser, WebView
 * and native request goes to this app's own `/api/*`, which is forwarded here (ARCHITECTURE §1).
 * TODO(deploy): set BACKEND_URL in the web host's environment.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:4000';

/** On Vercel with no backend set, the app opens without sign-in and saves in the browser. */
const DEVICE_ONLY =
  process.env.NEXT_PUBLIC_DEVICE_ONLY ??
  (process.env.VERCEL && !process.env.BACKEND_URL ? '1' : '');

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_DEVICE_ONLY: DEVICE_ONLY },
  reactStrictMode: true,
  poweredByHeader: false,
  // Its badge sits on the Home tab and the account button. Errors still show.
  devIndicators: false,

  async rewrites() {
    if (DEVICE_ONLY === '1') return [];
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          // In dev only, the device wall (tools/devices, port 3100) may show the app in phone frames.
          process.env.NODE_ENV === 'production'
            ? { key: 'X-Frame-Options', value: 'DENY' }
            : { key: 'Content-Security-Policy', value: "frame-ancestors 'self' http://localhost:3100" },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
