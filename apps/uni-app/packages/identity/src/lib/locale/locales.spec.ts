import { describe, expect, it } from 'vitest'
import enMessages from './en.json'
import zhHansMessages from './zh-Hans.json'

describe('identity locale messages', () => {
  it('keeps the Chinese and English messages aligned', () => {
    expect(Object.keys(zhHansMessages)).toEqual(Object.keys(enMessages))
    expect(zhHansMessages['identity.users.title']).toBe('用户管理')
    expect(enMessages['identity.users.title']).toBe('User Management')
  })
})
