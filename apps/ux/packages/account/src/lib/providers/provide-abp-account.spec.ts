import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_ACCOUNT,
  ABP_ACCOUNT_OPTIONS,
  ABP_AUTH_WRAPPER,
  ABP_IDENTITY_LINK_USER,
  ABP_IDENTITY_USER_PASSKEY,
  ABP_MANAGE_PROFILE_STATE,
  ABP_MY_CLAIM,
  ABP_MY_SECURITY_LOG,
  ABP_PROFILE,
  ABP_RE_LOGIN_CONFIRMATION,
  ABP_TENANT_BOX,
  AbpAccountService,
  AbpAuthWrapperService,
  AbpIdentityLinkUserService,
  AbpIdentityUserPasskeyService,
  AbpManageProfileStateService,
  AbpMyClaimService,
  AbpMySecurityLogService,
  AbpProfileService,
  AbpTenantBoxService,
  provideAbpAccount,
} from '../../public-api'

describe('provideAbpAccount', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers all account services and tokens in the core composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(
      provideAbpCore({ environment }),
      provideAbpAccount({ redirectUrl: '/dashboard' }),
    )
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/account'])
      expect(app.resolve(ABP_ACCOUNT)).toBeInstanceOf(AbpAccountService)
      expect(app.resolve(ABP_PROFILE)).toBeInstanceOf(AbpProfileService)
      expect(app.resolve(ABP_IDENTITY_LINK_USER)).toBeInstanceOf(AbpIdentityLinkUserService)
      expect(app.resolve(ABP_MY_CLAIM)).toBeInstanceOf(AbpMyClaimService)
      expect(app.resolve(ABP_MY_SECURITY_LOG)).toBeInstanceOf(AbpMySecurityLogService)
      expect(app.resolve(ABP_IDENTITY_USER_PASSKEY)).toBeInstanceOf(AbpIdentityUserPasskeyService)
      expect(app.resolve(ABP_MANAGE_PROFILE_STATE)).toBeInstanceOf(AbpManageProfileStateService)
      expect(app.resolve(ABP_AUTH_WRAPPER)).toBeInstanceOf(AbpAuthWrapperService)
      expect(app.resolve(ABP_TENANT_BOX)).toBeInstanceOf(AbpTenantBoxService)
      expect(app.resolve(ABP_ACCOUNT_OPTIONS)).toEqual({
        redirectUrl: '/dashboard',
        isPersonalSettingsChangedConfirmationActive: true,
      })
      expect(app.resolve(ABP_RE_LOGIN_CONFIRMATION)).toBe(true)
      expect(app.resolve(AbpProfileService)).toBe(app.resolve(ABP_PROFILE))
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
