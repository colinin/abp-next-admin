import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { createI18n } from 'vue-i18n'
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
      provideAbpAccount({ accountOptions: { redirectUrl: '/dashboard' } }),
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

  it('merges login messages into matching host locales when i18n is provided', () => {
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      fallbackLocale: 'zh-Hans',
      messages: {
        'en-US': { host: 'Host' },
        'zh-Hans': { host: '宿主' },
      },
    })

    provideAbpAccount({ i18n })

    expect(i18n.global.t('account.login.title')).toBe('Sign In')
    expect(i18n.global.t('host')).toBe('Host')
    i18n.global.locale.value = 'zh-Hans'
    expect(i18n.global.t('account.login.title')).toBe('登录')
    expect(i18n.global.t('host')).toBe('宿主')
  })
})
