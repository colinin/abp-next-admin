import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import {
  ABP_IDENTITY_CLAIM_TYPE,
  ABP_IDENTITY_ORGANIZATION_UNIT,
  ABP_IDENTITY_ROLE,
  ABP_IDENTITY_SESSION,
  ABP_IDENTITY_USER,
  ABP_IDENTITY_USER_INTEGRATION,
  ABP_IDENTITY_USER_LOOKUP,
  AbpIdentityClaimTypeService,
  AbpIdentityOrganizationUnitService,
  AbpIdentityRoleService,
  AbpIdentitySessionService,
  AbpIdentityUserIntegrationService,
  AbpIdentityUserLookupService,
  AbpIdentityUserService,
  provideAbpIdentity,
} from '../../public-api'

describe('provideAbpIdentity', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers all identity services and tokens in the core composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpIdentity())
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/identity'])
      expect(app.resolve(ABP_IDENTITY_USER)).toBeInstanceOf(AbpIdentityUserService)
      expect(app.resolve(ABP_IDENTITY_ROLE)).toBeInstanceOf(AbpIdentityRoleService)
      expect(app.resolve(ABP_IDENTITY_CLAIM_TYPE)).toBeInstanceOf(AbpIdentityClaimTypeService)
      expect(app.resolve(ABP_IDENTITY_SESSION)).toBeInstanceOf(AbpIdentitySessionService)
      expect(app.resolve(ABP_IDENTITY_ORGANIZATION_UNIT)).toBeInstanceOf(
        AbpIdentityOrganizationUnitService,
      )
      expect(app.resolve(ABP_IDENTITY_USER_LOOKUP)).toBeInstanceOf(AbpIdentityUserLookupService)
      expect(app.resolve(ABP_IDENTITY_USER_INTEGRATION)).toBeInstanceOf(
        AbpIdentityUserIntegrationService,
      )
      expect(app.resolve(AbpIdentityUserService)).toBe(app.resolve(ABP_IDENTITY_USER))
      expect(app.resolve(AbpIdentityRoleService)).toBe(app.resolve(ABP_IDENTITY_ROLE))
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })

  it('merges the built-in identity messages into matching host locales', () => {
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      fallbackLocale: 'zh-Hans',
      messages: {
        'en-US': { host: 'Host' },
        'zh-Hans': { host: '宿主' },
      },
    })

    provideAbpIdentity({ i18n })

    expect(i18n.global.t('identity.users.title')).toBe('User Management')
    expect(i18n.global.t('host')).toBe('Host')
    i18n.global.locale.value = 'zh-Hans'
    expect(i18n.global.t('identity.users.title')).toBe('用户管理')
  })
})
