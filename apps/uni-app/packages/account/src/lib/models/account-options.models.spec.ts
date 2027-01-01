import { describe, expect, it } from 'vitest'
import { accountConfigOptionsFactory, getRedirectUrl } from './account-options.models'

describe('account options', () => {
  it('normalizes options and keeps the redirect fallback chain', () => {
    expect(accountConfigOptionsFactory()).toEqual({
      redirectUrl: '/',
      isPersonalSettingsChangedConfirmationActive: true,
    })
    expect(
      accountConfigOptionsFactory({
        redirectUrl: '/dashboard',
        isPersonalSettingsChangedConfirmationActive: false,
      }),
    ).toEqual({
      redirectUrl: '/dashboard',
      isPersonalSettingsChangedConfirmationActive: false,
    })
    expect(getRedirectUrl('/back', { redirectUrl: '/dashboard' })).toBe('/back')
    expect(getRedirectUrl(undefined, { redirectUrl: '/dashboard' })).toBe('/dashboard')
    expect(getRedirectUrl()).toBe('/')
  })
})
