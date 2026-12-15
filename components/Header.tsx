'use client';

import Link from 'next/link';

import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/stores/auth';

import Logo from './Logo';

/**
 * Shared app header (used by 2+ routes, so it lives in `components/`).
 *
 * Shows the signed-in user's initials/name from the auth store when
 * available; otherwise a Sign in link. Search/notifications were removed
 * as demo chrome — add them back as real features (hook + service), not
 * static markup.
 */
export default function Header() {
  const user = useAuth((s) => s.user);
  const initial = (
    user?.firstName?.[0] ??
    user?.username?.[0] ??
    'U'
  ).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user ? (
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-lg p-1.5 text-left transition hover:bg-primary-soft"
              aria-label="View your profile"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                {initial}
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm leading-5 font-medium text-foreground">
                  {user.firstName ?? user.username}
                </span>
                <span className="block text-xs leading-4 text-muted">
                  {user.email}
                </span>
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
