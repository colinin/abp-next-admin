import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import {
  ABP_TIMEZONE_SETTING,
  AbpTimezoneSettingService,
  provideAbpSettingManagement,
} from '../../public-api'

describe('provideAbpSettingManagement', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers the timezone setting service and token in the composition root', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpSettingManagement())
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/setting-management'])
      expect(app.resolve(ABP_TIMEZONE_SETTING)).toBeInstanceOf(AbpTimezoneSettingService)
      expect(app.resolve(AbpTimezoneSettingService)).toBe(app.resolve(ABP_TIMEZONE_SETTING))
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
