'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AuthService } from '@/services/auth.service';
import ApiService from '@/services/api.service';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/stores/auth';

/** Sign out locally regardless of the server outcome. */
export function useLogout() {
  const queryClient = useQueryClient();
  const clearUser = useAuth((s) => s.clearUser);

  const clearLocalSession = async () => {
    await ApiService.deleteAccessToken();
    await ApiService.deleteRefreshToken();
    clearUser();
    queryClient.removeQueries({ queryKey: queryKeys.auth.all });
  };

  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: async () => {
      const response = await AuthService.logout();
      if (!response.success) {
        throw new Error(response.message || 'Logout failed');
      }
    },
    onSettled: clearLocalSession,
  });
}
