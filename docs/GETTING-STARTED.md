# Getting started

## 1. Install

```bash
npm install
```

## 2. Environment

```bash
cp .env.example .env.local
```

Set `NEXT_PUBLIC_API_URL` to the API base (no trailing slash). Every `NEXT_PUBLIC_*` value is inlined at build time — restart `npm run dev` after editing `.env.local`.

## 3. Run

```bash
npm run dev
```

Open http://localhost:3000.

## 4. Read these three files

| File                      | Why                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `services/api.service.ts` | The response envelope and auth header injection — everything data-shaped depends on it |
| `app/providers.tsx`       | Where global providers live                                                            |
| `AGENTS.md`               | The rules the codebase enforces                                                        |

## 5. Your first feature

Add a page that lists orders:

```bash
# 1. service
# services/order.service.ts  → OrderService.list()
# 2. hook
# lib/hooks/useOrders.hook.ts → useQuery around OrderService.list()
# 3. component
# components/OrderList.tsx → calls useOrders(), branches on res.success
# 4. route
# app/orders/page.tsx → renders <OrderList />
```

Full copy-paste versions of each step are in [RECIPES.md](RECIPES.md), and as agent skills in `.claude/skills/`.

## 6. Before committing

```bash
npm run format && npm run lint && npm run typecheck
```

## Troubleshooting

| Symptom                           | Cause                                                                               |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| `undefined` API base              | `.env.local` missing, or the variable lacks the `NEXT_PUBLIC_` prefix               |
| Env change had no effect          | Turbopack cached it — restart `npm run dev`                                         |
| Data is `null` but no error shown | The caller ignored `res.success`; check `res.message`                               |
| 401 on every request              | Access token not in the cookie store — `ApiService.setAccessToken` was never called |
| HeroUI styles missing             | `@heroui/styles` import was removed from `app/globals.css`                          |
