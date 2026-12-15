# Web App Starter

Production-ready Next.js starter: App Router + TypeScript strict, Tailwind v4
theming with class-based dark mode, HeroUI v3 components, a typed API layer
(`ApiService.run` → `ApiResponse<T>`), TanStack Query + Zustand state, full
SEO (Metadata API, sitemap, robots, generated OG image), and lint-enforced
layering.

Sign in with the demo account to see auth end-to-end (DummyJSON by default):

```
username: emilys
password: emilyspass
```

## Quick start

```bash
npm install
cp .env.example .env.local   # defaults point at https://dummyjson.com
npm run dev                  # http://localhost:3000
```

| Script                            | Purpose                             |
| --------------------------------- | ----------------------------------- |
| `npm run dev`                     | Dev server (Turbopack)              |
| `npm run build`                   | Production build                    |
| `npm run start`                   | Serve production build              |
| `npm run lint`                    | ESLint (incl. layer-boundary rules) |
| `npm run typecheck`               | `tsc --noEmit`                      |
| `npm run format` / `format:check` | Prettier write / check              |

All three gates (`format`, `lint`, `typecheck`) must pass — see `AGENTS.md`.

## Environment

Only `NEXT_PUBLIC_*` vars reach the browser; they are inlined at build time,
so restart/redeploy after editing `.env.local`.

| Variable               | Purpose                                                               | Default                 |
| ---------------------- | --------------------------------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL`  | API base URL                                                          | `https://dummyjson.com` |
| `NEXT_PUBLIC_APP_ENV`  | `development` / `production` / `preview` (preview noindexes the site) | `development`           |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for SEO (no trailing slash)                          | `http://localhost:3000` |

Rebrand in one place: `constants/constant.ts` → `APP_CONSTANTS.APP_NAME`
(it feeds the logo, title, socket handshake, and SEO defaults).

## Packages that matter

There is **no SEO runtime package** — SEO uses Next's native Metadata API
(`next-seo` is Pages-Router-era and unmaintained for App Router). The only
SEO package is a devDependency for typed structured data.

| Package                                              | Role                                                                                                      |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `next` 16 / `react` 19                               | Framework (App Router, `cacheComponents`, Turbopack)                                                      |
| `@heroui/react` + `@heroui/styles` v3                | UI primitives (`TextField`, `Card`, `Chip`, …)                                                            |
| `tailwindcss` 4 + `@tailwindcss/turbopack`           | Styling via theme tokens (`assets/css/theme.css`); components use utilities only, never hardcoded colours |
| `@tanstack/react-query` v5 (+ devtools)              | Server state: fetching, caching, invalidation                                                             |
| `zustand` v5                                         | Client state (auth mirror, UI prefs)                                                                      |
| `ky`                                                 | HTTP — wrapped once in `services/api.service.ts` (auth header injection, envelope normalisation)          |
| `socket.io-client`                                   | Realtime — singleton in `services/socket.service.ts`, consumed only via hooks                             |
| `react-hook-form` + `@hookform/resolvers` + `zod` v4 | Forms; zod schemas also validate API payloads before they enter cache/store                               |
| `lucide-react`                                       | Icons                                                                                                     |
| `timeago.js` (+ `lib/utils/dates.utils.ts`)          | Relative dates; numbers via `Intl`                                                                        |
| `eslint-plugin-boundaries`                           | Enforces layering in `eslint.config.mjs` (see below)                                                      |
| `schema-dts` (dev)                                   | Typed Schema.org JSON-LD for SEO structured data                                                          |
| `husky` + Prettier plugins                           | Pre-commit format/lint/typecheck; import + class ordering                                                 |

## Architecture — four layers, lint-enforced

```
app/ (routes + page-local UI)
  → components/ (UI, theme tokens only)
    → lib/hooks/ (TanStack Query; branch on res.success, throw, zod-validate)
      → services/ (only layer that knows URLs, tokens, network)
        → ApiService.run<T>() → ky
```

| Directory              | Rule                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `app/`                 | Routes/metadata only — no fetching or business logic                                                  |
| `components/`          | Presentational; default export, `'use client'` at the lowest level                                    |
| `lib/hooks/`           | Data hooks; keys only from `lib/query-keys.ts`; seed profile cache after login                        |
| `lib/validators/`      | Zod schemas mirroring `types/*.d.ts` — the API contract                                               |
| `services/`            | Static typed methods returning `ApiResponse<T>`, never throw, never set `Authorization`               |
| `stores/`              | Zustand client state. Sole sanctioned server-data mirror: auth user (query cache stays authoritative) |
| `constants/`           | `APP_CONSTANTS` (name, token keys), `SEO_CONSTANTS`                                                   |
| `assets/css/theme.css` | Brand/light-dark tokens — see `docs/THEMING.md`                                                       |

ESLint (`eslint-plugin-boundaries` + `no-restricted-imports` in
`eslint.config.mjs`) fails the build if `ky`/`socket.io-client` is imported
outside `services/`, if a component imports a service, or if any layer
imports upward. Import alias: `@/*` = repo root.

## Auth flow

`components/LoginForm.tsx` (RHF + zod) → `useLogin` → `AuthService.login`
(`POST /auth/login`, DummyJSON) → tokens stored via Cookie Store, user
validated with `userSchema`, profile cache seeded, user mirrored into the
Zustand store → `/profile` renders instantly and refetches via
`useProfile` (`GET /auth/me`). `AuthGuard` redirects unauthenticated users
to `/login`; `useLogout` clears tokens, store, and query cache in
`onSettled`. Full detail: [docs/AUTH.md](docs/AUTH.md).

## SEO

| Piece                          | File                                      |
| ------------------------------ | ----------------------------------------- |
| Config (single source)         | `constants/seo.constants.ts`              |
| `buildMetadata()` / `jsonLd()` | `lib/utils/seo.utils.ts`                  |
| `robots.txt` / `sitemap.xml`   | `app/robots.ts`, `app/sitemap.ts`         |
| Default OG image / favicon     | `app/opengraph-image.tsx`, `app/icon.tsx` |

Per page: `export const metadata = buildMetadata({ title, path })`.
Structured data uses `schema-dts` types + `jsonLd()`. Verify after build:

```bash
curl localhost:3000/robots.txt && curl localhost:3000/sitemap.xml
```

Detail: [docs/SEO.md](docs/SEO.md).

## Documentation

| File                                               | Read it for                                                                                         |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [docs/GETTING-STARTED.md](docs/GETTING-STARTED.md) | First task in a fresh clone                                                                         |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)       | Layers, data flow, errors, realtime                                                                 |
| [docs/CONVENTIONS.md](docs/CONVENTIONS.md)         | Naming, placement, imports                                                                          |
| [docs/AUTH.md](docs/AUTH.md)                       | Typed API layer, login/profile flow                                                                 |
| [docs/THEMING.md](docs/THEMING.md)                 | Design tokens, dark mode                                                                            |
| [docs/SEO.md](docs/SEO.md)                         | Metadata, OG images, sitemap, robots                                                                |
| [docs/RECIPES.md](docs/RECIPES.md)                 | Copy-paste recipes                                                                                  |
| [AGENTS.md](AGENTS.md)                             | Same rules, written for agents                                                                      |
| `.claude/skills/`                                  | `new-feature`, `new-service`, `new-component`, `new-store`, `project-conventions`, `theming`, `seo` |

## Deploy

Vercel is the default target. Set the three `NEXT_PUBLIC_*` variables in
project settings — they are inlined at build time, so changing them requires
a redeploy. Use `NEXT_PUBLIC_APP_ENV=preview` on staging to noindex it.

Credits - verixinnovations.com
