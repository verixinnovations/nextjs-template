/**
 * Response envelope shared by every service call.
 *
 * `ApiService.run<T>(…)` returns `Promise<ApiResponse<T>>`, so `data` is typed
 * at the service layer and callers never need a cast:
 *
 * ```ts
 * const res = await AuthService.login(payload); // ApiResponse<LoginResponse>
 * if (res.success) res.data.accessToken;        // string, no cast
 * ```
 *
 * `error` stays `unknown` on purpose — the server's error shape is not part of
 * the contract, so nothing downstream should depend on it. Branch on `success`
 * and surface `message`.
 */

export interface IResponse<T = unknown> {
  status: number | string;
  statusText: number | string;
  message: string;
  code: number | string;
  success: boolean;
  /** Payload on success, `null` otherwise. */
  data: T;
  /** Server error body on failure, `null` otherwise. */
  error: unknown;
}

export class ApiResponse<T = unknown> implements IResponse<T> {
  status: number | string = '';
  statusText: number | string = '';
  success = false;
  message = '';
  code: number | string = '';
  data: T;
  error: unknown;

  constructor(data: Partial<IResponse<T>>) {
    this.status = data.status ?? '';
    this.statusText = data.statusText ?? '';
    this.success = data.success ?? false;
    this.message = data.message ?? '';
    this.code = data.code ?? '';
    this.data = (data.data !== undefined ? data.data : null) as T;
    this.error = data.error !== undefined ? data.error : null;
  }
}

/** Convenience alias for a typed success payload. */
export type ApiData<T> = ApiResponse<T>['data'];
