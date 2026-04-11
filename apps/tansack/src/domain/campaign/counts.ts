import type { NewCampaignConfig } from './campaign.types'

/**
 * V1 deterministic URL estimate (mock):
 *
 * `radiusBins` grows with service area (1 + floor(radiusKm / 25)).
 * `segmentReach` scales with how many audiences are active (segments × 3).
 * `intentMult` bumps urgency campaigns (+25%).
 * `variantUrls` uses variant count; `control_one` assumes one control arm
 *   carries fewer distinct landing patterns (max(1, variantCount - 1)).
 *
 * Rounded integer — stable for a given config snapshot.
 */
export function estimateUrlCount(config: NewCampaignConfig): number {
  const radiusBins = 1 + Math.floor(Number(config.radiusKm) / 25)
  const segmentReach = config.segments.size * 3
  const intentMult = config.intent === 'urgency' ? 1.25 : 1
  const variantUrls =
    config.abStrategy === 'control_one'
      ? Math.max(1, config.variantCount - 1)
      : config.variantCount
  return Math.round(radiusBins * segmentReach * intentMult * variantUrls)
}

/**
 * Cartesian-style combinations of segments × variants for analytics grid.
 * `custom_weights` is parse-safe only in V1 — treated like split_even.
 */
export function countSegmentVariantCombinations(
  config: NewCampaignConfig,
): number {
  return config.segments.size * config.variantCount
}
