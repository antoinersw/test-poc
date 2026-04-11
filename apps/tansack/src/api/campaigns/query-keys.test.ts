import { describe, expect, it } from 'vitest'

import { toCampaignId } from '#/domain/campaign/campaign.types'

import { campaignKeys } from './query-keys'

describe('campaignKeys', () => {
  it('keeps stable list key', () => {
    expect(campaignKeys.list()).toEqual(['campaigns', 'list'])
  })

  it('embeds id in detail and metrics', () => {
    const id = toCampaignId('abc')
    expect(campaignKeys.detail(id)).toEqual(['campaigns', 'detail', id])
    expect(campaignKeys.metrics(id)).toEqual(['campaigns', 'metrics', id])
  })
})
