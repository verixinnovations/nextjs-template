# Recipes

Copy-paste starting points. Each one follows the layering rules in [CONVENTIONS.md](CONVENTIONS.md).

## Add an API service

`services/order.service.ts`

```ts
import ApiService from './api.service';

export class OrderService {
  list() {
    return ApiService.run({ url: '/orders' });
  }

  detail(id: string) {
    return ApiService.run({ url: `/orders/${id}` });
  }

  create(payload: CreateOrderPayload) {
    return ApiService.run({ url: '/orders', data: payload });
  }

  remove(id: string) {
    return ApiService.run({ url: `/orders/${id}`, method: ApiService.DELETE });
  }
}
```

## Add a query hook

`lib/hooks/useOrders.hook.ts`

```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { OrderService } from '@/services/order.service';
import { queryKeys } from '@/lib/query-keys';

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

## Add a mutation hook

`lib/hooks/useCreateOrder.hook.ts`

```ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@heroui/react';
import { OrderService } from '@/services/order.service';

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => OrderService.create(payload),
    onSuccess: (res) => {
      if (!res.success) return toast(res.message, { variant: 'danger' });
      toast('Order created');
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    }
  });
}
```

## Add a component

`app/orders/page.tsx` — inline the list UI in the page (move to `components/` only if 2+ routes reuse it)

```tsx
'use client';
import { useOrders } from '@/lib/hooks/useOrders.hook';

export default function OrderList() {
  const { data: orders, isLoading } = useOrders();

  if (isLoading) return <p>Loading…</p>;
  if (!orders?.length) return <p>No orders yet.</p>;

  return (
    <ul className="flex flex-col gap-2">
      {orders.map((order) => (
        <li key={order.id}>{order.id}</li>
      ))}
    </ul>
  );
}
```

## Add a route

`app/orders/page.tsx`

```tsx
// OrderList is defined in this same page.tsx (no separate file)

export const metadata = { title: 'Orders' };

export default function OrdersPage() {
  return (
    <main>
      <OrderList />
    </main>
  );
}
```

## Add a route group with a shared layout

```
app/(auth)/
  layout.tsx     ← shared shell for the group
  login/page.tsx
  register/page.tsx
```

Route groups do not appear in the URL. Put the shared shell in `layouts/` and re-export it if more than one group needs it.

## Add a store

`stores/cart.ts`

```ts
import { create } from 'zustand';

type CartState = { items: string[] };
type CartActions = { add: (id: string) => void; clear: () => void };

export const useCart = create<CartState & CartActions>((set) => ({
  items: [],
  add: (id) => set((s) => ({ items: [...s.items, id] })),
  clear: () => set({ items: [] })
}));
```

Read a slice at the call site: `const items = useCart((s) => s.items);`

## Add a util

`lib/utils/text.utils.ts`

```ts
export const TextFunctions = {
  slugify(value: string) {
    return value.toLowerCase().trim().replace(/\s+/g, '-');
  }
};
```

## Add an env var

1. `.env.example` — `NEXT_PUBLIC_FEATURE_FLAGS=`
2. `lib/utils/env.utils.ts` — `FEATURE_FLAGS: process.env.NEXT_PUBLIC_FEATURE_FLAGS,`
3. Restart the dev server.

## Subscribe to a socket event

`lib/hooks/useOrderUpdates.hook.ts`

```ts
'use client';
import { useEffect } from 'react';
import { getSocket } from '@/services/socket.service';

export function useOrderUpdates(onEvent: (payload: OrderUpdated) => void) {
  useEffect(() => {
    const socket = getSocket();
    socket.on('order:updated', onEvent);
    return () => {
      socket.off('order:updated', onEvent);
    };
  }, [onEvent]);
}
```

## Toast a message

```tsx
import { toast } from '@heroui/react';

toast('Saved', { variant: 'default' });
toast('Something broke', { variant: 'danger' });
```

`Toast.Provider` is already mounted in `app/providers.tsx`.

## Format a date or currency

```ts
import { NumberFunctions } from '@/lib/utils/number.utils';
import { DateFunctions } from '@/lib/utils/dates.utils';

DateFunctions.formatDate(order.createdAt); // "Today", "Yesterday", "12 Dec 2026"
NumberFunctions.formatCurrency(1500); // "₦1,500"
```
