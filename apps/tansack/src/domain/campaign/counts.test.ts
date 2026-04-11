import { describe, expect, it } from 'vitest'

import { toGeoRadiusKm } from './campaign.types'
import { countSegmentVariantCombinations, estimateUrlCount } from './counts'
import type { NewCampaignConfig } from './campaign.types'

function cfg(partial: Partial<NewCampaignConfig>): NewCampaignConfig {
  return {
    targetSite: 'https://x.test',
    service: 'svc',
    zoneLabel: 'z',
    radiusKm: toGeoRadiusKm(24),
    intent: 'pro_search',
    budgetEur: 100,
    segments: new Set(['csp_plus', 'mass_market']),
    abStrategy: 'split_even',
    variantCount: 3,
    ...partial,
  }
}

describe('estimateUrlCount', () => {
  it('matches table fixture (split_even, pro_search)', () => {
    const c = cfg({
      radiusKm: toGeoRadiusKm(24),
      segments: new Set(['csp_plus', 'mass_market']),
      intent: 'pro_search',
      abStrategy: 'split_even',
      variantCount: 3,
    })
    // radiusBins=1, segmentReach=6, intentMult=1, variantUrls=3 => 18
    expect(estimateUrlCount(c)).toBe(18)
  })

  it('applies urgency multiplier', () => {
    const base = cfg({ intent: 'pro_search' })
    const urg = cfg({ intent: 'urgency' })
    expect(estimateUrlCount(urg)).toBe(Math.round(estimateUrlCount(base) * 1.25))
  })

  it('uses control_one variantUrls (fewer URL patterns than split_even)', () => {
    const split = cfg({ abStrategy: 'split_even', variantCount: 4 })
    const ctrl = cfg({ abStrategy: 'control_one', variantCount: 4 })
    expect(countSegmentVariantCombinations(split)).toBe(8)
    expect(estimateUrlCount(split)).toBe(24)
    expect(estimateUrlCount(ctrl)).toBe(18)
  })
})

describe('countSegmentVariantCombinations', () => {
  it('is segments × variantCount', () => {
    expect(
      countSegmentVariantCombinations(
        cfg({ segments: new Set(['senior', 'pro_b2b', 'csp_plus']), variantCount: 2 }),
      ),
    ).toBe(6)
  })
})
