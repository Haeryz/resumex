<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repository Guidelines

## Project Structure & Module Organization

Application code lives in `src/app/` and follows the Next.js App Router layout. `layout.tsx` defines shared page chrome and metadata, `page.tsx` is the home route, and `globals.css` contains Tailwind imports and global theme styles. Put reusable UI in `src/components/`, shared utilities in `src/lib/`, and route-specific files beside their route under `src/app/`. Static files such as SVGs and images belong in `public/` and are referenced from `/filename.svg`.

## Build, Test, and Development Commands

This repository uses Bun 1.3.14; keep `bun.lock` in sync with dependency changes.

- `bun install` installs dependencies from the lockfile.
- `bun dev` starts the local development server at `http://localhost:3000`.
- `bun run lint` runs ESLint with Next.js Core Web Vitals and TypeScript rules.
- `bun run build` creates a production build and catches framework and type errors.
- `bun start` serves the completed production build.

Before changing Next.js APIs or conventions, consult the relevant documentation under `node_modules/next/dist/docs/`, as required above.

## Coding Style & Naming Conventions

Use TypeScript and strict typing. Match the existing style: two-space indentation, semicolons, double quotes, and trailing commas. Name React components in PascalCase, functions and variables in camelCase, and route folders in lowercase. Prefer the `@/*` alias for imports from `src/`. Use Tailwind utility classes for component styling and keep site-wide tokens in `globals.css`. Run `bun run lint` before submitting changes.

## Testing Guidelines

No automated test framework or coverage threshold is currently configured. At minimum, lint and build every change, then manually verify affected routes in development. When adding tests, colocate unit tests as `*.test.ts` or `*.test.tsx`; place browser-level flows in `e2e/`. Add the corresponding test script and framework configuration to `package.json` in the same change.

## Commit & Pull Request Guidelines

History currently contains only `Initial commit from Create Next App`, so no formal convention is established. Use short, imperative commit subjects such as `Add resume preview layout`; keep each commit focused. Pull requests should explain the purpose and implementation, list validation performed, and link related issues. Include before/after screenshots for visual changes and call out configuration, dependency, or migration impacts.

## Project Structure & Module Organization

A file's path must describe its responsibility — resolve the right file from the import path alone, without reading siblings.

src/
├─ app/
│  ├─ (marketing)/          # Route group, no URL segment
│  │  ├─ layout.tsx         # Marketing shell
│  │  ├─ page.tsx           # /
│  │  └─ components/       # Route-private UI ( prefix = excluded from routing)
│  ├─ (app)/                # Authenticated app shell
│  │  ├─ layout.tsx         # Sidebar + auth guard
│  │  └─ <route>/
│  │     ├─ page.tsx        # Server Component, composition only (< 80 lines)
│  │     ├─ actions.ts      # 'use server' mutations for this route
│  │     ├─ queries.ts      # RSC data fetchers (read-only)
│  │     ├─ loading.tsx     # Suspense fallback
│  │     ├─ error.tsx       # Error boundary
│  │     └─ _components/    # Route-private UI
│  └─ api/
│     └─ stripe/webhook/route.ts
├─ features/                # Cross-cutting domains, barrel-exported via index.ts
│  ├─ auth/                 # components/ hooks/ lib/ types.ts index.ts
│  ├─ db/                   # server.ts · browser.ts · admin.ts · queries/ · types.ts
│  ├─ stripe/               # server.ts · webhooks.ts · products.ts · types.ts
│  └─ ai/
├─ shared/                  # Generic primitives; NEVER imports from features/
│  ├─ ui/                   # Custom primitives only (daisyUI wraps go here if needed)
│  ├─ hooks/
│  └─ lib/                  # cn(), formatters, constants
└─ types/
public/                     # Static assets, referenced as /filename.svg


Rules:
- One concern per file: `page.tsx` = composition, `actions.ts` = mutations, `queries.ts` = reads, `schema.ts` = Zod.
- Route-private files live under `_components/`, `_hooks/`, `_lib/` inside the route (the `_` prefix excludes them from routing).
- Import cross-cutting domains through their barrel: `@/features/db`, never `@/features/db/server` directly from outside the feature.
- `shared/` has zero knowledge of any feature; features may import from `shared/`, never the reverse.
- `layout.tsx` defines shared chrome and metadata; `globals.css` holds the Tailwind import, daisyUI plugin, and theme tokens.
- Do NOT create a root-level `components/` or `utils/` dumping ground — route-specific UI stays in the route, generic UI in `shared/ui/`.

## daisyUI & "Never Reinvent the Wheel"

This project uses daisyUI v5 on Tailwind CSS v4. Before writing any UI, check in this order and stop at the first match:

1. **daisyUI component classes** — `btn`, `card`, `modal`, `drawer`, `dropdown`, `tabs`, `collapse` (accordion), `table`, `alert`, `badge`, `toast`, `stat`, `steps`, `toggle`, `checkbox`, `radio`, `range`, `select`, `input`, `file-input`, `navbar`, `footer`, `menu`, `breadcrumb`, `pagination`, `skeleton`, `loading`, `tooltip`, `carousel`, `chat`, `countdown`, `kbd`, `mask`, `swap`, `timeline`, `mockup-code/phone/window`. Full list: https://daisyui.com/docs/components. Prefer the daisyUI class over hand-rolled markup.
2. **Existing component** in `src/shared/ui/` or the relevant `src/features/<domain>/components/`.
3. **Only if neither exists**: create a new component, and compose daisyUI classes inside it rather than reinventing from primitives.

Hard rules:
- NEVER hand-roll: modals, dropdown menus, tabbed interfaces, accordions/collapses, tooltips, tables, form controls (input/select/checkbox/toggle/range/file), toasts/alerts, nav menus, pagination, breadcrumbs, skeletons, spinners, carousels. Use the daisyUI equivalent.
- NEVER copy a component from elsewhere in the repo — import it. Duplication is a bug.
- NEVER add a new UI dependency (Radix, Headless UI, shadcn, MUI, Ant Design, Chakra, etc.) without explicit instruction. daisyUI is the component layer.
- Styling: daisyUI component classes + Tailwind utilities. Theme via daisyUI themes in `globals.css` (`@plugin "daisyui" { themes: light --default, dark --prefersdark; }`); use semantic tokens (`bg-base-100`, `text-base-content`, `bg-primary`, `border-base-300`), not hardcoded hex values.
- Tailwind v4 note: there is NO `tailwind.config.js`. Configuration lives in CSS via `@theme` / `@plugin`. Do not create or edit a JS config file.
- If a daisyUI MCP server is configured in `.mcp.json`, use it to generate component markup rather than writing classes from memory.

## Build, Test, and Development Commands

This repository uses Bun 1.3.14; keep `bun.lock` in sync with dependency changes.

- `bun install` — install dependencies from the lockfile.
- `bun dev` — start the dev server at `http://localhost:3000` (Turbopack).
- `bun run lint` — ESLint with Next.js Core Web Vitals + TypeScript rules.
- `bun run build` — production build; catches framework and type errors.
- `bun start` — serve the completed production build.

Run `bun run lint && bun run build` before submitting changes. Before changing Next.js APIs or conventions, consult the relevant doc under `node_modules/next/dist/docs/` (required above).

## Coding Style & Naming Conventions

TypeScript, strict mode. Match existing style: two-space indent, semicolons, double quotes, trailing commas. PascalCase for React components, camelCase for functions/variables, lowercase-kebab for route folders. Prefer the `@/*` alias for imports from `src/`. Put `'use server'` at the top of `actions.ts` files; use `'use client'` only when a component needs browser APIs or React state. Keep `page.tsx` under ~80 lines — push logic into `actions.ts` / `queries.ts` / feature modules.

## Data & Payments Conventions

- Supabase: `@/features/db/server` in RSC + server actions; `@/features/db/browser` in `'use client'`; `@/features/db/admin` (service role) only in the Stripe webhook route and scheduled jobs — never in user-facing code.
- `middleware.ts` at the project root refreshes the Supabase session — keep it there, do not nest it.
- Stripe: all SDK calls go through `@/features/stripe/server`; the webhook route parses the raw body (`await req.text()`), verifies the signature, and dispatches to `@/features/stripe/webhooks`. Price/plan IDs live in `@/features/stripe/products` — single source of truth for both pricing page and webhook handler.

## Testing Guidelines

No automated test framework is configured yet. At minimum, lint and build every change, then manually verify affected routes in dev. When adding tests, colocate unit tests as `*.test.ts` / `*.test.tsx` next to the file under test; place browser-level flows in `e2e/`. Add the test script and framework config to `package.json` in the same change.

## Commit & Pull Request Guidelines

History currently holds only `Initial commit from Create Next App`, so no formal convention is established yet. Use short, imperative subjects (`Add resume preview layout`); keep each commit focused. Pull requests should explain purpose and implementation, list validation performed, and link related issues. Include before/after screenshots for visual changes and call out configuration, dependency, or migration impacts.

## Agent Workflow

- Read this file and the relevant `node_modules/next/dist/docs/` guide before editing — don't rely on training-data defaults.
- Before creating a new file, confirm no existing file already does the job: search `src/shared/`, `src/features/`, and the daisyUI component list first.
- Before writing any UI, apply the daisyUI lookup order above — do not hand-roll components that daisyUI already ships.
- Edit files in place; don't rewrite unrelated code. Keep diffs minimal and reviewable.
- Don't introduce new dependencies, new UI libraries, or new folder conventions without explicit instruction.
- After edits: run `bun run lint` and `bun run build`; fix everything before reporting done.