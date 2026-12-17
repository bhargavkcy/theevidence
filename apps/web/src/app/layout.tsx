import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { APP_CONFIG, COLORS } from '@evidence/config';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/figtree';
import '@fontsource-variable/caveat';
import '@/styles/index.css';

export const metadata: Metadata = {
  title: APP_CONFIG.name,
  description: 'Proof of the good things — for the days you forget.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/icon.svg' },
  appleWebApp: { capable: true, title: APP_CONFIG.name },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: COLORS.light.canvas },
    { media: '(prefers-color-scheme: dark)', color: COLORS.dark.canvas },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
