import { describe, expect, it } from 'vitest'

import { toCampaignId, toGeoRadiusKm, toVariantId } from './campaign.types'
import { buildSeedFromWinner } from './seed'
import type { Campaign, PerformanceCellScore } from './campaign.types'

describe('buildSeedFromWinner', () => {
  it('produces stable id and trimmed creatives', () => {
    const campaign: Campaign = {
      id: toCampaignId('c1'),
      status: 'live',
      config: {
        targetSite: 'shop.test',
        service: 'Roofing',
        zoneLabel: 'East',
        radiusKm: toGeoRadiusKm(20),
        intent: 'pro_search',
        budgetEur: 200,
        segments: new Set(['csp_plus']),
        abStrategy: 'split_even',
        variantCount: 2,
      },
      variants: [
        {
          id: toVariantId('v1'),
          label: 'V1',
          heroText: '  Fix leaks  ',
          ctaText: '  Call  ',
          localBadgeText: ' Local ',
          heroImageUrl: 'https://x',
        },
      ],
      adsDraftRowsByVariantId: {},
      createdAtIso: 't0',
      updatedAtIso: 't1',
    }

    const winner = { variantId: toVariantId('v1'), segment: 'csp_plus' as const }
    const scores: PerformanceCellScore[] = [
      {
        variantId: toVariantId('v1'),
        segment: 'csp_plus',
        ctr: 0.1,
        cpcEur: 1,
        normalizedScore: 1,
      },
    ]

    const seed = buildSeedFromWinner(campaign, winner, scores)
    expect(seed.id).toBe('seed-c1-v1-csp_plus')
    expect(seed.sourceCampaignId).toBe(campaign.id)
    expect(seed.winner).toEqual(winner)
    expect(seed.suggestedCreatives[0]).toEqual({
      heroText: 'Fix leaks',
      ctaText: 'Call',
      localBadgeText: 'Local',
    })
    expect(seed.label).toContain('shop.test')
    expect(seed.label).toContain('Roofing')
    expect(seed.label).toContain('csp_plus')
  })
})
