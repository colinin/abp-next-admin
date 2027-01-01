import { describe, expect, it } from 'vitest'
import { generateHash, generatePassword, uuid } from '../../public-api'

describe('generator utilities', () => {
  it('generates RFC 4122 v4 UUID-shaped values', () => {
    const values = new Set(Array.from({ length: 20 }, () => uuid()))
    expect(values.size).toBe(20)
    for (const value of values) {
      expect(value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    }
  })

  it('generates deterministic 32-bit hashes', () => {
    expect(generateHash('abp')).toBe(generateHash('abp'))
    expect(generateHash('abp')).not.toBe(generateHash('ABP'))
    expect(Number.isInteger(generateHash('abp-dev'))).toBe(true)
  })

  it('generates passwords with required character classes and clamped length', () => {
    const password = generatePassword(16)
    expect(password).toHaveLength(16)
    expect(password).toMatch(/[a-z]/)
    expect(password).toMatch(/[A-Z]/)
    expect(password).toMatch(/[0-9]/)
    expect(password).toMatch(/[!*_#/+\-.]/)
    expect(generatePassword(1)).toHaveLength(4)
    expect(generatePassword(500)).toHaveLength(128)
  })
})
