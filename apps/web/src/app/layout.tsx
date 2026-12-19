import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { APP_CONFIG } from '@evidence/config';
import '@fontsource-variable/figtree';
import '@fontsource-variable/caveat';
import '@/styles/index.css';

export const metadata: Metadata = {
  title: APP_CONFIG.name,
  description: 'Proof of the good things — for the days you forget.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: APP_CONFIG.name },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f7f6f2',
};

/** Night before the first paint, so opening the app in the dark never flashes white. */
const THEME = `try{var a=JSON.parse(localStorage.getItem('evidence.settings.v2')||'{}').appearance||'system';
if(a==='dark'||(a==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='night'}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Browser extensions (Grammarly, ColorZilla…) add attributes to <body> before React loads. */}
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        {children}
      </body>
    </html>
  );
}
