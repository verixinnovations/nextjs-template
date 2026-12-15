---
name: seo
description: Configure SEO for the web app starter — page metadata, canonical URLs, Open Graph, sitemap, robots, and structured data via the buildMetadata helper. Use when the user mentions SEO, meta tags, titles, descriptions, social sharing cards, sitemap, robots.txt, or search indexing.
---

# SEO

Config lives in `constants/seo.constants.ts`. Do not hardcode titles, descriptions, or URLs in pages — call `buildMetadata()`. Full guide: `docs/SEO.md`.

## Static page metadata

`app/<segment>/page.tsx`

```tsx
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/utils/seo.utils';

export const metadata: Metadata = buildMetadata({
  title: 'Pricing',
  description: 'Plans for every team.',
  path: '/pricing'
});
```

`path` drives the canonical URL and OG url. Omit `title` to fall back to the site name.

## Data-driven metadata

```tsx
export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await PostService.detail(slug);
  if (!res.success) return buildMetadata({ path: `/blog/${slug}` });

  return buildMetadata({
    title: res.data.title,
    description: res.data.excerpt,
    path: `/blog/${slug}`,
    image: res.data.coverUrl
  });
}
```

`params` is a Promise in Next 16 — always `await` it.

## Structured data

Use `schema-dts` types with `jsonLd()`:

```tsx
import type { Organization } from 'schema-dts';

const schema: Organization = {
  '@type': 'Organization',
  name: APP_CONSTANTS.APP_NAME,
  url: absoluteUrl()
};

<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
/>;
```

## Changing site-wide SEO

Edit `SEO_CONSTANTS` in `constants/seo.constants.ts`:

| Need                                | Change                                              |
| ----------------------------------- | --------------------------------------------------- |
| Domain for canonical/sitemap/robots | `NEXT_PUBLIC_SITE_URL` in `.env.local`              |
| Site name, description, OG image    | `APP_CONSTANTS.APP_NAME` in `constants/constant.ts` |
| New page in sitemap                 | Add to `SITEMAP_ROUTES`                             |
| Block a path from crawlers          | `ROBOTS.DISALLOW`                                   |
| Noindex a staging deploy            | `INDEXABLE: false`                                  |
| Social handle                       | `TWITTER_HANDLE`                                    |

`SITE_URL`, `SITE_NAME`, `DEFAULT_DESCRIPTION`, and the generated OG image and favicon all derive from the app name and env — rebranding never touches SEO files.

## Per-route OG images

Add `app/<segment>/opengraph-image.tsx` exporting `size`, `contentType`, `alt`, and a default component returning `new ImageResponse(<div>…</div>, size)`. Next resolves the nearest one. Do not add `@vercel/og` — `next/og` is built in.

## Verify

```bash
npm run build && npm run typecheck
curl localhost:3000/robots.txt && curl localhost:3000/sitemap.xml
```
