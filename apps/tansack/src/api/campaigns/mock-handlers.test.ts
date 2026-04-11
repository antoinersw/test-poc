import { describe, expect, it, beforeEach } from 'vitest'

import { toCampaignId, toGeoRadiusKm } from '#/domain/campaign/campaign.types'

import { createDraftCampaignSync, resetMockStore } from './mock-store'
import {
  createDraftCampaign,
  fetchCampaign,
  listCampaigns,
} from './mock-handlers'

describe('mock-handlers', () => {
  beforeEach(() => {
    resetMockStore()
  })

  it('returns deterministic list after create', async () => {
    createDraftCampaignSync({
      targetSite: 'https://x.test',
      service: 'S',
      zoneLabel: 'Z',
      radiusKm: toGeoRadiusKm(10),
      intent: 'pro_search',
      budgetEur: 50,
      segments: new Set(['senior']),
      abStrategy: 'split_even',
      variantCount: 2,
    })
    const rows = await listCampaigns()
    expect(rows).toHaveLength(1)
    expect(rows[0]?.id).toBe('camp-1')
  })

  it('fetchCampaign resolves stored row', async () => {
    createDraftCampaignSync({
      targetSite: 'https://x.test',
      service: 'S',
      zoneLabel: 'Z',
      radiusKm: toGeoRadiusKm(10),
      intent: 'pro_search',
      budgetEur: 50,
      segments: new Set(['senior']),
      abStrategy: 'split_even',
      variantCount: 2,
    })
    const row = await fetchCampaign(toCampaignId('camp-1'))
    expect(row?.config.service).toBe('S')
  })

  it('createDraftCampaign async mirrors sync', async () => {
    const c = await createDraftCampaign({
      targetSite: 'https://y.test',
      service: 'T',
      zoneLabel: 'W',
      radiusKm: toGeoRadiusKm(12),
      intent: 'urgency',
      budgetEur: 80,
      segments: new Set(['pro_b2b']),
      abStrategy: 'control_one',
      variantCount: 3,
    })
    expect(c.id).toBe('camp-1')
    expect(c.variants).toHaveLength(3)
  })
})
