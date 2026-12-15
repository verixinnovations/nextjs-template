import { persist } from 'zustand/middleware';
import { create } from 'zustand';

import type { User } from '@/types/auth';

type AuthState = {
  user: User | null;
  /** True once a persisted session has been rehydrated. */
  hydrated: boolean;
};

type AuthActions = {
  setUser: (user: User | null) => void;
  clearUser: () => void;
  setHydrated: () => void;
};

/**
 * Client-side session mirror.
 *
 * Token storage stays in `services/api.service.ts` (cookie store). This store
 * only holds the user the UI renders, persisted to localStorage so a refresh
 * keeps navigation state. The authoritative copy still comes from
 * `useProfile()` (TanStack Query) — see `lib/hooks/useProfile.hook.ts`.
 */
export const useAuth = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      hydrated: false,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    }
  )
);
