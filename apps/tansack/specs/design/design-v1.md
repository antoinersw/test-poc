---
version: "1.0.0"
status: draft
author: architect
created: 2026-04-11
parent: null
based_on: "PO brief — Campaign Ads V1 (UI-only, embedded in design request)"
feature: campaigns-ads-v1-ui
---

# Design: Campaign Ads V1 (UI-only, mock data)

> Technical approach for the TanStack Start app `@clean-starter/tansack` plus shared primitives in `@clean-starter/ui`. No backend, no Google Ads API. Human validation gates are explicit UI actions backed by in-memory state and optional `localStorage` persistence.

## Architecture reference

**Architecture Reference:** none in `.clean-claude/context.json` (`architectureRef: null`) — this design establishes the initial **campaign** bounded-context layout for `apps/tansack`. After the first vertical slice ships, propose a single `clean-claude: architecture-reference` guide for the monorepo.

**Patterns applied (new for this feature):**

- **Lean hexagonal (frontend):** `src/domain/**` is pure (no `react`, no `@tanstack/*`, no `localStorage`). Application orchestration lives in `src/features/**` hooks and route shells. Mock “API” and persistence adapters live in `src/api/**`.
- **Errors as values:** domain validation and invariants return `Result<T, E>` (see `Result` shape below). No `throw` for expected business failures.
- **Server-shaped state via TanStack Query:** even mocks use `useQuery` / `useMutation` with `queryFn` / `mutationFn` hitting an in-memory module (and optional `localStorage` adapter) so future HTTP wiring is a swap of the adapter, not a rewrite of screens.

## CRAFT principles applied

- [x] Strict TypeScript (no `any`; use `unknown` + narrowing at boundaries)
- [x] `Result<T, E>` for domain validation and command preconditions (no `throw` for business cases)
- [x] Domain isolated from frameworks (no React / TanStack imports under `src/domain/**`)
- [x] Tests colocated: `*.test.ts` next to `*.ts`; `*.test.tsx` next to `*.tsx` (Vitest + Testing Library)
- [x] Single responsibility per module (split counters, winner logic, seed derivation)

## Architecture decision records (ADR)

### ADR-001 — Mock “backend” as adapter behind Query, not `useState` at page root

**Context:** V1 has no HTTP API but needs a credible path to real data later.

**Decision:** Centralize mutable mock state in `src/api/campaigns/mock-store.ts`. Expose read/write through async functions used as TanStack Query `queryFn` / mutation `mutationFn`. UI hooks/pages depend on Query, not on the store directly.

**Consequences:** ✅ Future swap to REST/GraphQL is localized. ⚠️ Small boilerplate vs raw `useState`.

### ADR-002 — Google Ads rows are a presentation contract, not an integration

**Context:** PO requires “exact preview” rows (headline, URL, description).

**Decision:** Model `GoogleAdsDraftRow` as a value type in domain; render with a shared `@clean-starter/ui` presentation component. “Validate & send” only transitions campaign state in the mock store (e.g. to `in_validation`); **never** invokes a Google client.

**Consequences:** ✅ Clear testable contract. ✅ No secret management. ⚠️ Must label UI as mock in devtools copy if needed (optional).

### ADR-003 — Winner + seed logic is pure domain

**Context:** Analytics must highlight a winner and surface a “seed” for future campaigns.

**Decision:** Implement `computeVariantSegmentScores` and `pickWinner` as pure functions over immutable snapshots. Optional persistence of seeds via `localStorage` lives in `src/api/campaigns/seed-storage.ts` (adapter), not in domain.

**Consequences:** ✅ Unit-testable without React. ⚠️ Define tie-breaking explicitly (below).

### ADR-004 — UI split: `packages/ui` vs `apps/tansack`

**Context:** Storybook already lives in `packages/ui`.

**Decision:**

| Location | Owns |
|----------|------|
| `packages/ui` | Reusable, design-system-level **primitives and dumb patterns**: metric tile, sticky preview panel shell, Google Ads preview row, status pill, segment chip/toggle group (presentational). |
| `apps/tansack` | **Feature shells**, route wiring, Query hooks, mock adapters, domain, copy tied to “campaigns” product language. |

**Rule:** If another app could reuse it without importing campaign domain types, it belongs in `packages/ui`.

## Routing (TanStack Router file routes)

> Router codegen (`src/routeTree.gen.ts`) updates when files under `src/routes/` are added; do not hand-edit generated output.

Proposed URL map:

| URL | File | Purpose |
|-----|------|---------|
| `/` | `src/routes/index.tsx` | Keep existing landing; add a minimal CTA link to `/campaigns` (modify). |
| `/campaigns` | `src/routes/campaigns/index.tsx` | Control tower — list + aggregates header. |
| `/campaigns/new` | `src/routes/campaigns/new.tsx` | New campaign configuration + live preview. |
| `/campaigns/analytics` | `src/routes/campaigns/analytics.tsx` | Variant × segment performance, winner, seed badge/copy. |
| `/campaigns/$campaignId/ab-review` | `src/routes/campaigns/$campaignId/ab-review.tsx` | Human gate — edit variants + Ads drafts; Validate & send / Reject. |

**Layout:** `src/routes/campaigns/route.tsx` provides a local sub-nav (`Outlet` + links) scoped to the campaigns area only.

## Domain model (pure modules)

**Branded IDs (example):**

```typescript
export type CampaignId = string & { readonly __brand: 'CampaignId' };
export type VariantId = string & { readonly __brand: 'VariantId' };
```

**Enumerations / unions:**

- `CampaignStatus`: `'draft' | 'in_validation' | 'live'`
- `CampaignIntent`: `'urgency' | 'pro_search'`
- `SegmentCode`: `'csp_plus' | 'mass_market' | 'senior' | 'pro_b2b'`
- `AbStrategy`: `'split_even' | 'control_one' | 'custom_weights'` (V1: implement `split_even` + `control_one`; stub `custom_weights` as disabled in UI with tooltip — still parse-safe in types)

**Core records:**

```typescript
export type GeoRadiusKm = number & { readonly __brand: 'GeoRadiusKm' };

export type NewCampaignConfig = {
  readonly targetSite: string;
  readonly service: string;
  readonly zoneLabel: string;
  readonly radiusKm: GeoRadiusKm;
  readonly intent: CampaignIntent;
  readonly budgetEur: number;
  readonly segments: ReadonlySet<SegmentCode>;
  readonly abStrategy: AbStrategy;
  readonly variantCount: number;
};

export type VariantCreative = {
  readonly id: VariantId;
  readonly label: string;
  readonly heroText: string;
  readonly ctaText: string;
  readonly localBadgeText: string;
  readonly heroImageUrl: string;
};

export type GoogleAdsDraftRow = {
  readonly id: string;
  readonly headline: string;
  readonly finalUrl: string;
  readonly description: string;
};

export type Campaign = {
  readonly id: CampaignId;
  readonly status: CampaignStatus;
  readonly config: NewCampaignConfig;
  readonly variants: readonly VariantCreative[];
  readonly adsDraftRowsByVariantId: Readonly<Record<string, readonly GoogleAdsDraftRow[]>>;
  readonly createdAtIso: string;
  readonly updatedAtIso: string;
};

export type CampaignMetricsSnapshot = {
  readonly campaignId: CampaignId;
  /** Impressions / clicks / cost per variant×segment for V1 mocks */
  readonly cells: readonly {
    readonly variantId: VariantId;
    readonly segment: SegmentCode;
    readonly impressions: number;
    readonly clicks: number;
    readonly costEur: number;
  }[];
};

export type PerformanceCellScore = {
  readonly variantId: VariantId;
  readonly segment: SegmentCode;
  readonly ctr: number;
  readonly cpcEur: number;
  readonly normalizedScore: number;
};

export type WinnerKey = {
  readonly variantId: VariantId;
  readonly segment: SegmentCode;
};

export type CampaignSeed = {
  readonly id: string;
  readonly sourceCampaignId: CampaignId;
  readonly winner: WinnerKey;
  readonly label: string;
  readonly suggestedCreatives: Pick<VariantCreative, 'heroText' | 'ctaText' | 'localBadgeText'>[];
};
```

## Result type and error ADTs

**Canonical `Result` (align with stack skills):**

```typescript
export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
```

**`CampaignConfigError` — configuration form / draft validation:**

| `_tag` | Meaning |
|--------|---------|
| `MissingTargetSite` | Empty or whitespace target site |
| `MissingService` | Empty service |
| `InvalidRadius` | Radius outside allowed range (define 1–100 km in domain constant) |
| `InvalidBudget` | Budget ≤ 0 or above max cap (define e.g. 1_000_000 EUR) |
| `NoSegmentsSelected` | `segments` empty |
| `InvalidVariantCount` | Not in [2, 5] (PO-friendly bounds; tune in one constant) |
| `InvalidUrlTemplate` | If URL pattern generation fails pattern parse (optional V1) |

**`AbReviewError` — human gate:**

| `_tag` | Meaning |
|--------|---------|
| `CampaignNotFound` | Unknown id |
| `WrongStatus` | Not editable from current status (e.g. already `live`) |
| `EmptyCreativeField` | Hero/CTA/badge/image URL empty where required |
| `EmptyAdsRow` | A draft row has empty headline/URL/description |

**`CommandRejected` — explicit rejections (no throw):**

- `SendValidationRejected` — user clicked reject or closed without validating (surface as state transition to `draft` with audit note optional V1)

## Pure domain functions (contracts)

Implement in separate files for testability:

| Module | Responsibility |
|--------|----------------|
| `counts.ts` | `estimateUrlCount(config): number` — deterministic formula from config (document formula in file comment; e.g. base URLs × segment weights × intent multiplier — **must be pure and tested**) |
| `counts.ts` | `countSegmentVariantCombinations(config): number` — `segments.size * variantCount` with explicit handling of `AbStrategy` if it changes effective variants |
| `validation.ts` | `validateNewCampaignConfig(input): Result<NewCampaignConfig, CampaignConfigError>` |
| `validation.ts` | `validateAbReview(campaign, drafts): Result<void, AbReviewError>` |
| `winner.ts` | `derivePerformanceCells(snapshot): PerformanceCellScore[]` — CTR = clicks/impressions (guard impressions = 0) |
| `winner.ts` | `normalizeScores(scores): PerformanceCellScore[]` — min-max per campaign snapshot |
| `winner.ts` | `pickWinner(scores): Result<WinnerKey, { _tag: 'NoData' } \| { _tag: 'AmbiguousTie'; candidates: WinnerKey[] }>` — **tie-break:** highest normalizedScore, then higher CTR, then lexicographic variant id, then segment enum order |
| `seed.ts` | `buildSeedFromWinner(campaign, winner, scores): CampaignSeed` — produces human-readable `label` + `suggestedCreatives` (copy from winning variant, trimmed) |

**Rule:** Domain functions never read `window` or `localStorage`.

## Mock data & Query integration

**In-memory store module** (`src/api/campaigns/mock-store.ts`):

- Holds `Campaign[]`, `CampaignMetricsSnapshot[]`, optional `CampaignSeed[]` history.
- Exposes synchronous getters for tests and async facades (`Promise.resolve`) for query fns to mimic latency **optionally** via `setTimeout(0)` (keep deterministic default for tests).

**Query keys (hierarchical):**

```typescript
export const campaignKeys = {
  all: ['campaigns'] as const,
  list: () => [...campaignKeys.all, 'list'] as const,
  detail: (id: CampaignId) => [...campaignKeys.all, 'detail', id] as const,
  metrics: (id: CampaignId) => [...campaignKeys.all, 'metrics', id] as const,
  seeds: () => [...campaignKeys.all, 'seeds'] as const,
};
```

**Mutations (V1 semantics):**

- `createDraftCampaign` — from `NewCampaignConfig` + generated placeholder variants/ads drafts (deterministic generator for tests).
- `updateAbReview` — replace creatives + ads rows while `draft` or `in_validation`.
- `submitForValidation` — transitions to `in_validation` only when `validateAbReview` returns `ok`; **no external call**.
- `rejectCampaign` — reset to `draft` or mark `draft` with cleared submission flags (pick one; default **stay `draft`** and clear `submittedAt`).
- `promoteToLive` — mock “approval” promoting `in_validation` → `live` (could be same button as validate in V1 per PO wording).

**Optional persistence adapter** (`src/api/campaigns/seed-storage.ts`):

- `loadSeeds(): Result<CampaignSeed[], StorageCorruptError>`
- `saveSeeds(seeds: readonly CampaignSeed[]): Result<void, StorageWriteError>`
- Uses `localStorage` key `clean-starter.campaign-seeds.v1` (namespaced). **Feature-flag** via env or constant `ENABLE_SEED_PERSISTENCE` default `false` in dev unless enabled.

## UI/UX specifications

### 1) New campaign — configuration form

- Form layout: single column on small screens; on `lg+`, two columns with **bottom-right** live preview using `StickyPreviewPanel` from UI package.
- Fields: target site, service, zone + radius (slider + numeric), intent (segmented control), budget (currency EUR), segments (multi-select chips), A/B strategy + variant count.
- **Live preview metrics:** show `estimateUrlCount` and `countSegmentVariantCombinations` updated on debounced field change (300ms) — debounce lives in hook (`src/features/campaigns/useNewCampaignForm.ts`), not domain.
- Primary CTA: **“Save draft”** only creates in-memory draft via mutation; **no** “publish” without review route.

### 2) A/B edition — human gate

- Tabs or accordion per variant for creative fields.
- Below: table/list of `GoogleAdsDraftRow` per variant with inline editing (controlled inputs).
- Actions: **Validate & send** (runs `validateAbReview` → mutation `submitForValidation`) and **Reject** (mutation `rejectCampaign`). Disable send when `Result` is error; show inline error summary using accessible `role="alert"` region.

### 3) Active campaigns — control tower

- Header aggregates: total campaigns, count by status, **weighted average CPC** across `live` campaigns (define formula in domain helper `aggregateAverageCpc(liveCampaigns, metrics[])`).
- Table columns: name/label (derive from site + service), status (`StatusPill`), avg CPC, last updated, actions (Review / Analytics).

### 4) Analytics & feedback loop

- Heatmap-style grid or sortable table: variant × segment with CTR, CPC, normalized score.
- **Winner highlight:** use `pickWinner`; if `AmbiguousTie`, show “Tie — manual review” banner (no automatic seed badge).
- **Seed badge:** when winner resolved, render `SeedBadge` (UI) with copy-to-clipboard of JSON seed payload (`CampaignSeed`).

## Dependency changes

| Package | Location | Action |
|---------|----------|--------|
| `@tanstack/react-query` | `apps/tansack/package.json` | Add dependency |
| `@tanstack/react-query-devtools` | `apps/tansack/package.json` | Optional devDependency (gated behind `import.meta.env.DEV`) |

**Provider wiring:** wrap `children` inside `QueryClientProvider` in `src/routes/__root.tsx` **or** a tiny `src/providers/AppProviders.tsx` imported by `__root` — prefer dedicated provider module for testability.

## Test specifications (BDD-style behaviors)

**Domain (`*.test.ts`):**

- `validation`: rejects missing site; accepts minimal valid config; rejects zero segments.
- `counts`: known fixture → exact URL count; segment×variant count matches table.
- `winner`: impressions zero handled; normalization bounds; tie-break order deterministic.
- `seed`: winner produces stable `suggestedCreatives` for snapshot.

**API/store (`*.test.ts`):**

- Mutations invalidate correct query keys; `submitForValidation` forbidden when creative invalid.

**Hooks (`*.test.ts`):**

- Debounced preview updates (use fake timers).
- Query hook reflects store changes after mutation.

**Components (`*.test.tsx`):**

- Preview panel renders metrics from props (no domain imports in UI package tests).
- A/B page shows alert when validation fails.

**Routes:** keep route files thin; behavior tests target exported page components colocated under `src/features/campaigns/pages/*.tsx`.

## Execution plan (waves)

### Wave 1 — Domain foundation (sequential within wave)

- Implement `Result`, errors, types, validation, counts, winner, seed modules + tests.

### Wave 2 — Mock store + Query wiring

- `mock-store`, query/mutation fns, `query-client` factory, `AppProviders`, `__root` wrap + tests.

### Wave 3 — `packages/ui` primitives

- Add presentational components + Storybook stories + tests; export from `src/index.ts`.

### Wave 4 — Campaign routes shell

- `campaigns/route.tsx` layout + sub-nav; stub child routes.

### Wave 5 — New campaign flow

- `new.tsx` + `NewCampaignPage` + form hook + tests.

### Wave 6 — A/B review flow

- `$campaignId/ab-review.tsx` + page + tests; wire mutations.

### Wave 7 — Control tower + analytics + polish

- `campaigns/index.tsx`, `analytics.tsx`, aggregates, winner UI, optional seed persistence.

---

## Implementation checklist

### Files to CREATE — `apps/tansack`

| File | Wave | Type | Description |
|------|------|------|-------------|
| `apps/tansack/src/domain/result.ts` | 1 | domain | `Result`, `ok`, `err`, small helpers (`map`, `flatMap` optional) |
| `apps/tansack/src/domain/result.test.ts` | 1 | test | Constructor and helper laws |
| `apps/tansack/src/domain/campaign/campaign.types.ts` | 1 | domain | Brands, unions, core records |
| `apps/tansack/src/domain/campaign/campaign.types.test.ts` | 1 | test | Type guard / factory tests if any runtime validators |
| `apps/tansack/src/domain/campaign/campaign.errors.ts` | 1 | domain | Error ADTs + narrowing helpers |
| `apps/tansack/src/domain/campaign/campaign.errors.test.ts` | 1 | test | Exhaustive `_tag` tests |
| `apps/tansack/src/domain/campaign/validation.ts` | 1 | domain | Config + AB review validation |
| `apps/tansack/src/domain/campaign/validation.test.ts` | 1 | test | Given/When/Then cases |
| `apps/tansack/src/domain/campaign/counts.ts` | 1 | domain | URL + combination estimates |
| `apps/tansack/src/domain/campaign/counts.test.ts` | 1 | test | Table-driven counts |
| `apps/tansack/src/domain/campaign/winner.ts` | 1 | domain | Scores, normalize, pick winner |
| `apps/tansack/src/domain/campaign/winner.test.ts` | 1 | test | Ties + edge metrics |
| `apps/tansack/src/domain/campaign/seed.ts` | 1 | domain | `buildSeedFromWinner` |
| `apps/tansack/src/domain/campaign/seed.test.ts` | 1 | test | Stable seed content |
| `apps/tansack/src/api/campaigns/query-keys.ts` | 2 | infra | Query key factory |
| `apps/tansack/src/api/campaigns/query-keys.test.ts` | 2 | test | Key stability |
| `apps/tansack/src/api/campaigns/mock-store.ts` | 2 | infra | In-memory state + CRUD |
| `apps/tansack/src/api/campaigns/mock-store.test.ts` | 2 | test | State transitions |
| `apps/tansack/src/api/campaigns/mock-handlers.ts` | 2 | infra | Async query/mutation facades |
| `apps/tansack/src/api/campaigns/mock-handlers.test.ts` | 2 | test | Deterministic responses |
| `apps/tansack/src/api/campaigns/seed-storage.ts` | 2 | infra | Optional `localStorage` adapter |
| `apps/tansack/src/api/campaigns/seed-storage.test.ts` | 2 | test | Mock `localStorage` |
| `apps/tansack/src/lib/query-client.ts` | 2 | infra | `createAppQueryClient()` |
| `apps/tansack/src/lib/query-client.test.ts` | 2 | test | Defaults suitable for tests |
| `apps/tansack/src/providers/AppProviders.tsx` | 2 | ui | `QueryClientProvider` (+ devtools optional) |
| `apps/tansack/src/providers/AppProviders.test.tsx` | 2 | test | Renders children |
| `apps/tansack/src/features/campaigns/pages/NewCampaignPage.tsx` | 5 | feature | Composer for form + preview |
| `apps/tansack/src/features/campaigns/pages/NewCampaignPage.test.tsx` | 5 | test | BDD: preview updates |
| `apps/tansack/src/features/campaigns/pages/AbReviewPage.tsx` | 6 | feature | Variant + ads editor |
| `apps/tansack/src/features/campaigns/pages/AbReviewPage.test.tsx` | 6 | test | BDD: disabled send on invalid |
| `apps/tansack/src/features/campaigns/pages/ControlTowerPage.tsx` | 7 | feature | List + aggregates |
| `apps/tansack/src/features/campaigns/pages/ControlTowerPage.test.tsx` | 7 | test | BDD: renders rows |
| `apps/tansack/src/features/campaigns/pages/AnalyticsPage.tsx` | 7 | feature | Grid + winner + seed |
| `apps/tansack/src/features/campaigns/pages/AnalyticsPage.test.tsx` | 7 | test | BDD: winner highlight |
| `apps/tansack/src/features/campaigns/hooks/useNewCampaignForm.ts` | 5 | feature | Form state + debounced derived counts |
| `apps/tansack/src/features/campaigns/hooks/useNewCampaignForm.test.ts` | 5 | test | Debounce + Result surfacing |
| `apps/tansack/src/features/campaigns/hooks/useCampaignList.ts` | 7 | feature | `useQuery` list + aggregates |
| `apps/tansack/src/features/campaigns/hooks/useCampaignList.test.ts` | 7 | test | Loading/success |
| `apps/tansack/src/features/campaigns/hooks/useAbReviewController.ts` | 6 | feature | Local edits + mutations |
| `apps/tansack/src/features/campaigns/hooks/useAbReviewController.test.ts` | 6 | test | Mutation side-effects |
| `apps/tansack/src/features/campaigns/hooks/useAnalyticsBoard.ts` | 7 | feature | Metrics query + winner derivation |
| `apps/tansack/src/features/campaigns/hooks/useAnalyticsBoard.test.ts` | 7 | test | Tie banner branch |
| `apps/tansack/src/routes/campaigns/route.tsx` | 4 | route | Layout + `Outlet` + sub-nav |
| `apps/tansack/src/routes/campaigns/route.test.tsx` | 4 | test | Nav links present |
| `apps/tansack/src/routes/campaigns/index.tsx` | 7 | route | Control tower entry |
| `apps/tansack/src/routes/campaigns/index.test.tsx` | 7 | test | Smoke render via router test utils |
| `apps/tansack/src/routes/campaigns/new.tsx` | 5 | route | File route → `NewCampaignPage` |
| `apps/tansack/src/routes/campaigns/new.test.tsx` | 5 | test | Smoke |
| `apps/tansack/src/routes/campaigns/analytics.tsx` | 7 | route | File route → `AnalyticsPage` |
| `apps/tansack/src/routes/campaigns/analytics.test.tsx` | 7 | test | Smoke |
| `apps/tansack/src/routes/campaigns/$campaignId/ab-review.tsx` | 6 | route | File route → `AbReviewPage` |
| `apps/tansack/src/routes/campaigns/$campaignId/ab-review.test.tsx` | 6 | test | Smoke |

### Files to MODIFY — `apps/tansack`

| File | Wave | Changes |
|------|------|---------|
| `apps/tansack/package.json` | 2 | Add `@tanstack/react-query`; optional devtools |
| `apps/tansack/src/routes/__root.tsx` | 2 | Wrap `children` with `AppProviders` |
| `apps/tansack/src/routes/index.tsx` | 4 | Link/CTA to `/campaigns` |
| `apps/tansack/src/routeTree.gen.ts` | — | **Do not edit** (regenerated by CLI/plugin) |

### Files to CREATE — `packages/ui`

| File | Wave | Type | Description |
|------|------|------|-------------|
| `packages/ui/src/components/patterns/MetricStat.tsx` | 3 | ui | Label + value slot |
| `packages/ui/src/components/patterns/MetricStat.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/MetricStat.test.tsx` | 3 | test | Renders label/value |
| `packages/ui/src/components/patterns/StickyPreviewPanel.tsx` | 3 | ui | Sticky bottom-right panel shell |
| `packages/ui/src/components/patterns/StickyPreviewPanel.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/StickyPreviewPanel.test.tsx` | 3 | test | Position/slot |
| `packages/ui/src/components/patterns/GoogleAdsPreview.tsx` | 3 | ui | Headline/URL/description preview |
| `packages/ui/src/components/patterns/GoogleAdsPreview.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/GoogleAdsPreview.test.tsx` | 3 | test | Text rendering |
| `packages/ui/src/components/patterns/StatusPill.tsx` | 3 | ui | Maps status → visual variant |
| `packages/ui/src/components/patterns/StatusPill.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/StatusPill.test.tsx` | 3 | test | Variant classes/roles |
| `packages/ui/src/components/patterns/SegmentToggleGroup.tsx` | 3 | ui | Accessible multi-select chips |
| `packages/ui/src/components/patterns/SegmentToggleGroup.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/SegmentToggleGroup.test.tsx` | 3 | test | Keyboard/mouse |
| `packages/ui/src/components/patterns/SeedBadge.tsx` | 3 | ui | Badge + optional copy button |
| `packages/ui/src/components/patterns/SeedBadge.stories.tsx` | 3 | story | Storybook |
| `packages/ui/src/components/patterns/SeedBadge.test.tsx` | 3 | test | Copy interaction mocked |

### Files to MODIFY — `packages/ui`

| File | Wave | Changes |
|------|------|---------|
| `packages/ui/src/index.ts` | 3 | Export new pattern components + prop types |
| `packages/ui/package.json` | 3 | Add `"test": "vitest run"` (or align with existing Storybook vitest) so CI can run pattern tests |

### Files to MOVE

| From | To | Wave |
|------|-----|------|
| — | — | — |

### Summary

| Category | Count |
|----------|-------|
| Files to CREATE (`apps/tansack`) | 52 |
| Files to MODIFY (`apps/tansack`) | 3 |
| Files to CREATE (`packages/ui`) | 18 |
| Files to MODIFY (`packages/ui`) | 2 |
| **TOTAL** | **75** |

---

## Definition of done

- [ ] All checklist files exist and are wired per routes table
- [ ] Domain folder has **zero** React/TanStack imports
- [ ] No `any`; ESLint/TS clean for touched packages
- [ ] No `throw` in domain for expected validation failures (`Result` only)
- [ ] No Google Ads API calls; “Validate & send” only mutates mock store
- [ ] Vitest green for `apps/tansack` and `packages/ui` (after test script added)
- [ ] Storybook stories exist for each new `packages/ui` pattern

## Changelog

- **1.0.0** — Initial design from PO brief (UI-only campaigns V1).

---

**Do you approve this design?** Reply with **Approve and proceed to implementation**, **Request changes** (note what to adjust), or **Cancel**.

After approval, Dev implements exactly this checklist; QA aligns automation with the BDD cases above.
