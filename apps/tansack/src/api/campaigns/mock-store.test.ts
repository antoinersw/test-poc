import { describe, expect, it, beforeEach } from 'vitest'

import { toGeoRadiusKm } from '#/domain/campaign/campaign.types'

import {
  createDraftCampaignSync,
  getCampaignByIdSync,
  promoteToLiveSync,
  rejectCampaignSync,
  resetMockStore,
  submitForValidationSync,
  updateAbReviewSync,
} from './mock-store'

function minimalConfig() {
  return {
    targetSite: 'https://shop.test',
    service: 'Svc',
    zoneLabel: 'Z1',
    radiusKm: toGeoRadiusKm(15),
    intent: 'pro_search' as const,
    budgetEur: 99,
    segments: new Set(['csp_plus'] as const),
    abStrategy: 'split_even' as const,
    variantCount: 2,
  }
}

describe('mock-store', () => {
  beforeEach(() => {
    resetMockStore()
  })

  it('transitions draft → in_validation on valid submit', () => {
    const c = createDraftCampaignSync(minimalConfig())
    const drafts = {
      variants: c.variants,
      adsDraftRowsByVariantId: c.adsDraftRowsByVariantId,
    }
    const r = submitForValidationSync(c.id, drafts)
    expect(r.ok).toBe(true)
    expect(getCampaignByIdSync(c.id)?.status).toBe('in_validation')
  })

  it('forbids submit when creative invalid', () => {
    const c = createDraftCampaignSync(minimalConfig())
    const badVariants = c.variants.map((v, i) =>
      i === 0 ? { ...v, heroText: '' } : v,
    )
    const r = submitForValidationSync(c.id, {
      variants: badVariants,
      adsDraftRowsByVariantId: c.adsDraftRowsByVariantId,
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error._tag).toBe('EmptyCreativeField')
    expect(getCampaignByIdSync(c.id)?.status).toBe('draft')
  })

  it('reject returns to draft from in_validation', () => {
    const c = createDraftCampaignSync(minimalConfig())
    submitForValidationSync(c.id, {
      variants: c.variants,
      adsDraftRowsByVariantId: c.adsDraftRowsByVariantId,
    })
    expect(rejectCampaignSync(c.id)).toBe(true)
    expect(getCampaignByIdSync(c.id)?.status).toBe('draft')
  })

  it('promoteToLive only from in_validation', () => {
    const c = createDraftCampaignSync(minimalConfig())
    expect(promoteToLiveSync(c.id)).toBe(false)
    submitForValidationSync(c.id, {
      variants: c.variants,
      adsDraftRowsByVariantId: c.adsDraftRowsByVariantId,
    })
    expect(promoteToLiveSync(c.id)).toBe(true)
    expect(getCampaignByIdSync(c.id)?.status).toBe('live')
  })

  it('updates creatives while draft', () => {
    const c = createDraftCampaignSync(minimalConfig())
    const nextVariants = [
      {
        ...c.variants[0]!,
        heroText: 'Updated hero',
      },
      c.variants[1]!,
    ]
    const r = updateAbReviewSync(c.id, {
      variants: nextVariants,
      adsDraftRowsByVariantId: c.adsDraftRowsByVariantId,
    })
    expect(r.ok).toBe(true)
    expect(getCampaignByIdSync(c.id)?.variants[0]?.heroText).toBe('Updated hero')
  })
})
