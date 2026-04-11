import { describe, expect, it } from 'vitest'

import { err, flatMapResult, mapResult, ok } from './result'

describe('Result', () => {
  it('ok carries value', () => {
    const r = ok(42)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(42)
  })

  it('err carries error', () => {
    const r = err('bad')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toBe('bad')
  })

  it('mapResult transforms success', () => {
    expect(mapResult(ok(2), (n) => n * 2)).toEqual(ok(4))
  })

  it('mapResult passes through error', () => {
    expect(mapResult(err('e'), () => 0)).toEqual(err('e'))
  })

  it('flatMapResult chains successes', () => {
    expect(
      flatMapResult(ok(2), (n) => ok(String(n))),
    ).toEqual(ok('2'))
  })

  it('flatMapResult short-circuits on error', () => {
    expect(
      flatMapResult(err('x'), () => ok(1)),
    ).toEqual(err('x'))
  })
})
