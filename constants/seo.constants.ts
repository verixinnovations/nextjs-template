import { APP_CONSTANTS } from '@/constants/constant';
import { ENV } from '@/lib/utils/env.utils';

/** A site-relative route with its sitemap hints. */
export type SeoRoute = {
  path: string;
  changeFrequency?:
    'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
};

/**
 * Configurable SEO defaults.
 *
 * Everything search-engine related is declared here and read by:
 *   - lib/utils/seo.utils.ts  → buildMetadata() for <head> tags
 *   - app/robots.ts           → robots.txt
 *   - app/sitemap.ts          → sitemap.xml
 *
 * Rebrand or retarget a deployment by editing this file and .env.local only.
 */
export const SEO_CONSTANTS = {
  /** Canonical origin. No trailing slash. Falls back to localhost in dev. */
  SITE_URL: ENV.SITE_URL ?? 'http://localhost:3000',

  /** Used when a page does not pass its own title. */
  SITE_NAME: APP_CONSTANTS.APP_NAME,

  /** `%s | <Site>` — appended to per-page titles. */
  TITLE_TEMPLATE: `%s | ${APP_CONSTANTS.APP_NAME}`,

  DEFAULT_DESCRIPTION: `${APP_CONSTANTS.APP_NAME} — a Next.js web application.`,

  /** Language and locale for `<html lang>` and `openGraph.locale`. */
  DEFAULT_LOCALE: 'en',
  DEFAULT_LANGUAGE: 'en',

  /** Social card defaults. Empty strings are omitted from the output. */
  TWITTER_HANDLE: '',
  TWITTER_CARD: 'summary_large_image' as const,

  /** Relative path to the default OG image, served from `public/`. */
  DEFAULT_OG_IMAGE: '/opengraph-image',

  /** Routes included in sitemap.xml. */
  SITEMAP_ROUTES: [
    { path: '', changeFrequency: 'yearly', priority: 1 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  ] satisfies SeoRoute[],

  /** Crawler rules for robots.txt. */
  ROBOTS: {
    ALLOW: '/',
    DISALLOW: ['/api/', '/(auth)/'] as string[],
  },

  /** Set false to noindex the whole site — use on staging/preview deploys. */
  INDEXABLE: ENV.APP_ENV !== 'preview',
} as const;

/** Absolute URL for a site-relative path. */
export function absoluteUrl(path = '') {
  return `${SEO_CONSTANTS.SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
