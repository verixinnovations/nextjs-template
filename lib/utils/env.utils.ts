/**
 * Environment-backed config. Names and literals do NOT live here — those come
 * from `constants/constant.ts` so there is only one source of truth.
 */
export const ENV = {
  API_URL: process.env.NEXT_PUBLIC_API_URL,
  APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  /** Canonical origin used for SEO: sitemap, robots, canonical URLs. */
  SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
} as const;
