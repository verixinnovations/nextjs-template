<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent guide

Web app starter: Next.js 16 App Router, TypeScript strict, Tailwind 4, HeroUI v3, TanStack Query v5, Zustand, `ky`.

Prose versions: [docs/CONVENTIONS.md](docs/CONVENTIONS.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/RECIPES.md](docs/RECIPES.md).

## Non-negotiables

1. **`app/` routes are self-contained.** Each `page.tsx` owns all its UI + logic (via hooks); no `_components/` folders. `components/` is only for UI reused across routes (Header, Logo, ThemeToggle, AuthGuard, ui/Button). No business logic, no direct network calls in `app/`. (Client pages can't export `metadata` — segment metadata goes in that route's `layout.tsx`.)
2. **Only `services/` talks to the network.** Components and hooks never import `ky`, `socket.io-client`, or `fetch` against the API. They call a service.
3. **Import alias `@/*` = repo root.** Always `@/services/auth.service`, never `../../services/auth.service`.
4. **Filename suffix encodes the layer.** `<name>.service.ts`, `<name>.utils.ts`, `<name>.hook.ts`, `<domain>.d.ts`. A component file is a bare `PascalCase.tsx`.
5. **`npm run format` before finishing.** Prettier runs `organize-imports` and `sort-imports`; hand-written import order gets rewritten anyway.
6. **Never edit the generated block above.** It is re-created by `next dev`.

## Page-local vs shared UI

- **Single/simple pages**: render everything in `page.tsx` (logic via hooks, UI inline). Example: `app/profile/page.tsx` owns its profile card.
- **Sectioned pages** (landing with hero/features/pricing, or metadata needs a server wrapper): everything (sections included) lives in `page.tsx`; split a section into its own file in the route folder only when `page.tsx` outgrows ~400 lines. Note: client pages cannot export `metadata` — put segment metadata in that route's `layout.tsx` (see `app/(auth)/layout.tsx`).
- **`components/`**: only what 2+ routes reuse. If a component is imported by exactly one page, it does not belong there.

## Where does this file go?

| You are adding                       | Put it in                                                                                           |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| A page or route segment              | `app/<segment>/page.tsx`                                                                            |
| Shared UI                            | `components/PascalCase.tsx`                                                                         |
| A route shell reused across segments | `layouts/`                                                                                          |
| Data fetching for the UI             | `services/<name>.service.ts` + a hook in `lib/hooks/`                                               |
| A pure helper                        | `lib/utils/<name>.utils.ts`                                                                         |
| A custom React hook                  | `lib/hooks/use<Name>.hook.ts`                                                                       |
| Global/client state                  | `stores/<domain>.ts`                                                                                |
| A type used by one domain            | `types/<domain>.d.ts`                                                                               |
| A constant used app-wide             | `constants/constant.ts` → `APP_CONSTANTS`                                                           |
| An env var                           | `lib/utils/env.utils.ts` → `ENV`, and `.env.example`                                                |
| SEO config                           | `constants/seo.constants.ts` → `SEO_CONSTANTS`                                                      |
| Brand colour / dark mode             | `assets/css/theme.css` — never hardcode a colour in a component                                     |
| Page metadata                        | `buildMetadata()` from `lib/utils/seo.utils.ts` — never hand-write `<head>` tags                    |
| A form                               | `react-hook-form` + `zodResolver` + HeroUI `TextField`/`Input`/`FieldError` (see `lib/validators/`) |
| A query key                          | `lib/query-keys.ts` → `queryKeys` — never inline a key array                                        |

## Service shape

Every endpoint goes through `ApiService.run`. The return value is an `ApiResponse<T>` — never a thrown error, never a raw payload.

```ts
// services/order.service.ts
import ApiService from './api.service';

export class OrderService {
  static list() {
    return ApiService.run<Order[]>({ url: '/orders' });
  }
  static create(payload: CreateOrderPayload) {
    return ApiService.run<Order>({
      url: '/orders',
      method: ApiService.POST,
      data: payload
    });
  }
}
```

Callers check `response.success`. `response.data` on success; `response.message` / `response.error` on failure. Do not `throw` from a service, and do not pass `ApiResponse` itself into JSX.

## Hook shape (canonical — every data hook follows this)

Services never throw, so **hooks** own the envelope check and throw a plain `Error`; TanStack Query then owns `isLoading`/`isError`/retry. Validate untrusted payloads with zod (`userSchema.safeParse`) before they enter the cache or a store. Keys come only from `lib/query-keys.ts` (`queryKeys`) — never inline an array.

```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { orderListSchema } from '@/lib/validators/order.validator';
import { OrderService } from '@/services/order.service';
import { queryKeys } from '@/lib/query-keys';

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.list,
    queryFn: async () => {
      const res = await OrderService.list();
      if (!res.success) throw new Error(res.message || 'Failed to load orders');
      const parsed = orderListSchema.safeParse(res.data);
      if (!parsed.success) throw new Error('Unexpected orders response');
      return parsed.data;
    }
  });
}
```

After login, seed `queryKeys.auth.profile` with the user (see `useLogin`) so `/profile` renders instantly and refetches in the background. Layering is enforced in ESLint (`eslint.config.mjs`) — `ky`/`fetch`/`socket.io-client` outside `services/`, and upward imports, fail `npm run lint`.

## Data flow

```
component → lib/hooks/use*.hook.ts (TanStack Query) → services/*.service.ts → ApiService.run → ky
component → stores/*.ts (Zustand) for cross-route client state
```

TanStack Query owns anything derived from the server. Zustand owns state that must survive navigation or be read outside React.
The **only** sanctioned mirror is auth: `useLogin`/`useProfile` mirror the user into `useAuth` so chrome (header, guards) renders before a fetch resolves — the query cache stays authoritative. Do not mirror any other server data into a store.

## Conventions to match

- TypeScript `strict`. No `any` without an `eslint-disable` above it explaining why.
- Components: default export. Named exports only for helpers co-located in the same file.
- Utils: exported object literal (`export const DateFunctions = { ... }`), not loose functions.
- Client modules start with `'use client'` as the first line.
- Styling: Tailwind utilities only. Real CSS goes in `assets/css/lib.css`; theme tokens live in `app/globals.css` under `@theme inline`.
- Env: `NEXT_PUBLIC_*` only for values safe to ship to the browser. Secrets never get that prefix.

## Before you finish a task

```bash
npm run format && npm run lint && npm run typecheck
```

If any of the three fails, fix it — do not report the task done.
