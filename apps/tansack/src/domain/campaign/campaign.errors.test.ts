import { describe, expect, it } from 'vitest'

import {
  type AbReviewError,
  type CampaignConfigError,
  isAbReviewError,
  isCampaignConfigError,
} from './campaign.errors'

const CONFIG_TAGS: CampaignConfigError['_tag'][] = [
  'MissingTargetSite',
  'MissingService',
  'InvalidRadius',
  'InvalidBudget',
  'NoSegmentsSelected',
  'InvalidVariantCount',
  'InvalidUrlTemplate',
]

const AB_TAGS: AbReviewError['_tag'][] = [
  'CampaignNotFound',
  'WrongStatus',
  'EmptyCreativeField',
  'EmptyAdsRow',
]

describe('campaign.errors narrowing', () => {
  it('recognizes every CampaignConfigError _tag', () => {
    for (const _tag of CONFIG_TAGS) {
      expect(isCampaignConfigError({ _tag })).toBe(true)
    }
  })

  it('recognizes every AbReviewError _tag', () => {
    for (const _tag of AB_TAGS) {
      const payload =
        _tag === 'EmptyCreativeField'
          ? { _tag, field: 'heroText' }
          : _tag === 'EmptyAdsRow'
            ? { _tag, variantId: 'v1', rowId: 'r1' }
            : { _tag }
      expect(isAbReviewError(payload)).toBe(true)
    }
  })

  it('rejects unrelated objects', () => {
    expect(isCampaignConfigError({ _tag: 'Nope' })).toBe(false)
    expect(isAbReviewError(null)).toBe(false)
  })
})
