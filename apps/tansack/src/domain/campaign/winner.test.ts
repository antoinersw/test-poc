import { describe, expect, it } from 'vitest'

import { toCampaignId, toVariantId } from './campaign.types'
import {
  aggregateAverageCpc,
  derivePerformanceCells,
  normalizeScores,
  pickWinner,
} from './winner'
import type { Campaign, CampaignMetricsSnapshot } from './campaign.types'

describe('derivePerformanceCells', () => {
  it('uses ctr 0 when impressions are zero', () => {
    const snap: CampaignMetricsSnapshot = {
      campaignId: toCampaignId('c1'),
      cells: [
        {
          variantId: toVariantId('v1'),
          segment: 'csp_plus',
          impressions: 0,
          clicks: 0,
          costEur: 10,
        },
      ],
    }
    const [row] = derivePerformanceCells(snap)
    expect(row?.ctr).toBe(0)
    expect(row?.cpcEur).toBe(0)
  })

  it('computes ctr and cpc', () => {
    const snap: CampaignMetricsSnapshot = {
      campaignId: toCampaignId('c1'),
      cells: [
        {
          variantId: toVariantId('v1'),
          segment: 'csp_plus',
          impressions: 100,
          clicks: 10,
          costEur: 20,
        },
      ],
    }
    const [row] = derivePerformanceCells(snap)
    expect(row?.ctr).toBe(0.1)
    expect(row?.cpcEur).toBe(2)
  })
})

describe('normalizeScores', () => {
  it('maps min to 0 and max to 1', () => {
    const base = [
      {
        variantId: toVariantId('a'),
        segment: 'csp_plus' as const,
        ctr: 0.01,
        cpcEur: 1,
        normalizedScore: 0,
      },
      {
        variantId: toVariantId('b'),
        segment: 'csp_plus' as const,
        ctr: 0.05,
        cpcEur: 1,
        normalizedScore: 0,
      },
    ]
    const n = normalizeScores(base)
    expect(n[0]?.normalizedScore).toBe(0)
    expect(n[1]?.normalizedScore).toBe(1)
  })

  it('uses 0 for all when ctr flat', () => {
    const base = [
      {
        variantId: toVariantId('a'),
        segment: 'csp_plus' as const,
        ctr: 0.02,
        cpcEur: 1,
        normalizedScore: 0,
      },
      {
        variantId: toVariantId('b'),
        segment: 'mass_market' as const,
        ctr: 0.02,
        cpcEur: 1,
        normalizedScore: 0,
      },
    ]
    const n = normalizeScores(base)
    expect(n.every((x) => x.normalizedScore === 0)).toBe(true)
  })
})

describe('pickWinner', () => {
  it('breaks ties by variant id', () => {
    const scores = normalizeScores([
      {
        variantId: toVariantId('z'),
        segment: 'csp_plus' as const,
        ctr: 0.1,
        cpcEur: 1,
        normalizedScore: 0,
      },
      {
        variantId: toVariantId('a'),
        segment: 'csp_plus' as const,
        ctr: 0.1,
        cpcEur: 1,
        normalizedScore: 0,
      },
    ])
    const r = pickWinner(scores)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value.variantId).toBe('z')
  })

  it('returns AmbiguousTie when scores identical on all tie keys', () => {
    const scores = [
      {
        variantId: toVariantId('same'),
        segment: 'csp_plus' as const,
        ctr: 0.1,
        cpcEur: 1,
        normalizedScore: 0.5,
      },
      {
        variantId: toVariantId('same'),
        segment: 'csp_plus' as const,
        ctr: 0.1,
        cpcEur: 1,
        normalizedScore: 0.5,
      },
    ]
    const r = pickWinner(scores)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('AmbiguousTie')
  })

  it('returns NoData for empty', () => {
    const r = pickWinner([])
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('NoData')
  })
})

describe('aggregateAverageCpc', () => {
  it('aggregates cost over clicks for live campaigns only', () => {
    const live: Campaign[] = [
      {
        id: toCampaignId('live1'),
        status: 'live',
        config: {} as Campaign['config'],
        variants: [],
        adsDraftRowsByVariantId: {},
        createdAtIso: '',
        updatedAtIso: '',
      },
    ]
    const metrics: CampaignMetricsSnapshot[] = [
      {
        campaignId: toCampaignId('live1'),
        cells: [
          {
            variantId: toVariantId('v'),
            segment: 'csp_plus',
            impressions: 100,
            clicks: 10,
            costEur: 30,
          },
        ],
      },
      {
        campaignId: toCampaignId('draft1'),
        cells: [
          {
            variantId: toVariantId('v'),
            segment: 'csp_plus',
            impressions: 100,
            clicks: 100,
            costEur: 999,
          },
        ],
      },
    ]
    expect(aggregateAverageCpc(live, metrics)).toBe(3)
  })
})
