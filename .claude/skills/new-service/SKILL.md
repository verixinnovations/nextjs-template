---
name: new-service
description: Add or extend an API service in the web app starter using the ApiService.run envelope. Use when the user names an endpoint, asks to call an API, add a login/CRUD method, or wire up a backend resource.
---

# New service

One class per domain, in `services/<domain>.service.ts`.

```ts
import ApiService from './api.service';

export class <Domain>Service {
  static list(params?: ListParams) {
    return ApiService.run<Item[]>({ url: '/<resource>', searchParams: params });
  }
  static detail(id: string) {
    return ApiService.run<Item>({ url: `/<resource>/${id}` });
  }
  static create(payload: CreatePayload) {
    return ApiService.run<Item>({ method: ApiService.POST, url: '/<resource>', data: payload });
  }
  static update(id: string, payload: UpdatePayload) {
    return ApiService.run<Item>({
      method: ApiService.PATCH,
      url: `/<resource>/${id}`,
      data: payload,
    });
  }
  static remove(id: string) {
    return ApiService.run<null>({
      method: ApiService.DELETE,
      url: `/<resource>/${id}`,
    });
  }
}
```

## Rules

- URLs are relative to `ENV.API_URL`; strip nothing, just pass `/resource`.
- `data` becomes the JSON body. Do not also pass `json` or `body`.
- Method constants: `ApiService.GET | POST | PATCH | PUT | DELETE`.
- Auth is injected by the `beforeRequest` hook in `api.service.ts`. Never add an `Authorization` header here.
- Return `ApiResponse<T>`: `success`, `data`, `error`, `message`, `status` (`-1` = network/timeout), `code`.
- Never `throw` from a service. `ApiService.run` already catches everything.
- Types for payloads live in `types/<domain>.d.ts`; mirror each response type with a zod schema in `lib/validators/<domain>.validator.ts` so hooks can validate before caching.
- Always pass the payload type: `ApiService.run<LoginResponse>(…)`. Untyped `run()` makes `res.data` unusable without a cast — never cast.

## Callers

```ts
const res = await (<Domain>Service.list());
if (!res.success) return toast(res.message);
// res.data is typed T
```

## Then

```bash
npm run format && npm run lint && npm run typecheck
```
