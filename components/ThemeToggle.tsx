'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useTheme } from '@heroui/react';

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const;

/**
 * Light / dark / system switch.
 *
 * HeroUI's `useTheme` persists the choice to localStorage and writes the
 * resolved class (`.light` / `.dark`) plus `data-theme` onto <html>, which is
 * what `dark:` utilities and assets/css/theme.css key off.
 */

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme('system');
  // `useTheme` resolves from localStorage/`prefers-color-scheme` on the
  // client only, so the active state differs from the server render.
  // `useSyncExternalStore` returns the server snapshot (false) during
  // hydration and the client value right after — identical first HTML,
  // no effect-driven setState. `subscribe` is a no-op: the boolean is a
  // hydration gate, not reactive state.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive =
          mounted && value !== 'system' && resolvedTheme === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={label}
            aria-pressed={isActive}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
              isActive
                ? 'bg-primary-soft text-primary'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
