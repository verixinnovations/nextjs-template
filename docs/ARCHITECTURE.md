# Architecture

## Layers

```
app/            routes, layouts, providers          ← composition root
components/     presentational UI
layouts/        reusable route shells
lib/hooks/      TanStack Query hooks (server state)
stores/         Zustand stores (client state)
services/       ApiService, domain services, socket  ← only network code
lib/utils/      pure helpers
lib/plugins/    third-party adapters
constants/      app-wide literals
types/          ambient declarations
```

Dependencies point downward only. `components` may import `lib/hooks` and `stores`. `lib/hooks` may import `services`. `services` may import `lib/utils` and `constants`. Nothing imports upward.

`app/providers.tsx` is the composition root: it wires `QueryClientProvider`, `ReactQueryDevtools`, and HeroUI's `Toast.Provider`. New global providers go here, not in individual pages.

## Data flow

### Server state (the common path)

```
<OrdersPage />
  → useOrders()                     lib/hooks/useOrders.hook.ts
    → OrderService.list()           services/order.service.ts
      → ApiService.run({ url })     services/api.service.ts
        → ky → ENV.API_URL          lib/utils/env.utils.ts
      ← ApiResponse<T>
  ← { data, isLoading, error }
```

`ApiResponse<T>` is the single response envelope:

| Field     | Meaning                                           |
| --------- | ------------------------------------------------- |
| `success` | `true` when the request resolved                  |
| `data`    | Payload on success, `null` otherwise              |
| `error`   | Server error body on failure, `null` otherwise    |
| `message` | Human-readable status or failure text             |
| `status`  | HTTP status, or `-1` for network/timeout failures |
| `code`    | Server's `meta.statusCode`                        |

`ApiService.run` catches everything, including `HTTPError` and timeouts. It never throws. A caller that ignores `success` will render `null` data on failure — always branch on it.

### Client state

Zustand stores hold state that is not derivable from the server: UI preferences, draft form input, cross-route selections. A store is state + actions:

```ts
type AuthState = { user: User | null };
type AuthActions = { setUser: (user: User | null) => void };
export const useAuth = create<AuthState & AuthActions>((set) => ({ ... }));
```

Read with a selector at the call site — `useAuth((s) => s.user)` — so components re-render only on the slice they use.

### Realtime

`services/socket.service.ts` owns the `socket.io-client` connection. It reads the token from `CookieStore`, connects to `ENV.API_URL`, and exposes `disconnectSocket`. Components subscribe through a hook in `lib/hooks/`, never by importing `socket.service` directly into JSX.

## Auth

| Piece           | File                         | Role                                              |
| --------------- | ---------------------------- | ------------------------------------------------- |
| Token storage   | `lib/utils/cookies.utils.ts` | `cookieStore` (Cookie Store API) wrapper          |
| Token keys      | `constants/constant.ts`      | `APP_CONSTANTS.ACCESS_TOKEN` / `REFRESH_TOKEN`    |
| Token injection | `services/api.service.ts`    | `beforeRequest` hook adds `Authorization: Bearer` |
| Login / logout  | `services/auth.service.ts`   | Domain endpoints                                  |
| Session state   | `stores/auth.ts`             | Current user for the UI                           |

Flow:

1. `AuthService.login()` → response contains tokens.
2. `ApiService.setAccessToken(token)` writes the access token to the cookie store.
3. Every subsequent request gets the header automatically.
4. Logout goes through `useLogout()`, which clears tokens, the store, and the query cache in `onSettled` — components call the hook, never the token helpers directly.

Tokens are never passed as arguments by callers and never read from `localStorage` — the Cookie Store API is the only store, so the same code works on client and server.

## Errors

There is one error surface: `ApiResponse`.

```ts
const res = await OrderService.list();
if (!res.success) {
  toast(res.message); // HeroUI toast
  return;
}
```

- `status === -1` → network or timeout. Show a connection message, not a server error.
- `error` may be `null` even when `success` is false — always fall back to `message`.
- Do not `alert`, do not `throw` inside a service, do not render `ApiResponse` objects.

## Styling

- `app/globals.css` imports Tailwind, `assets/css/lib.css`, and `@heroui/styles`.
- Design tokens are CSS custom properties in `:root`, exposed to Tailwind through `@theme inline`.
- Dark mode is class-based (`.dark` on `<html>` via `@custom-variant dark`, toggled by HeroUI `useTheme` in `components/ThemeToggle.tsx`); `prefers-color-scheme` only supplies the default for the "system" choice. See `docs/THEMING.md`.
- Utility classes in components; `assets/css/lib.css` only for things Tailwind cannot express.

## Next.js specifics in this template

- `cacheComponents: true` and `partialPrefetching: true` are on in `next.config.ts`. Caching behaviour differs from Next 14/15 — check `node_modules/next/dist/docs/` before relying on a caching assumption.
- Turbopack compiles CSS through `@tailwindcss/turbopack` (configured in `next.config.ts`).
- `LayoutProps<'/'>` in `app/layout.tsx` is a generated global route type, not something to hand-write.
- Fonts are loaded with `next/font/google` (Geist) and exposed as CSS variables.
