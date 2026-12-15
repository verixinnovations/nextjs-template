import type { MetadataRoute } from 'next';

import { absoluteUrl, SEO_CONSTANTS } from '@/constants/seo.constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return SEO_CONSTANTS.SITEMAP_ROUTES.map((route) => ({
    ...route,
    url: absoluteUrl(route.path),
    lastModified,
  }));
}
