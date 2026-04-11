import { describe, expect, it } from 'vitest'

import {
  segmentOrderIndex,
  toCampaignId,
  toGeoRadiusKm,
  toVariantId,
  type SegmentCode,
} from './campaign.types'

describe('campaign type factories', () => {
  it('toCampaignId preserves string at runtime', () => {
    expect(String(toCampaignId('c-1'))).toBe('c-1')
  })

  it('toVariantId preserves string at runtime', () => {
    expect(String(toVariantId('v-a'))).toBe('v-a')
  })

  it('toGeoRadiusKm preserves numeric value', () => {
    expect(Number(toGeoRadiusKm(12))).toBe(12)
  })
})

describe('segmentOrderIndex', () => {
  it('orders segments per SEGMENT_ORDER', () => {
    const order: SegmentCode[] = [
      'csp_plus',
      'mass_market',
      'senior',
      'pro_b2b',
    ]
    for (let i = 0; i < order.length; i += 1) {
      expect(segmentOrderIndex(order[i]!)).toBe(i)
    }
  })
})
