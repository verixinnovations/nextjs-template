import type { LoginResponse, LoginSchema, User } from '@/types/auth';

import ApiService from './api.service';

export class AuthService {
  /** `POST /auth/login` → `ApiResponse<LoginResponse>` */
  static async login(payload: LoginSchema) {
    return ApiService.run<LoginResponse>({
      method: ApiService.POST,
      url: '/auth/login',
      data: payload,
      credentials: 'include',
    });
  }

  /** `GET /auth/me` → `ApiResponse<User>` (DummyJSON profile endpoint) */
  static async getProfile() {
    return ApiService.run<User>({
      method: ApiService.GET,
      url: '/auth/me',
      credentials: 'include',
    });
  }

  /**
   * Sign out. `useLogout` clears the local session in `onSettled` regardless
   * of this result, so a session still ends cleanly even when the server call
   * fails (e.g. an expired token). Point this at your real
   * `POST /auth/logout` when wiring a backend.
   */
  static async logout() {
    return ApiService.run<null>({
      method: ApiService.POST,
      url: '/auth/logout',
      credentials: 'include',
    });
  }
}
