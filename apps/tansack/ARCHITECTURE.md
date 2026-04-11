---
clean-claude: architecture-reference
version: 1
created: 2026-04-11
updated: 2026-04-11
approved-by: pending
scope: apps/tansack
based-on-design: specs/design/design-v1.md
---

# Tansack — architecture reference

Reference for the **campaigns** vertical slice and future features in `@clean-starter/tansack`. Align new work with this document; propose a version bump and `updated` date when patterns change.

## Pattern: lean hexagonal (frontend)

Dependencies point **inward** toward pure domain logic.

| Layer | Location | Rules |
|--------|-----------|--------|
| **Domain** | `src/domain/**` | Pure TypeScript only. **No** `react`, **no** `@tanstack/*`, **no** `window` / `localStorage`. Business rules and data shapes live here. |
| **Driving adapters (UI + routes)** | `src/features/**`, `src/routes/**` | React, TanStack Router, composition. Route files stay thin; screens live under `features/`. |
| **Driven adapters (data / I/O)** | `src/api/**`, optional `src/lib/**` | Mock store, HTTP later, `localStorage` adapters. Maps external shapes to domain types at boundaries. |
| **Composition** | `src/providers/**`, `src/router.tsx`, `src/routes/__root.tsx` | Wiring only (`QueryClientProvider`, devtools, root layout). |

Orchestration (debouncing, Query hooks, merging queries) belongs in **`src/features/**`**, not in domain.

## Folder conventions

```
src/
  domain/                 # Pure: result, campaign/* (types, errors, validation, counts, winner, seed)
  api/campaigns/          # Mock store, async handlers, query keys, seed-storage adapter
  features/campaigns/
    hooks/                 # useX hooks: TanStack Query + domain calls
    pages/                 # Route-facing page components (testable without file-route noise)
  routes/                  # TanStack Router file routes; layouts with Outlet
  lib/                     # Shared infra helpers (e.g. query client factory)
  providers/               # AppProviders, cross-cutting React providers
```

**Monorepo UI:** reusable, design-system-level **presentational** building blocks live in `packages/ui` (e.g. `components/patterns/*`), exported from `packages/ui/src/index.ts`. Tansack owns product copy, domain types, and feature-specific composition.

## Naming

- **Modules:** `camelCase` file names for domain and hooks (e.g. `validation.ts`, `useCampaignList.ts`).
- **React components / pages:** `PascalCase` (e.g. `ControlTowerPage.tsx`).
- **Routes:** TanStack file-route names (`index.tsx`, `new.tsx`, `$campaignId/ab-review.tsx`).
- **Branded IDs / types:** `PascalCase` types with small constructors in `campaign.types.ts` (e.g. `toCampaignId`).
- **Query keys:** centralized factory in `api/campaigns/query-keys.ts` (`campaignKeys`).

## Imports and aliases

- Prefer `#/…` for app source (maps to `./src/*` via `tsconfig` `paths` and Vitest `resolve.alias`).
- `verbatimModuleSyntax` / strict mode: keep imports type-only where appropriate.

## `Result<T, E>` (errors as values)

- Canonical type and helpers live in `src/domain/result.ts`: `Result`, `ok`, `err`, `mapResult`, `flatMapResult`.
- Domain validation and command preconditions return **`Result`**; use **discriminated** error ADTs (`_tag` unions in `campaign.errors.ts`).
- **Do not** use `throw` for expected business failures in domain or for validation that the UI is meant to handle.
- UI/features branch on `result.ok` and surface messages (e.g. `role="alert"` for form/review errors).

## TanStack Query + mock store

- **Mutable mock state** is centralized in `src/api/campaigns/mock-store.ts` (sync API, `resetMockStore` for tests).
- **Async facades** in `src/api/campaigns/mock-handlers.ts` wrap sync store with `Promise.resolve` so `queryFn` / `mutationFn` match a future HTTP shape.
- **Hooks** (e.g. `useCampaignList`) use `useQuery` / `useMutation` with those facades — **not** direct store imports in pages.
- **Query keys:** hierarchical `campaignKeys` in `query-keys.ts`; mutations invalidate or refetch per design.
- **`QueryClient`:** `createAppQueryClient()` in `src/lib/query-client.ts`; tests use `createTestQueryClient()` with stable defaults.
- **`AppProviders`:** wraps the app with `QueryClientProvider`; devtools loaded only in dev (lazy).

## Testing patterns

- **Colocation:** `*.test.ts` next to `*.ts`, `*.test.tsx` next to `*.tsx`.
- **Domain:** pure unit tests — no React, no mock store unless testing pure functions that accept data.
- **API/store:** assert state transitions, validation gates, and key-related behavior where applicable.
- **Hooks:** `renderHook` + `QueryClientProvider` wrapper using `createTestQueryClient()`; `afterEach` → `resetMockStore()` when tests mutate campaigns.
- **Pages:** Testing Library + provider wrapper; assert behavior and a11y roles, not implementation details.
- **Routes:** smoke tests colocated under `src/routes/**` (e.g. `index.test.tsx`). Heavy behavior stays on `features/campaigns/pages/*.test.tsx`.

### Router: excluding tests from the route tree

TanStack Start/Vite plugin is configured so **test files are not treated as routes**:

- `vite.config.ts` → `tanstackStart({ router: { routeFileIgnorePattern: String.raw\`\\.test\\.(tsx|ts)$\` } })`

Without this, `*.test.tsx` files under `routes/` would be picked up as route modules.

**Do not hand-edit** `src/routeTree.gen.ts` — it is generated.

## `packages/ui` patterns (shared)

- **Patterns** live under `packages/ui/src/components/patterns/` (e.g. `MetricStat`, `StickyPreviewPanel`, `GoogleAdsPreview`, `StatusPill`, `SegmentToggleGroup`, `SeedBadge`, `EmptyState`, `ImageTiles`).
- Components are **presentational**: props in, no campaign domain imports. Pair each with `.stories.tsx` and `.test.tsx` where applicable.
- **Rule:** if another app could reuse it without campaign domain types, it belongs in `packages/ui`; otherwise keep it in Tansack `features/`.

## Key ADRs (summary)

| ID | Decision | Rationale |
|----|-----------|-----------|
| **ADR-001** | Mock “backend” behind TanStack Query, not page-level `useState` | Swap `mock-handlers` for real HTTP without rewriting screens; consistent caching and loading states. |
| **ADR-002** | Google Ads rows = presentation contract + domain value type; no real Google API in V1 | Safe, testable UI; “validate & send” only mutates mock store / status. |
| **ADR-003** | Winner and seed logic pure in domain | Deterministic tests; metrics normalization and tie-break live in `winner.ts` / `seed.ts`. |
| **ADR-004** | Split `packages/ui` vs `apps/tansack` | UI kit vs feature shells, routing, and product language. |

Full rationale: `specs/design/design-v1.md` (ADR section).

## Definition of done (architecture compliance)

- No React or TanStack imports under `src/domain/**`.
- No `any`; strict TypeScript on touched code.
- Expected failures use `Result`, not `throw`, in domain and validation paths.
- New routes listed in the design’s URL map; tests excluded via `routeFileIgnorePattern`.
- New shared visuals favor `packages/ui` when reusable.

## Changelog

- **v1** — Initial capture after Campaign Ads V1 slice (`design-v1.md` + implemented `domain`, `api/campaigns`, `features/campaigns`, route tests, UI patterns).
