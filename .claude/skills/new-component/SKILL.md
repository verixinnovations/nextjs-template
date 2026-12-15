---
name: new-component
description: Add a component to the web app starter following the repo's component conventions (default export, Tailwind-only styling, 'use client' placement). Use when the user asks for a UI element, section, card, form, or shared piece of markup.
---

# New component

First decide placement — this determines the path:

| Case                                      | Location                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| Reused by 2+ routes                       | `components/<PascalCase>.tsx`                                                     |
| Belongs to one page (form, card, section) | Inline it in that route's `page.tsx` (no separate file, no `_components/` folder) |
| Trivial/single-use markup                 | Inline in the page's `page.tsx`                                                   |

The snippet below assumes a shared component; adjust the path for route-local ones.

```tsx
'use client'; // only when the component uses hooks, handlers, or browser APIs

import { Button } from '@heroui/react';

type Props = {
  label: string;
  onPress?: () => void;
};

export default function <Name>({ label, onPress }: Props) {
  return <Button onPress={onPress}>{label}</Button>;
}
```

## Rules

- **Default export** is the component. Named exports only for helpers used by that component alone.
- Props type declared inline in the file; move to `types/<domain>.d.ts` only when shared.
- Tailwind utility classes only. Real CSS belongs in `assets/css/lib.css`; tokens live in `app/globals.css` under `@theme inline`.
- Put `'use client'` on the lowest component that needs it, not on the page.
- Components never import `ky`, `socket.io-client`, or `fetch`. Get data from a hook in `lib/hooks/`, or from a store in `stores/`.
- Reusable route shells go in `layouts/`, not `components/`. A component imported by exactly one page does not belong in `components/` — co-locate it with that route.
- Icons come from `lucide-react`; assets from `assets/icons/` or `public/`.
- Accessibility: label icon-only buttons with `aria-label`.

## Then

```bash
npm run format && npm run lint && npm run typecheck
```
