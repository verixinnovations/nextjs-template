# SEO

Configurable SEO built on Next.js 16's native Metadata API. No SEO runtime package is needed — `next-seo` targets the Pages Router and is not maintained for App Router. The one package added is `schema-dts`, for typed Schema.org JSON-LD.

## Files

| File                         | Role                                                        |
| ---------------------------- | ----------------------------------------------------------- |
| `constants/seo.constants.ts` | **The config.** Edit this to reconfigure SEO                |
| `lib/utils/seo.utils.ts`     | `buildMetadata()` → `Metadata`, `jsonLd()` → JSON-LD string |
| `app/layout.tsx`             | Root metadata + viewport + `<html lang>`                    |
| `app/robots.ts`              | Generates `/robots.txt`                                     |
| `app/sitemap.ts`             | Generates `/sitemap.xml`                                    |
| `app/opengraph-image.tsx`    | Default 1200×630 OG image, generated from the app name      |
| `app/icon.tsx`               | Favicon, generated from the app name initial                |

## Configuration

Everything lives in `SEO_CONSTANTS`:

| Key                                   | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| `SITE_URL`                            | Canonical origin. From `NEXT_PUBLIC_SITE_URL`, no trailing slash    |
| `SITE_NAME`                           | Defaults to `APP_CONSTANTS.APP_NAME`                                |
| `DEFAULT_DESCRIPTION`                 | Shown when a page passes no description                             |
| `DEFAULT_LOCALE` / `DEFAULT_LANGUAGE` | `openGraph.locale` and `<html lang>`                                |
| `TWITTER_HANDLE` / `TWITTER_CARD`     | Social card. Empty handle is omitted                                |
| `DEFAULT_OG_IMAGE`                    | Fallback OG image path                                              |
| `SITEMAP_ROUTES`                      | Site-relative paths + `changeFrequency` / `priority`                |
| `ROBOTS`                              | `ALLOW` and `DISALLOW` paths                                        |
| `INDEXABLE`                           | `false` noindexes the site and blocks all crawlers — use on staging |

`SITE_NAME`, `DEFAULT_DESCRIPTION` and the OG image all derive from `APP_CONSTANTS.APP_NAME`, so rebranding still means editing one line in `constants/constant.ts`.

## Per-page metadata

```tsx
// app/pricing/page.tsx
import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/utils/seo.utils';

export const metadata: Metadata = buildMetadata({
  title: 'Pricing',
  description: 'Plans for every team.',
  path: '/pricing'
});
```

This emits title, description, canonical, Open Graph, Twitter card, and robots directives.

## Data-driven metadata

`generateMetadata` returns the same shape, so `buildMetadata` composes with it:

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

## Structured data

`schema-dts` gives typed Schema.org objects. `jsonLd()` serialises them:

```tsx
import type { Organization } from 'schema-dts';
import { absoluteUrl } from '@/constants/seo.constants';
import { APP_CONSTANTS } from '@/constants/constant';
import { jsonLd } from '@/lib/utils/seo.utils';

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

## Custom OG images

`app/opengraph-image.tsx` covers the whole site. For a specific segment, add `app/<segment>/opengraph-image.tsx` exporting `size`, `contentType`, `alt`, and a default component returning `new ImageResponse(...)`. Next picks the nearest one automatically.

## Verify

```bash
npm run build
NEXT_PUBLIC_SITE_URL=https://your-site.com npx next start
curl localhost:3000/robots.txt
curl localhost:3000/sitemap.xml
curl -s localhost:3000/ | grep -Eo '<title>[^<]*</title>|<meta (name|property)="(description|og:[a-z]+)"[^>]*>'
```

Then check with the [Rich Results Test](https://search.google.com/test/rich-results) and the [OpenGraph.xyz validator](https://www.opengraph.xyz/).
