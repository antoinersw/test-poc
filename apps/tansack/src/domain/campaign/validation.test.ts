import { describe, expect, it } from 'vitest'

import { toCampaignId, toVariantId, toGeoRadiusKm } from './campaign.types'
import {
  RADIUS_KM_MAX,
  validateAbReview,
  validateNewCampaignConfig,
} from './validation'
import type { Campaign } from './campaign.types'

function baseInput() {
  return {
    targetSite: 'https://example.com',
    service: 'Plumbing',
    zoneLabel: 'North',
    radiusKm: 10,
    intent: 'pro_search' as const,
    budgetEur: 500,
    segments: new Set<'csp_plus' | 'mass_market'>(['csp_plus', 'mass_market']),
    abStrategy: 'split_even' as const,
    variantCount: 2,
  }
}

describe('validateNewCampaignConfig', () => {
  it('rejects missing site', () => {
    const r = validateNewCampaignConfig({ ...baseInput(), targetSite: '   ' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('MissingTargetSite')
  })

  it('accepts minimal valid config', () => {
    const r = validateNewCampaignConfig(baseInput())
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.value.targetSite).toBe('https://example.com')
      expect(r.value.segments.size).toBe(2)
    }
  })

  it('rejects zero segments', () => {
    const r = validateNewCampaignConfig({
      ...baseInput(),
      segments: new Set(),
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('NoSegmentsSelected')
  })

  it('rejects radius above max', () => {
    const r = validateNewCampaignConfig({
      ...baseInput(),
      radiusKm: RADIUS_KM_MAX + 1,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('InvalidRadius')
  })
})

describe('validateAbReview', () => {
  const campaign: Campaign = {
    id: toCampaignId('c1'),
    status: 'draft',
    config: {
      targetSite: 'x',
      service: 'y',
      zoneLabel: 'z',
      radiusKm: toGeoRadiusKm(10),
      intent: 'pro_search',
      budgetEur: 100,
      segments: new Set(['csp_plus']),
      abStrategy: 'split_even',
      variantCount: 2,
    },
    variants: [
      {
        id: toVariantId('v1'),
        label: 'A',
        heroText: 'h',
        ctaText: 'c',
        localBadgeText: 'b',
        heroImageUrl: 'https://img',
      },
      {
        id: toVariantId('v2'),
        label: 'B',
        heroText: 'h2',
        ctaText: 'c2',
        localBadgeText: 'b2',
        heroImageUrl: 'https://img2',
      },
    ],
    adsDraftRowsByVariantId: {
      v1: [
        {
          id: 'r1',
          headline: 'H',
          finalUrl: 'https://u',
          description: 'D',
        },
      ],
      v2: [
        {
          id: 'r2',
          headline: 'H2',
          finalUrl: 'https://u2',
          description: 'D2',
        },
      ],
    },
    createdAtIso: '',
    updatedAtIso: '',
  }

  it('returns CampaignNotFound when campaign missing', () => {
    const r = validateAbReview(undefined, { variants: [], adsDraftRowsByVariantId: {} })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('CampaignNotFound')
  })

  it('returns WrongStatus when live', () => {
    const r = validateAbReview(
      { ...campaign, status: 'live' },
      { variants: campaign.variants, adsDraftRowsByVariantId: campaign.adsDraftRowsByVariantId },
    )
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('WrongStatus')
  })

  it('accepts valid drafts', () => {
    const r = validateAbReview(campaign, {
      variants: campaign.variants,
      adsDraftRowsByVariantId: campaign.adsDraftRowsByVariantId,
    })
    expect(r.ok).toBe(true)
  })
})
