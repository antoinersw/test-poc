import { err, ok, type Result } from '#/domain/result'

import type { CampaignSeed } from '#/domain/campaign/campaign.types'

export const SEED_STORAGE_KEY = 'clean-starter.campaign-seeds.v1'

/** Default off — enable in dev when wiring persistence experiments. */
export const ENABLE_SEED_PERSISTENCE = false

export type StorageCorruptError = { readonly _tag: 'StorageCorrupt'; readonly message: string }
export type StorageWriteError = { readonly _tag: 'StorageWrite'; readonly message: string }

function getStorage(): Storage | undefined {
  if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
    return undefined
  }
  try {
    return globalThis.localStorage as Storage
  } catch {
    return undefined
  }
}

export function loadSeeds(): Result<CampaignSeed[], StorageCorruptError> {
  if (!ENABLE_SEED_PERSISTENCE) {
    return ok([])
  }
  const storage = getStorage()
  if (!storage) {
    return ok([])
  }
  const raw = storage.getItem(SEED_STORAGE_KEY)
  if (raw === null || raw === '') {
    return ok([])
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return err({ _tag: 'StorageCorrupt', message: 'not-array' })
    }
    return ok(parsed as CampaignSeed[])
  } catch {
    return err({ _tag: 'StorageCorrupt', message: 'json' })
  }
}

export function saveSeeds(
  seeds: readonly CampaignSeed[],
): Result<void, StorageWriteError> {
  if (!ENABLE_SEED_PERSISTENCE) {
    return ok(undefined)
  }
  const storage = getStorage()
  if (!storage) {
    return err({ _tag: 'StorageWrite', message: 'no-storage' })
  }
  try {
    storage.setItem(SEED_STORAGE_KEY, JSON.stringify(seeds))
    return ok(undefined)
  } catch {
    return err({ _tag: 'StorageWrite', message: 'quota' })
  }
}
