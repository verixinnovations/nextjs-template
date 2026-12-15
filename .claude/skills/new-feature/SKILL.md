---
name: new-feature
description: Scaffold a complete feature in the web app starter — typed service, TanStack hook (queryKeys factory, envelope check, zod validation), component, and route — following the repo's four-layer conventions. Use when the user asks to add a page, a feature, a screen, or a data-backed list/form.
---

# New feature

Build the four layers in order: **service → validator/types → hook → component → route**. Do not skip a layer, never let a component or route reach the network, and never inline a query key.

## 0. Query keys — `lib/query-keys.ts` (once per domain)

Add the domain to the factory; every hook/mutation uses it so invalidation can never drift:

```ts
orders: {
  all: ['orders'] as const,
  list: ['orders', 'list'] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
},
```

## 1. Service — `services/<name>.service.ts`

Static methods, typed `run<T>`, method constants, `data` for the JSON body. Never throw, never set `Authorization` (injected by `api.service.ts`).

```ts
import type { Order, CreateOrderPayload } from '@/types/order';
import ApiService from './api.service';

export class OrderService {
  static list() {
    return ApiService.run<Order[]>({ url: '/orders' });
  }
  static detail(id: string) {
    return ApiService.run<Order>({ url: `/orders/${id}` });
  }
  static create(payload: CreateOrderPayload) {
    return ApiService.run<Order>({
      method: ApiService.POST,
      url: '/orders',
      data: payload
    });
  }
}
```

## 2. Validator — `types/<domain>.d.ts` + `lib/validators/<domain>.validator.ts`

Declare the payload type in `types/` and mirror it with a zod schema in `lib/validators/` (see `auth.validator.ts`). The hook validates with `safeParse` before data enters the query cache. Keep schema and type in sync — that pair is the API contract.

## 3. Hook — `lib/hooks/use<Name>.hook.ts`

The service never throws, so **the hook** branches on `success` and throws a plain `Error` — TanStack Query then owns loading/error/retry. The hook returns the unwrapped payload (`T`), never the envelope.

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

For writes use `useMutation`, throw on `!res.success`, and invalidate with `queryKeys.<domain>.all` (see `lib/hooks/useLogin.hook.ts`). After login, seed the profile cache with `queryClient.setQueryData(queryKeys.auth.profile, user)` so `/profile` renders instantly.

## 4. Component — route-local by default

Page-specific UI does **not** go in `components/` and does **not** get its own file — inline it in `page.tsx`. Reserve `components/` for UI reused by 2+ routes.

Default export, `'use client'` first line, Tailwind classes from theme tokens only (never hardcode colours).

```tsx
'use client';
import { useOrders } from '@/lib/hooks/useOrders.hook';

export default function OrderList() {
  const { data, isLoading, isError } = useOrders();
  if (isLoading) return <p>Loading…</p>;
  if (isError) return <p>Could not load orders.</p>;
  if (!data?.length) return <p>No orders yet.</p>;
  return <ul>{/* map over data */}</ul>;
}
```

## 5. Route — `app/<segment>/page.tsx`

Routes only — no fetching, no business logic. Metadata via `buildMetadata()` from `lib/utils/seo.utils.ts` (see the `seo` skill), never hand-written.

```tsx
// OrderList is defined in this same page.tsx (no separate file)
import { buildMetadata } from '@/lib/utils/seo.utils';

export const metadata = buildMetadata({ title: 'Orders', description: '…' });

export default function OrdersPage() {
  return (
    <main>
      <OrderList />
    </main>
  );
}
```

## Then

```bash
npm run format && npm run lint && npm run typecheck
```

Layering is ESLint-enforced (`ky`/`socket.io-client` outside `services/` and upward imports fail lint; query keys are written only in `lib/query-keys.ts` by convention). Fix failures before reporting done.
