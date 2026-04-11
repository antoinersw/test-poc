import type {
  Campaign,
  CampaignSeed,
  PerformanceCellScore,
  VariantCreative,
  WinnerKey,
} from './campaign.types'

export function buildSeedFromWinner(
  campaign: Campaign,
  winner: WinnerKey,
  scores: readonly PerformanceCellScore[],
): CampaignSeed {
  const variant = campaign.variants.find((v) => v.id === winner.variantId)
  const labelParts = [
    campaign.config.targetSite,
    campaign.config.service,
    winner.segment,
  ].filter(Boolean)
  const label = `Seed from ${labelParts.join(' · ')}`.trim()

  const winningRow = scores.find(
    (s) => s.variantId === winner.variantId && s.segment === winner.segment,
  )

  const baseCreative: Pick<
    VariantCreative,
    'heroText' | 'ctaText' | 'localBadgeText'
  > = variant
    ? {
        heroText: variant.heroText.trim(),
        ctaText: variant.ctaText.trim(),
        localBadgeText: variant.localBadgeText.trim(),
      }
    : { heroText: '', ctaText: '', localBadgeText: '' }

  const suggestedCreatives: Pick<
    VariantCreative,
    'heroText' | 'ctaText' | 'localBadgeText'
  >[] = [
    baseCreative,
    ...(winningRow
      ? [
          {
            ...baseCreative,
            localBadgeText: `${baseCreative.localBadgeText} (+${winner.segment})`.trim(),
          },
        ]
      : []),
  ]

  return {
    id: `seed-${campaign.id}-${winner.variantId}-${winner.segment}`,
    sourceCampaignId: campaign.id,
    winner,
    label,
    suggestedCreatives,
  }
}
