/**
 * Query key factory.
 *
 * Keys are tuples; the first element is the domain. Keeping them in one place
 * means a mutation invalidates with `queryKeys.auth.profile` and can never
 * drift from the query that owns it.
 */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: ['auth', 'profile'] as const,
  },
} as const;
