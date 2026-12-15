import type { MetadataRoute } from 'next';

import { absoluteUrl, SEO_CONSTANTS } from '@/constants/seo.constants';

export default function robots(): MetadataRoute.Robots {
  if (!SEO_CONSTANTS.INDEXABLE) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }

  return {
    rules: {
      userAgent: '*',
      allow: SEO_CONSTANTS.ROBOTS.ALLOW,
      disallow: SEO_CONSTANTS.ROBOTS.DISALLOW,
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
