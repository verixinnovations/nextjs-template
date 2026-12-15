import type { Metadata } from 'next';

import { absoluteUrl, SEO_CONSTANTS } from '@/constants/seo.constants';

type SeoInput = {
  /** Page title without the site suffix — the template adds it. */
  title?: string;
  description?: string;
  /** Site-relative path, e.g. `/pricing`. Used for canonical + OG url. */
  path?: string;
  /** Absolute or site-relative OG image. Defaults to the global image. */
  image?: string;
  /** Set false on pages that must not be indexed. */
  indexable?: boolean;
  noIndex?: boolean;
};

/**
 * Builds a Next `Metadata` object from the SEO config.
 *
 * Use in a Server Component layout or page:
 *
 * ```tsx
 * export const metadata = buildMetadata({
 *   title: 'Pricing',
 *   path: '/pricing',
 * });
 * ```
 *
 * For data-driven metadata use `generateMetadata` and return the same shape.
 */
export function buildMetadata({
  title,
  description,
  path = '',
  image,
  indexable = true,
  noIndex,
}: SeoInput = {}): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image
    ? absoluteUrl(image)
    : absoluteUrl(SEO_CONSTANTS.DEFAULT_OG_IMAGE);
  const isIndexable = indexable && SEO_CONSTANTS.INDEXABLE && !noIndex;

  return {
    metadataBase: new URL(SEO_CONSTANTS.SITE_URL),
    title: title
      ? { absolute: `${title} | ${SEO_CONSTANTS.SITE_NAME}` }
      : SEO_CONSTANTS.SITE_NAME,
    description: description ?? SEO_CONSTANTS.DEFAULT_DESCRIPTION,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: SEO_CONSTANTS.SITE_NAME,
      locale: SEO_CONSTANTS.DEFAULT_LOCALE,
      title: title ?? SEO_CONSTANTS.SITE_NAME,
      description: description ?? SEO_CONSTANTS.DEFAULT_DESCRIPTION,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title ?? SEO_CONSTANTS.SITE_NAME,
        },
      ],
    },
    twitter: {
      card: SEO_CONSTANTS.TWITTER_CARD,
      ...(SEO_CONSTANTS.TWITTER_HANDLE
        ? {
            site: SEO_CONSTANTS.TWITTER_HANDLE,
            creator: SEO_CONSTANTS.TWITTER_HANDLE,
          }
        : {}),
      title: title ?? SEO_CONSTANTS.SITE_NAME,
      description: description ?? SEO_CONSTANTS.DEFAULT_DESCRIPTION,
      images: [ogImage],
    },
    robots: isIndexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

/**
 * Serialises Schema.org JSON-LD for a `<script>` tag.
 *
 * ```tsx
 * <script
 *   type="application/ld+json"
 *   dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema()) }}
 * />
 * ```
 */
export function jsonLd(schema: Record<string, unknown>) {
  return JSON.stringify(schema);
}
