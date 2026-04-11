import type { CampaignId } from '#/domain/campaign/campaign.types'

export const campaignKeys = {
  all: ['campaigns'] as const,
  list: () => [...campaignKeys.all, 'list'] as const,
  detail: (id: CampaignId) => [...campaignKeys.all, 'detail', id] as const,
  metrics: (id: CampaignId) => [...campaignKeys.all, 'metrics', id] as const,
  seeds: () => [...campaignKeys.all, 'seeds'] as const,
}
