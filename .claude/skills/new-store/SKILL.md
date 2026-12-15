---
name: new-store
description: Add a Zustand store or TanStack Query hook to the web app starter. Use when the user asks for shared/global state, client-side state that survives navigation, or a data-fetching hook with caching or invalidation.
---

# New store or hook

Pick the right layer first.

| The state is…                           | Use                                 |
| --------------------------------------- | ----------------------------------- |
| Derived from the server                 | TanStack Query hook in `lib/hooks/` |
| Shared across routes, not on the server | Zustand store in `stores/`          |
| Local to one component                  | `useState` — no store               |

Never mirror server data into a Zustand store.

## Zustand store — `stores/<domain>.ts`

```ts
import { create } from 'zustand';

type <Domain>State = { /* data */ };
type <Domain>Actions = { /* setters */ };

export const use<Domain> = create<<Domain>State & <<Domain>Actions>((set) => ({
  /* initial state */
  set<Thing>: (value) => set({ <thing>: value }),
}));
```

- State and actions are separate types, composed at the `create` call.
- Read with a selector: `const user = use<Domain>((s) => s.user);`
- Outside React: `use<Domain>.getState()` / `.setState()`.

## Query hook — `lib/hooks/use<Name>.hook.ts`

```ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { <Name>Service } from '@/services/<name>.service';

export function use<Name>(id?: string) {
  return useQuery({
    queryKey: queryKeys.<resource>.detail(id ?? ''),
    queryFn: async () => {
      const res = await <Name>Service.detail(id!);
      if (!res.success) throw new Error(res.message || 'Failed to load');
      return res.data;
    },
    enabled: Boolean(id),
  });
}
```

- `queryKey` comes only from `lib/query-keys.ts` (`queryKeys.<domain>.<op>`); include every parameter the result depends on. Never inline a key array.
- The hook branches on `res.success` and throws `new Error(res.message)` on failure, returning the unwrapped `T` — never use `select` to unwrap the envelope, and never pass `ApiResponse` into a component.
- Mutations invalidate by key: `queryClient.invalidateQueries({ queryKey: queryKeys.<resource>.all })`.
- Defaults (`staleTime: 60_000`, `retry: 1`) come from `app/providers.tsx` — override per query only when justified.

## Then

```bash
npm run format && npm run lint && npm run typecheck
```
