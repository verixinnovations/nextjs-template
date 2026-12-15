'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  userSchema,
  type LoginFormValues,
} from '@/lib/validators/auth.validator';
import { AuthService } from '@/services/auth.service';
import ApiService from '@/services/api.service';
import { queryKeys } from '@/lib/query-keys';
import type { User } from '@/types/auth';
import { useAuth } from '@/stores/auth';

/**
 * Sign in, persist the tokens, seed the profile cache, and mirror the user
 * into the auth store — all from one mutation.
 *
 * The profile query is seeded with the login payload, so `/profile` renders
 * instantly and refetches in the background instead of showing a skeleton.
 */
export function useLogin() {
  const queryClient = useQueryClient();
  const authStore = useAuth();

  return useMutation({
    mutationKey: ['auth', 'login'],
    mutationFn: async (values: LoginFormValues) => {
      const response = await AuthService.login(values);
      if (!response.success) {
        throw new Error(response.message || 'Login failed');
      }

      const parsed = userSchema.safeParse(response.data);
      if (!parsed.success) {
        throw new Error('Unexpected login response');
      }

      return {
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
        user: parsed.data,
      } satisfies {
        accessToken: string;
        refreshToken?: string;
        user: User;
      };
    },
    onSuccess: async ({ accessToken, refreshToken, user }) => {
      await ApiService.setAccessToken(accessToken);
      if (refreshToken) await ApiService.setRefreshToken(refreshToken);

      queryClient.setQueryData(queryKeys.auth.profile, user);
      authStore.setUser(user);
    },
  });
}
