export type CampaignId = string & { readonly __brand: 'CampaignId' }
export type VariantId = string & { readonly __brand: 'VariantId' }

export type CampaignStatus = 'draft' | 'in_validation' | 'live'

export type CampaignIntent = 'urgency' | 'pro_search'

export type SegmentCode = 'csp_plus' | 'mass_market' | 'senior' | 'pro_b2b'

export type AbStrategy = 'split_even' | 'control_one' | 'custom_weights'

/** Lexicographic tie-break order for segments (lower index wins). */
export const SEGMENT_ORDER: readonly SegmentCode[] = [
  'csp_plus',
  'mass_market',
  'senior',
  'pro_b2b',
] as const

export type GeoRadiusKm = number & { readonly __brand: 'GeoRadiusKm' }

export type NewCampaignConfig = {
  readonly targetSite: string
  readonly service: string
  readonly zoneLabel: string
  readonly radiusKm: GeoRadiusKm
  readonly intent: CampaignIntent
  readonly budgetEur: number
  readonly segments: ReadonlySet<SegmentCode>
  readonly abStrategy: AbStrategy
  readonly variantCount: number
}

export type VariantCreative = {
  readonly id: VariantId
  readonly label: string
  readonly heroText: string
  readonly ctaText: string
  readonly localBadgeText: string
  readonly heroImageUrl: string
}

export type GoogleAdsDraftRow = {
  readonly id: string
  readonly headline: string
  readonly finalUrl: string
  readonly description: string
}

export type Campaign = {
  readonly id: CampaignId
  readonly status: CampaignStatus
  readonly config: NewCampaignConfig
  readonly variants: readonly VariantCreative[]
  readonly adsDraftRowsByVariantId: Readonly<
    Record<string, readonly GoogleAdsDraftRow[]>
  >
  readonly createdAtIso: string
  readonly updatedAtIso: string
}

export type CampaignMetricsSnapshot = {
  readonly campaignId: CampaignId
  readonly cells: readonly {
    readonly variantId: VariantId
    readonly segment: SegmentCode
    readonly impressions: number
    readonly clicks: number
    readonly costEur: number
  }[]
}

export type PerformanceCellScore = {
  readonly variantId: VariantId
  readonly segment: SegmentCode
  readonly ctr: number
  readonly cpcEur: number
  readonly normalizedScore: number
}

export type WinnerKey = {
  readonly variantId: VariantId
  readonly segment: SegmentCode
}

export type CampaignSeed = {
  readonly id: string
  readonly sourceCampaignId: CampaignId
  readonly winner: WinnerKey
  readonly label: string
  readonly suggestedCreatives: Pick<
    VariantCreative,
    'heroText' | 'ctaText' | 'localBadgeText'
  >[]
}

export function toCampaignId(id: string): CampaignId {
  return id as CampaignId
}

export function toVariantId(id: string): VariantId {
  return id as VariantId
}

export function toGeoRadiusKm(km: number): GeoRadiusKm {
  return km as GeoRadiusKm
}

export function segmentOrderIndex(segment: SegmentCode): number {
  const i = SEGMENT_ORDER.indexOf(segment)
  return i === -1 ? SEGMENT_ORDER.length : i
}
