/**
 * User shape returned by the auth API (DummyJSON `GET /auth/me`).
 *
 * This is the *contract* the template codes against. Fields marked optional
 * are present in real payloads but not relied on by the UI, so keep them
 * optional — a stricter schema here breaks every consumer at once.
 * Swap this type (and `userSchema` in `lib/validators/auth.validator.ts`)
 * when wiring a real backend.
 */
export type User = {
  id: number;
  username: string;
  email: string;
  image: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  role?: string;
  phone?: string;
  birthDate?: string;
};

/** Display name derived from the API fields. Prefer this over concatenating. */
export type UserDisplayName = Pick<User, 'firstName' | 'lastName' | 'username'>;

/** Form fields collected by the login form (before coercion). */
export type LoginSchema = {
  username: string;
  password: string;
  remember?: boolean;
};

/** Payload returned by `POST /auth/login`. */
export type LoginResponse = User & {
  accessToken: string;
  refreshToken?: string;
};
