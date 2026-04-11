import type { NewCampaignConfig } from '#/domain/campaign/campaign.types'
import type { CampaignId } from '#/domain/campaign/campaign.types'
import type { AbReviewDrafts } from '#/domain/campaign/validation'

import {
  createDraftCampaignSync,
  getCampaignByIdSync,
  getCampaignsSync,
  getMetricsForCampaignSync,
  getMetricsSync,
  getSeedsSync,
  promoteToLiveSync,
  rejectCampaignSync,
  submitForValidationSync,
  updateAbReviewSync,
} from './mock-store'

export async function listCampaigns() {
  return Promise.resolve(getCampaignsSync())
}

export async function fetchCampaign(id: CampaignId) {
  return Promise.resolve(getCampaignByIdSync(id))
}

export async function fetchAllMetrics() {
  return Promise.resolve(getMetricsSync())
}

export async function fetchMetricsForCampaign(id: CampaignId) {
  return Promise.resolve(getMetricsForCampaignSync(id) ?? null)
}

export async function fetchSeeds() {
  return Promise.resolve(getSeedsSync())
}

export async function createDraftCampaign(config: NewCampaignConfig) {
  return Promise.resolve(createDraftCampaignSync(config))
}

export async function updateAbReview(id: CampaignId, drafts: AbReviewDrafts) {
  return Promise.resolve(updateAbReviewSync(id, drafts))
}

export async function submitForValidation(id: CampaignId, drafts: AbReviewDrafts) {
  return Promise.resolve(submitForValidationSync(id, drafts))
}

export async function rejectCampaign(id: CampaignId) {
  return Promise.resolve(rejectCampaignSync(id))
}

export async function promoteToLive(id: CampaignId) {
  return Promise.resolve(promoteToLiveSync(id))
}
