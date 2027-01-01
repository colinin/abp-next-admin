import { describe, expect, it } from 'vitest'
import { ABP_CLOCK, ABP_HTTP, createToken } from '../../public-api'

describe('createToken', () => {
  it('returns the same symbol for the same trimmed description', () => {
    expect(createToken('spec.token')).toBe(createToken('  spec.token  '))
    expect(createToken('spec.token')).toBe(Symbol.for('abp:spec.token'))
    expect(ABP_CLOCK).not.toBe(ABP_HTTP)
  })

  it('rejects empty descriptions', () => {
    expect(() => createToken(' ')).toThrow(/must not be empty/)
  })
})
