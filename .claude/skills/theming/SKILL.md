---
name: theming
description: Set brand primary/secondary colours and light/dark mode in the web app starter. Use when the user mentions colours, primary or secondary color, theming, dark mode, light mode, a palette, or asks to change or rebrand the app's look.
---

# Theming

The palette lives in **one file**: `assets/css/theme.css`. Full guide: `docs/THEMING.md`.

## Change the brand colours

Edit `--primary` and `--secondary` in both the light and dark blocks. Values are `oklch(lightness chroma hue)` — lightness `0`–`1`, chroma `0`–`0.4`, hue `0`–`360`. Keep the hue constant across modes and raise lightness in dark.

```css
:root,
.light,
[data-theme='light'] {
  --primary: oklch(0.55 0.22 265);
  --secondary: oklch(0.68 0.16 175);
}
.dark,
[data-theme='dark'] {
  --primary: oklch(0.68 0.19 265);
  --secondary: oklch(0.75 0.14 175);
}
```

Other slots in the same file: `--primary-foreground`, `--primary-soft`, `--secondary-foreground`, `--secondary-soft`, `--background`, `--foreground`, `--muted`, `--border`.

## Use them

`@theme inline` in `app/globals.css` exposes every token as a Tailwind utility:

`bg-primary` · `text-primary` · `border-primary` · `bg-primary-foreground` · `bg-primary-soft` · `bg-secondary` · `bg-background` · `text-foreground` · `text-muted` · `border-border` · `bg-brand` · `bg-brand-soft`

Prefer `--brand` aliases in components. Never hardcode a colour — `bg-indigo-600`, `text-slate-500`, `#fff` are all violations.

## Dark mode

Class-based, driven by HeroUI's `useTheme`:

```tsx
'use client';
import { useTheme } from '@heroui/react';

const { resolvedTheme, setTheme } = useTheme('system');
setTheme('dark');
```

Three things keep it working — do not remove any:

1. `@custom-variant dark (&:where(.dark, .dark *))` in `app/globals.css`, so `dark:` utilities follow the class instead of the OS.
2. The pre-paint script in `app/layout.tsx`, which applies the saved theme before first paint (`useTheme` only writes the class after hydration).
3. `suppressHydrationWarning` on `<html>`, required because that script mutates a server-rendered class.

`components/ThemeToggle.tsx` is the ready-made light/dark/system switch.

## HeroUI bridge — do not remove

HeroUI v3 has no `--primary`/`--secondary`; its brand colour is `--accent`. `theme.css` sets `--accent: var(--primary)` so HeroUI components track the palette. Delete it and HeroUI buttons stay stock blue while your utilities change.

## Verify

```bash
npm run build && npm run typecheck
grep -oE "\.bg-primary\{[^}]*\}" .next/static/chunks/*.css   # expect var(--primary)
```
