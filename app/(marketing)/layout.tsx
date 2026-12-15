import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/utils/seo.utils';

/**
 * The landing page is a client component (GSAP animation owns the hero),
 * and client pages cannot export `metadata`. Segment metadata lives here
 * instead — same pattern as `app/(auth)/layout.tsx` for the login page.
 */
export const metadata: Metadata = buildMetadata({
  title: 'Welcome',
  description:
    'A Next.js starter with a typed API layer, theming, and SEO built in.',
  path: '/',
});

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
