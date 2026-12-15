'use client';

import { useQuery } from '@tanstack/react-query';

import { userSchema } from '@/lib/validators/auth.validator';
import { AuthService } from '@/services/auth.service';
import { queryKeys } from '@/lib/query-keys';
import type { User } from '@/types/auth';
import { useAuth } from '@/stores/auth';

/**
 * Current signed-in user.
 *
 * The TanStack cache is the source of truth; the Zustand store is a mirror
 * for chrome (header avatar, guards) that must render before a fetch resolves.
 * On success the fetched user is mirrored back into the store.
 */
export function useProfile() {
  const storedUser = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);

  return useQuery({
    queryKey: queryKeys.auth.profile,
    queryFn: async () => {
      const response = await AuthService.getProfile();
      if (!response.success) {
        throw new Error(response.message || 'Failed to load profile');
      }

      const parsed = userSchema.safeParse(response.data);
      if (!parsed.success) {
        throw new Error('Unexpected profile response');
      }

      setUser(parsed.data);
      return parsed.data;
    },
    // No session in the store → don't hit the API on public pages.
    enabled: Boolean(storedUser),
    staleTime: 60 * 1000,
  });
}

export type { User };
