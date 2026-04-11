import { describe, expect, it } from 'vitest'

import { loadSeeds, saveSeeds } from './seed-storage'

describe('seed-storage', () => {
  it('loadSeeds returns empty list when persistence disabled', () => {
    const r = loadSeeds()
    expect(r).toEqual({ ok: true, value: [] })
  })

  it('saveSeeds no-ops successfully when persistence disabled', () => {
    expect(saveSeeds([])).toEqual({ ok: true, value: undefined })
  })
})
