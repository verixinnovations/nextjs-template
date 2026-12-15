import type { ReactNode } from 'react';
import type { Metadata } from 'next';

import { buildMetadata } from '@/lib/utils/seo.utils';
import ThemeToggle from '@/components/ThemeToggle';

/**
 * Login is a client component (`'use client'` page.tsx owns the whole form),
 * and client pages cannot export `metadata`. Segment metadata lives here
 * instead — it cascades to every auth route. Add a more specific
 * `layout.tsx`/`generateMetadata` in a child segment to override per page.
 */
export const metadata: Metadata = buildMetadata({
  title: 'Sign in',
  description: 'Sign in to your account.',
  path: '/login',
  noIndex: true,
});

/**
 * Shared shell for auth routes: centred card on a themed background with a
 * soft brand glow, plus the theme switch so both modes are reachable.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground selection:bg-primary-soft">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -left-40 h-136 w-136 rounded-full bg-primary-soft blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -bottom-60 h-152 w-152 rounded-full bg-secondary-soft blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)] bg-size-[56px_56px] opacity-30"
      />

      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
