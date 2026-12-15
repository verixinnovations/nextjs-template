'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/stores/auth';

/**
 * Redirects to /login when there is no persisted session.
 *
 * Waits for the store to rehydrate first, otherwise a refresh on a protected
 * route would bounce a signed-in user to login while localStorage is read.
 */
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const hydrated = useAuth((s) => s.hydrated);

  useEffect(() => {
    if (hydrated && !user) router.replace('/login');
  }, [hydrated, user, router]);

  if (!hydrated || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-muted">
        <p className="text-sm">Loading…</p>
      </main>
    );
  }

  return <>{children}</>;
}
