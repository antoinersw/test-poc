import { err, ok, type Result } from '#/domain/result'

import type {
  Campaign,
  CampaignMetricsSnapshot,
  PerformanceCellScore,
  WinnerKey,
} from './campaign.types'
import { segmentOrderIndex } from './campaign.types'

export function derivePerformanceCells(
  snapshot: CampaignMetricsSnapshot,
): PerformanceCellScore[] {
  return snapshot.cells.map((cell) => {
    const ctr =
      cell.impressions === 0 ? 0 : cell.clicks / cell.impressions
    const cpcEur =
      cell.impressions === 0 || cell.clicks === 0
        ? 0
        : cell.costEur / cell.clicks
    return {
      variantId: cell.variantId,
      segment: cell.segment,
      ctr,
      cpcEur,
      normalizedScore: 0,
    }
  })
}

export function normalizeScores(
  scores: readonly PerformanceCellScore[],
): PerformanceCellScore[] {
  const raw = scores.map((s) => s.ctr)
  const min = Math.min(...raw)
  const max = Math.max(...raw)
  const span = max - min
  if (span === 0) {
    return scores.map((s) => ({ ...s, normalizedScore: 0 }))
  }
  return scores.map((s) => ({
    ...s,
    normalizedScore: (s.ctr - min) / span,
  }))
}

export type PickWinnerError =
  | { readonly _tag: 'NoData' }
  | { readonly _tag: 'AmbiguousTie'; readonly candidates: WinnerKey[] }

/**
 * Tie-break: highest normalizedScore → higher CTR → lexicographic variant id
 * → segment enum order (SEGMENT_ORDER).
 */
export function pickWinner(
  scores: readonly PerformanceCellScore[],
): Result<WinnerKey, PickWinnerError> {
  if (scores.length === 0) {
    return err({ _tag: 'NoData' })
  }

  const sorted = [...scores].sort((a, b) => {
    if (b.normalizedScore !== a.normalizedScore) {
      return b.normalizedScore - a.normalizedScore
    }
    if (b.ctr !== a.ctr) {
      return b.ctr - a.ctr
    }
    const v = b.variantId.localeCompare(a.variantId)
    if (v !== 0) {
      return v
    }
    return segmentOrderIndex(a.segment) - segmentOrderIndex(b.segment)
  })

  const best = sorted[0]!
  const tied = sorted.filter(
    (s) =>
      s.normalizedScore === best.normalizedScore &&
      s.ctr === best.ctr &&
      s.variantId === best.variantId &&
      s.segment === best.segment,
  )

  if (tied.length > 1) {
    return err({
      _tag: 'AmbiguousTie',
      candidates: tied.map((s) => ({
        variantId: s.variantId,
        segment: s.segment,
      })),
    })
  }

  return ok({ variantId: best.variantId, segment: best.segment })
}

/**
 * Weighted average CPC across live campaigns using latest snapshot per campaign.
 * Weight = sum of clicks per campaign; CPC = cost/clicks per cell, aggregated.
 */
export function aggregateAverageCpc(
  liveCampaigns: readonly Campaign[],
  metrics: readonly CampaignMetricsSnapshot[],
): number {
  const liveIds = new Set(liveCampaigns.map((c) => c.id))
  let totalCost = 0
  let totalClicks = 0
  for (const snap of metrics) {
    if (!liveIds.has(snap.campaignId)) {
      continue
    }
    for (const cell of snap.cells) {
      totalCost += cell.costEur
      totalClicks += cell.clicks
    }
  }
  if (totalClicks === 0) {
    return 0
  }
  return totalCost / totalClicks
}
