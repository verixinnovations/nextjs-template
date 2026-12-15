import { Geist, Geist_Mono } from 'next/font/google';
import type { Metadata, Viewport } from 'next';

import { SEO_CONSTANTS } from '@/constants/seo.constants';
import { buildMetadata } from '@/lib/utils/seo.utils';

import Providers from './providers';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = buildMetadata();

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#4f46e5',
};

/**
 * Applies the saved theme before first paint.
 *
 * HeroUI's `useTheme` writes `.light` / `.dark` in a layout effect, which runs
 * after hydration — leaving a flash of the wrong theme on every load. This
 * script runs during the HTML parse and sets the same class HeroUI expects.
 * Keep the storage key and class names in sync with `@heroui/react`.
 */
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('heroui-theme') || 'system';
    var resolved =
      stored === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : stored;
    var el = document.documentElement;
    el.classList.remove('light', 'dark');
    el.classList.add(resolved);
    el.setAttribute('data-theme', resolved);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={SEO_CONSTANTS.DEFAULT_LANGUAGE}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
