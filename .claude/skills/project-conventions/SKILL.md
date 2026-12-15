---
name: project-conventions
description: Reference for the web app starter's file placement, naming, imports, and layering rules. Use when deciding where a new file goes, when a change looks like it violates the template's conventions, or when reviewing a diff for convention drift.
---

# Project conventions

Canonical source: `AGENTS.md` and `docs/CONVENTIONS.md`. This skill is the quick lookup.

## Where files go

| You are adding         | Location                                  | Suffix                |
| ---------------------- | ----------------------------------------- | --------------------- |
| A page / route segment | `app/<segment>/`                          | `page.tsx`            |
| Shared UI              | `components/`                             | `PascalCase.tsx`      |
| Reusable route shell   | `layouts/`                                | `PascalCase.tsx`      |
| Data access            | `services/`                               | `<domain>.service.ts` |
| Data-fetching hook     | `lib/hooks/`                              | `use<Name>.hook.ts`   |
| Pure helper            | `lib/utils/`                              | `<name>.utils.ts`     |
| Third-party adapter    | `lib/plugins/`                            | `<name>.plugin.ts`    |
| Global state           | `stores/`                                 | `<domain>.ts`         |
| Domain types           | `types/`                                  | `<domain>.d.ts`       |
| App-wide constant      | `constants/constant.ts`                   | → `APP_CONSTANTS`     |
| Env var                | `lib/utils/env.utils.ts` + `.env.example` | → `ENV`               |

## Layer rules

1. `app/` = self-contained routes: `page.tsx` owns all its UI (no `_components/` folders). No fetching, no business logic, no network imports. Client pages can't export `metadata` — put it in the segment `layout.tsx`.
2. Only `services/` touches the network (`ky`, `socket.io-client`). Components and hooks never do.
3. Dependencies point downward: `app` → `components` (shared only) → `lib/hooks` → `services` → `lib/utils`. Nothing imports upward.
4. Server state lives in TanStack Query. Client state lives in Zustand. Never duplicate one into the other — sole exception: `useLogin`/`useProfile` mirror the user into `useAuth` for pre-fetch chrome rendering; the query cache stays authoritative.

## Naming

- Directories plural. Files suffixed by layer (table above).
- Components: default export. Utils: exported object literal, not loose functions.
- `@/*` alias = repo root. Always use it outside the current folder.

## Code style

- TypeScript `strict`. No `any` without an `eslint-disable` above explaining why.
- `'use client'` is the first line of client modules, at the lowest level that needs it.
- Tailwind utilities only in components; real CSS in `assets/css/lib.css`.
- Services return `ApiResponse<T>` and never throw. Hooks branch on `res.success` and throw; components branch on `isLoading`/`isError`. Layering is ESLint-enforced in `eslint.config.mjs`.

## Checks

```bash
npm run format && npm run lint && npm run typecheck
```

All three must pass before reporting a task done. Prettier rewrites import order (`organize-imports`, `sort-imports`) and Tailwind class order automatically — do not fight it.
