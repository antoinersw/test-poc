import { validateAbReview } from '#/domain/campaign/validation'
import type { AbReviewDrafts } from '#/domain/campaign/validation'
import type {
  Campaign,
  CampaignId,
  CampaignMetricsSnapshot,
  CampaignSeed,
  GoogleAdsDraftRow,
  NewCampaignConfig,
  VariantCreative,
} from '#/domain/campaign/campaign.types'
import {
  toCampaignId,
  toVariantId,
} from '#/domain/campaign/campaign.types'

export type MockStoreSnapshot = {
  readonly campaigns: readonly Campaign[]
  readonly metrics: readonly CampaignMetricsSnapshot[]
  readonly seeds: readonly CampaignSeed[]
}

let campaigns: Campaign[] = []
let metricsSnapshots: CampaignMetricsSnapshot[] = []
let seedsHistory: CampaignSeed[] = []
let idCounter = 1

function nowIso(): string {
  return new Date().toISOString()
}

export function resetMockStore(): void {
  campaigns = []
  metricsSnapshots = []
  seedsHistory = []
  idCounter = 1
}

export function getCampaignsSync(): Campaign[] {
  return [...campaigns]
}

export function getCampaignByIdSync(id: CampaignId): Campaign | undefined {
  return campaigns.find((c) => c.id === id)
}

export function getMetricsSync(): CampaignMetricsSnapshot[] {
  return [...metricsSnapshots]
}

export function getMetricsForCampaignSync(
  id: CampaignId,
): CampaignMetricsSnapshot | undefined {
  return metricsSnapshots.find((m) => m.campaignId === id)
}

export function getSeedsSync(): CampaignSeed[] {
  return [...seedsHistory]
}

export function appendSeedSync(seed: CampaignSeed): void {
  seedsHistory = [...seedsHistory, seed]
}

function buildVariants(config: NewCampaignConfig): VariantCreative[] {
  return Array.from({ length: config.variantCount }, (_, i) => ({
    id: toVariantId(`variant-${i + 1}`),
    label: `Variant ${i + 1}`,
    heroText: `Hero copy ${i + 1}`,
    ctaText: `CTA ${i + 1}`,
    localBadgeText: `Near ${config.zoneLabel}`,
    heroImageUrl: `https://placeholder.local/hero-${i + 1}.jpg`,
  }))
}

function buildAdsDrafts(
  config: NewCampaignConfig,
  variants: readonly VariantCreative[],
): Record<string, GoogleAdsDraftRow[]> {
  const out: Record<string, GoogleAdsDraftRow[]> = {}
  const host = config.targetSite.replace(/^https?:\/\//i, '').split('/')[0] ?? 'site'
  for (const v of variants) {
    out[v.id] = [
      {
        id: `${v.id}-ad-1`,
        headline: `${config.service} — ${v.label}`,
        finalUrl: `https://${host}/lp`,
        description: `Trusted ${config.service} in ${config.zoneLabel}.`,
      },
    ]
  }
  return out
}

export function createDraftCampaignSync(config: NewCampaignConfig): Campaign {
  const id = toCampaignId(`camp-${idCounter}`)
  idCounter += 1
  const variants = buildVariants(config)
  const t = nowIso()
  const row: Campaign = {
    id,
    status: 'draft',
    config,
    variants,
    adsDraftRowsByVariantId: buildAdsDrafts(config, variants),
    createdAtIso: t,
    updatedAtIso: t,
  }
  campaigns = [...campaigns, row]
  metricsSnapshots = [
    ...metricsSnapshots,
    buildDefaultMetrics(row.id, variants, config),
  ]
  return row
}

function buildDefaultMetrics(
  campaignId: CampaignId,
  variants: readonly VariantCreative[],
  config: NewCampaignConfig,
): CampaignMetricsSnapshot {
  type Cell = CampaignMetricsSnapshot['cells'][number]
  const cells: Cell[] = []
  for (const seg of config.segments) {
    for (const v of variants) {
      const hash = (seg.codePointAt(0) ?? 0) + v.id.length * 7
      const impressions = 800 + (hash % 200)
      const clicks = 5 + (hash % 40)
      const costEur = clicks * (0.5 + (hash % 10) / 10)
      cells.push({
        variantId: v.id,
        segment: seg,
        impressions,
        clicks,
        costEur,
      })
    }
  }
  return { campaignId, cells }
}

export function updateAbReviewSync(
  id: CampaignId,
  drafts: AbReviewDrafts,
): { readonly ok: true } | { readonly ok: false; readonly reason: 'not_found' | 'wrong_status' } {
  const idx = campaigns.findIndex((c) => c.id === id)
  if (idx === -1) {
    return { ok: false, reason: 'not_found' }
  }
  const cur = campaigns[idx]!
  if (cur.status === 'live') {
    return { ok: false, reason: 'wrong_status' }
  }
  const next: Campaign = {
    ...cur,
    variants: drafts.variants,
    adsDraftRowsByVariantId: drafts.adsDraftRowsByVariantId,
    updatedAtIso: nowIso(),
  }
  campaigns = campaigns.map((c, i) => (i === idx ? next : c))
  return { ok: true }
}

export type SubmitResult =
  | { readonly ok: true }
  | {
      readonly ok: false
      readonly error: import('#/domain/campaign/campaign.errors').AbReviewError
    }

export function submitForValidationSync(
  id: CampaignId,
  drafts: AbReviewDrafts,
): SubmitResult {
  const cur = campaigns.find((c) => c.id === id)
  const v = validateAbReview(cur, drafts)
  if (!v.ok) {
    return { ok: false, error: v.error }
  }
  const idx = campaigns.findIndex((c) => c.id === id)
  if (idx === -1) {
    return { ok: false, error: { _tag: 'CampaignNotFound' } }
  }
  const updated: Campaign = {
    ...campaigns[idx]!,
    variants: drafts.variants,
    adsDraftRowsByVariantId: drafts.adsDraftRowsByVariantId,
    status: 'in_validation',
    updatedAtIso: nowIso(),
  }
  campaigns = campaigns.map((c, i) => (i === idx ? updated : c))
  return { ok: true }
}

export function rejectCampaignSync(id: CampaignId): boolean {
  const idx = campaigns.findIndex((c) => c.id === id)
  if (idx === -1) {
    return false
  }
  const cur = campaigns[idx]!
  campaigns = campaigns.map((c, i) =>
    i === idx
      ? { ...cur, status: 'draft' as const, updatedAtIso: nowIso() }
      : c,
  )
  return true
}

export function promoteToLiveSync(id: CampaignId): boolean {
  const idx = campaigns.findIndex((c) => c.id === id)
  if (idx === -1) {
    return false
  }
  const cur = campaigns[idx]!
  if (cur.status !== 'in_validation') {
    return false
  }
  campaigns = campaigns.map((c, i) =>
    i === idx ? { ...cur, status: 'live' as const, updatedAtIso: nowIso() } : c,
  )
  return true
}
