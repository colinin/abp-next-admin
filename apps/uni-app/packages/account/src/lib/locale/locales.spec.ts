import { describe, expect, it } from 'vitest'
import enMessages from './en.json'
import zhHansMessages from './zh-Hans.json'

describe('account locale messages', () => {
  it('keeps the Chinese and English messages aligned', () => {
    expect(Object.keys(zhHansMessages)).toEqual(Object.keys(enMessages))
    expect(zhHansMessages['account.login.title']).toBe('登录')
    expect(enMessages['account.login.title']).toBe('Sign In')
  })
})
