import { err, ok, type Result } from '#/domain/result'

import type { AbReviewError, CampaignConfigError } from './campaign.errors'
import type {
  Campaign,
  GoogleAdsDraftRow,
  NewCampaignConfig,
  SegmentCode,
  VariantCreative,
} from './campaign.types'
import { toGeoRadiusKm } from './campaign.types'

export const RADIUS_KM_MIN = 1
export const RADIUS_KM_MAX = 100
export const BUDGET_EUR_MIN_EXCLUSIVE = 0
export const BUDGET_EUR_MAX = 1_000_000
export const VARIANT_COUNT_MIN = 2
export const VARIANT_COUNT_MAX = 5

export type NewCampaignConfigInput = {
  readonly targetSite: string
  readonly service: string
  readonly zoneLabel: string
  readonly radiusKm: number
  readonly intent: NewCampaignConfig['intent']
  readonly budgetEur: number
  readonly segments: ReadonlySet<SegmentCode>
  readonly abStrategy: NewCampaignConfig['abStrategy']
  readonly variantCount: number
}

export function validateNewCampaignConfig(
  input: NewCampaignConfigInput,
): Result<NewCampaignConfig, CampaignConfigError> {
  if (!input.targetSite.trim()) {
    return err({ _tag: 'MissingTargetSite' })
  }
  if (!input.service.trim()) {
    return err({ _tag: 'MissingService' })
  }
  if (
    !Number.isFinite(input.radiusKm) ||
    input.radiusKm < RADIUS_KM_MIN ||
    input.radiusKm > RADIUS_KM_MAX
  ) {
    return err({ _tag: 'InvalidRadius' })
  }
  if (
    !Number.isFinite(input.budgetEur) ||
    input.budgetEur <= BUDGET_EUR_MIN_EXCLUSIVE ||
    input.budgetEur > BUDGET_EUR_MAX
  ) {
    return err({ _tag: 'InvalidBudget' })
  }
  if (input.segments.size === 0) {
    return err({ _tag: 'NoSegmentsSelected' })
  }
  if (
    !Number.isInteger(input.variantCount) ||
    input.variantCount < VARIANT_COUNT_MIN ||
    input.variantCount > VARIANT_COUNT_MAX
  ) {
    return err({ _tag: 'InvalidVariantCount' })
  }

  return ok({
    targetSite: input.targetSite.trim(),
    service: input.service.trim(),
    zoneLabel: input.zoneLabel.trim(),
    radiusKm: toGeoRadiusKm(input.radiusKm),
    intent: input.intent,
    budgetEur: input.budgetEur,
    segments: input.segments,
    abStrategy: input.abStrategy,
    variantCount: input.variantCount,
  })
}

export type AbReviewDrafts = {
  readonly variants: readonly VariantCreative[]
  readonly adsDraftRowsByVariantId: Readonly<
    Record<string, readonly GoogleAdsDraftRow[]>
  >
}

export function validateAbReview(
  campaign: Campaign | undefined,
  drafts: AbReviewDrafts,
): Result<void, AbReviewError> {
  if (!campaign) {
    return err({ _tag: 'CampaignNotFound' })
  }
  if (campaign.status === 'live') {
    return err({ _tag: 'WrongStatus' })
  }

  for (const v of drafts.variants) {
    if (!v.heroText.trim()) {
      return err({ _tag: 'EmptyCreativeField', field: 'heroText' })
    }
    if (!v.ctaText.trim()) {
      return err({ _tag: 'EmptyCreativeField', field: 'ctaText' })
    }
    if (!v.localBadgeText.trim()) {
      return err({ _tag: 'EmptyCreativeField', field: 'localBadgeText' })
    }
    if (!v.heroImageUrl.trim()) {
      return err({ _tag: 'EmptyCreativeField', field: 'heroImageUrl' })
    }
    const rows = drafts.adsDraftRowsByVariantId[v.id] ?? []
    for (const row of rows) {
      if (!row.headline.trim() || !row.finalUrl.trim() || !row.description.trim()) {
        return err({
          _tag: 'EmptyAdsRow',
          variantId: v.id,
          rowId: row.id,
        })
      }
    }
  }

  return ok(undefined)
}
