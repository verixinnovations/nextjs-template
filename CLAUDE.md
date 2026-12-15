Follow [AGENTS.md](AGENTS.md) — it is the canonical rule set for this repo.

Quick reference:

- Layers: `app/` (routes only) → `lib/hooks/` (TanStack Query) → `services/` (only network code) → `ApiService.run`.
- Suffixes are the layer: `.service.ts`, `.utils.ts`, `.hook.ts`, `.d.ts`. Components are bare `PascalCase.tsx`.
- Alias `@/*` = repo root.
- Run `npm run format && npm run lint && npm run typecheck` before reporting done.

Recipes for common tasks are in [docs/RECIPES.md](docs/RECIPES.md). Scaffolding skills live in `.claude/skills/`.
