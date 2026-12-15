# Conventions

The rules that keep this template coherent. If a change conflicts with these, either follow the convention or change the convention in the same PR — do not do a one-off.

## File naming

| Suffix                 | Layer                              | Example                       |
| ---------------------- | ---------------------------------- | ----------------------------- |
| none, `PascalCase.tsx` | Component                          | `components/Header.tsx`       |
| `.service.ts`          | Network / data access              | `services/auth.service.ts`    |
| `.utils.ts`            | Pure helper, exported as an object | `lib/utils/dates.utils.ts`    |
| `.hook.ts`             | Custom React hook                  | `lib/hooks/useOrders.hook.ts` |
| `.d.ts`                | Ambient type declarations          | `types/auth.d.ts`             |
| none, `camelCase.ts`   | Zustand store                      | `stores/auth.ts`              |

Directories are plural: `components/`, `services/`, `stores/`, `constants/`, `types/`, `lib/hooks/`.

## Imports

Order is enforced by Prettier (`importTypeOrder` in `.prettierrc`), with `organize-imports` normalising the rest:

```
1. npm packages (react, next/*, third-party)
2. local imports (@/ and ./)
```

Do not hand-tune import order — `npm run format` rewrites it. Within each group, imports are sorted by module specifier.

Always use the `@/*` alias for anything outside the current folder: `@/constants/constant`, `@/lib/utils/env.utils`. Relative `../` is acceptable only within the same directory.

## Components

```tsx
'use client'; // only if the component uses hooks, browser APIs, or event handlers

import { Button } from '@heroui/react';
import Logo from './Logo';

export default function Header() {
  return <header />;
}
```

- Default export is the component. Named exports are for small helpers used by that component only.
- Props type is declared inline or in `types/<domain>.d.ts` if shared.
- Server components by default. Add `'use client'` at the lowest possible level — push it down to the leaf that needs interactivity.
- Tailwind classes only. `className` ordering is handled by `prettier-plugin-tailwindcss`.

## Utils

Pure, side-effect-free, exported as a single object so call sites read as namespaced:

```ts
export const NumberFunctions = {
  formatNumber(value: number) {
    /* ... */
  }
};
```

`lib/utils/index.ts` is for genuinely generic helpers (`getInitials`). Anything domain-shaped gets its own `<name>.utils.ts`.

## Services

```ts
export class OrderService {
  static list(params?: ListOrdersParams) {
    return ApiService.run<Order[]>({ url: '/orders', searchParams: params });
  }
}
```

- One class per domain, **static** methods, typed `run<T>(…)` (never cast `res.data`), no export of a raw `ky` instance outside `api.service.ts`.
- Return `ApiResponse<T>` from `ApiService.run`. Never throw, never return the raw body.
- URLs are relative — the base URL comes from `ENV.API_URL` inside `api.service.ts`.
- Auth headers are injected by the `beforeRequest` hook. Services never set `Authorization`.

## Hooks

```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { OrderService } from '@/services/order.service';

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.list,
    queryFn: async () => {
      const res = await OrderService.list();
      if (!res.success) throw new Error(res.message || 'Failed to load orders');
      return res.data;
    }
  });
}
```

- `queryKey` comes only from `lib/query-keys.ts` (`queryKeys.<domain>.<op>`, first element is the domain) — never inline an array.
- Services never throw; hooks branch on `res.success`, throw `new Error(res.message)`, validate with the domain zod schema, and return the unwrapped payload. Never use `select` to unwrap the envelope.
- One hook per data concern. Components never build their own `useQuery` for the same resource.

## Stores

```ts
import { create } from 'zustand';

type AuthState = { user: User | null };
type AuthActions = { setUser: (user: User | null) => void };

export const useAuth = create<AuthState & AuthActions>((set) => ({
  user: null,
  setUser: (user) => set({ user })
}));
```

State and actions are separate types, composed at the `create` call. Selectors are used at the call site (`useAuth((s) => s.user)`) rather than subscribing to the whole store.
Server data lives in TanStack Query, not here. Sole exception: `useLogin`/`useProfile` mirror the user into `useAuth` so chrome renders before a fetch resolves; the query cache remains authoritative.

## Types

- `types/<domain>.d.ts` — ambient declarations for that domain.
- Local types (used by one file) live in that file.
- `types/index.d.ts` — global shims for untyped packages (`declare module 'timeago.js'`).
- Prefix interfaces with `I` only where a class implements them (`IResponse`). Otherwise plain `type`.

## Styling

- `app/globals.css` — Tailwind import, HeroUI styles, `@theme inline` tokens, dark mode.
- `assets/css/lib.css` — the escape hatch for real CSS. Keep it small.
- Tokens are CSS custom properties in `:root`, exposed to Tailwind through `@theme inline`.
- Never hardcode a color that has a token.

## Environment

| Variable              | Used by                              |
| --------------------- | ------------------------------------ |
| `NEXT_PUBLIC_API_URL` | `ENV.API_URL` — HTTP and socket base |
| `NEXT_PUBLIC_APP_ENV` | `ENV.APP_ENV`                        |

Every new variable goes in `.env.example` **and** `lib/utils/env.utils.ts`. `NEXT_PUBLIC_` values are inlined at build time; changing them needs a rebuild.

## Constants

`constants/constant.ts` exports a single `APP_CONSTANTS` object. Anything used in more than one file belongs here. Magic strings in logic are a smell.

Environment holds _deployment_ config only — names and literals do not go in env.

To rebrand, change one line in `constants/constant.ts`. `APP_INITIAL` is derived from `APP_NAME` for the logo mark — do not set it by hand.

## SEO

Metadata is never hand-written in a page. Call `buildMetadata()` from `lib/utils/seo.utils.ts`:

```tsx
export const metadata: Metadata = buildMetadata({
  title: 'Pricing',
  path: '/pricing'
});
```

All site-wide SEO config — domain, description, sitemap routes, crawler rules, indexability — lives in `constants/seo.constants.ts` → `SEO_CONSTANTS`. It derives the site name and OG image from `APP_CONSTANTS.APP_NAME`, so rebranding never touches SEO files. `/robots.txt` and `/sitemap.xml` are generated by `app/robots.ts` and `app/sitemap.ts`. Full guide: [SEO.md](SEO.md).

## Checks

```bash
npm run format        # write
npm run format:check  # CI
npm run lint
npm run typecheck
```

All four must pass before a task is considered done.
