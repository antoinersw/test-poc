import { describe, expect, it } from 'vitest'

import { createAppQueryClient, createTestQueryClient } from './query-client'

describe('createAppQueryClient', () => {
  it('uses conservative defaults for app', () => {
    const qc = createAppQueryClient()
    const q = qc.getDefaultOptions().queries
    expect(q?.retry).toBe(1)
    expect(q?.refetchOnWindowFocus).toBe(false)
  })
})

describe('createTestQueryClient', () => {
  it('disables retry and clears cache quickly', () => {
    const qc = createTestQueryClient()
    const q = qc.getDefaultOptions().queries
    expect(q?.retry).toBe(false)
    expect(q?.gcTime).toBe(0)
  })
})
