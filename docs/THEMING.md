# Theming

Primary and secondary colours, plus light and dark mode, are configured in **one file**: `assets/css/theme.css`. Change it and Tailwind utilities, HeroUI components, the focus ring, and the generated favicon/OG image all follow.

## Files

| File                         | Role                                                            |
| ---------------------------- | --------------------------------------------------------------- |
| `assets/css/theme.css`       | **The palette.** Brand colours for light + dark                 |
| `app/globals.css`            | Import order, `@custom-variant dark`, `@theme inline` token map |
| `assets/css/lib.css`         | Escape hatch for CSS Tailwind cannot express                    |
| `components/ThemeToggle.tsx` | Light / dark / system switch                                    |
| `app/layout.tsx`             | Pre-paint theme script (prevents the flash)                     |

## Setting the brand colours

Edit the `--primary` and `--secondary` values in `assets/css/theme.css`. Both light and dark blocks are commented.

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

Colours are `oklch(lightness chroma hue)`: lightness `0`–`1`, chroma `0`–`0.4`, hue `0`–`360`. In dark mode keep the hue and raise the lightness.

Every token has a documented slot — `--primary-foreground` (text on the brand colour), `--primary-soft` (tinted background), `--background`, `--foreground`, `--muted`, `--border`.

## Using the tokens

`@theme inline` in `app/globals.css` maps each token to a Tailwind colour, so they work as ordinary utilities:

| Utility                                           | Token                           |
| ------------------------------------------------- | ------------------------------- |
| `bg-primary` `text-primary` `border-primary`      | `--primary`                     |
| `bg-primary-foreground` `text-primary-foreground` | `--primary-foreground`          |
| `bg-primary-soft`                                 | `--primary-soft`                |
| `bg-secondary` `text-secondary`                   | `--secondary`                   |
| `bg-background` `text-foreground`                 | `--background` / `--foreground` |
| `text-muted`                                      | `--muted`                       |
| `border-border`                                   | `--border`                      |
| `bg-brand` `bg-brand-soft`                        | semantic aliases                |

`inline` keeps the `var()` reference live, so switching theme recolours every utility with no rebuild and no JS.

Prefer `--brand` over `--primary` in components when the element is conceptually "ours" — the alias exists so a palette swap never needs a JSX edit.

## Dark mode

Dark mode is **class-based**, not media-query based:

- HeroUI's `useTheme()` from `@heroui/react` persists the choice to `localStorage` under `heroui-theme` and writes `.light` / `.dark` plus `data-theme` onto `<html>`.
- `@custom-variant dark (&:where(.dark, .dark *))` in `app/globals.css` makes `dark:` utilities key off that class instead of `prefers-color-scheme`.
- `app/layout.tsx` runs a small inline script before first paint to apply the saved theme, because `useTheme` writes the class in a layout effect that only runs after hydration. Removing that script causes a flash of the wrong theme.
- `<html suppressHydrationWarning>` is required, since the script mutates a class the server rendered.

```tsx
import ThemeToggle from '@/components/ThemeToggle';

<ThemeToggle />; // light | dark | system
```

Drive it programmatically from anywhere:

```tsx
'use client';
import { useTheme } from '@heroui/react';

const { resolvedTheme, setTheme } = useTheme('system');
setTheme('dark');
```

## Why `--accent` is aliased

HeroUI v3 has **no** `--primary` or `--secondary` variable — its brand colour is `--accent`, and `--accent-hover` / `--accent-soft` are derived from it by HeroUI itself. `theme.css` sets `--accent: var(--primary)`, which keeps HeroUI components and Tailwind utilities on one palette. If you remove that bridge, HeroUI buttons will keep the stock blue while your utilities change colour.

## Rules

- No hardcoded colours in components. `bg-indigo-600`, `text-slate-500`, `#fff` are all violations — use a token.
- Colours never go in `constants/` or env. They are CSS, and CSS is the single source.
- `assets/css/lib.css` stays nearly empty; if you are writing a colour there, it belongs in `theme.css`.

## Verify

```bash
npm run build
grep -oE "\.bg-primary\{[^}]*\}" .next/static/chunks/*.css   # expect var(--primary)
```

Then toggle the theme switch and confirm the page recolours without a reload.
