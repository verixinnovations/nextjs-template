import ky, { HTTPError } from 'ky';
import type { Options } from 'ky';

import { CookieStore } from '@/lib/utils/cookies.utils';
import { APP_CONSTANTS } from '@/constants/constant';
import { ApiResponse } from '@/lib/utils/api.types';
import { ENV } from '@/lib/utils/env.utils';

export type { ApiResponse } from '@/lib/utils/api.types';

type ApiRequestConfig = Options & {
  url?: string;
  data?: unknown;
};

/**
 * Single HTTP entry point for the whole app.
 *
 * Every service calls `run<T>(…)` and gets `Promise<ApiResponse<T>>`:
 * `success`, `data`, `message`, `status` (`-1` for network/timeout), `code`.
 * It never throws — callers branch on `success`.
 */
export default class ApiService {
  public static GET = 'get';
  public static POST = 'post';
  public static PATCH = 'patch';
  public static PUT = 'put';
  public static DELETE = 'delete';

  private static timeout = 5000;

  public static http = ky.create({
    baseUrl: ENV.API_URL,
    timeout: ApiService.timeout,
    headers: { 'Content-Type': 'application/json' },
    hooks: {
      beforeRequest: [
        async ({ request }) => {
          const accessToken = await ApiService.getAccessToken();
          if (accessToken) {
            request.headers.set('Authorization', `Bearer ${accessToken}`);
          }
        },
      ],
    },
  });

  public static setAccessToken(token: string) {
    return CookieStore.set(APP_CONSTANTS.ACCESS_TOKEN, token);
  }

  public static async getAccessToken(): Promise<string> {
    return CookieStore.get(APP_CONSTANTS.ACCESS_TOKEN);
  }

  public static deleteAccessToken() {
    return CookieStore.remove(APP_CONSTANTS.ACCESS_TOKEN);
  }

  public static setRefreshToken(token: string) {
    return CookieStore.set(APP_CONSTANTS.REFRESH_TOKEN, token);
  }

  public static async getRefreshToken(): Promise<string> {
    return CookieStore.get(APP_CONSTANTS.REFRESH_TOKEN);
  }

  public static deleteRefreshToken() {
    return CookieStore.remove(APP_CONSTANTS.REFRESH_TOKEN);
  }

  /**
   * Runs a request and normalises the server envelope
   * `{ meta: { statusCode, statusMessage }, data | result, error }`.
   */
  static async run<T = unknown>(
    request: ApiRequestConfig
  ): Promise<ApiResponse<T>> {
    const { url = '', data, ...options } = request;
    const input = url.replace(/^\/+/, '');
    const requestOptions: Options = { ...options };

    if (
      data !== undefined &&
      requestOptions.json === undefined &&
      requestOptions.body === undefined
    ) {
      requestOptions.json = data;
    }

    try {
      const serverResponse = (await ApiService.http(
        input,
        requestOptions
      ).json()) as {
        meta?: { statusCode?: number | string; statusMessage?: string };
        data?: T;
        result?: T;
        error?: unknown;
      };

      return new ApiResponse<T>({
        code: serverResponse?.meta?.statusCode ?? '',
        success: true,
        message: serverResponse?.meta?.statusMessage ?? '',
        data:
          serverResponse?.data ??
          serverResponse?.result ??
          (serverResponse as T),
      });
    } catch (err) {
      if (err instanceof HTTPError) {
        let errorData: {
          error?: { message?: string };
          meta?: { statusCode?: number | string };
        } = {};
        try {
          errorData = await err.response.clone().json();
        } catch {
          // Non-JSON error body — fall through to the generic message.
        }

        return new ApiResponse<T>({
          code: errorData?.meta?.statusCode ?? '',
          message:
            errorData?.error?.message ??
            err.message ??
            'Oops! An unknown error occurred. Please try again.',
          status: err.response.status,
          error: errorData?.error ?? null,
        });
      }

      const message =
        err instanceof Error ? err.message : 'Oops! Check internet connection';

      return new ApiResponse<T>({
        message:
          message === 'Network Error'
            ? 'Oops! Check internet connection'
            : message,
        status: -1,
      });
    }
  }
}
