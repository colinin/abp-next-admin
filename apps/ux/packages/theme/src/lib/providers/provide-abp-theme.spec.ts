import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_THEME, provideAbpTheme } from '../../public-api'

describe('provideAbpTheme', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers one theme store instance backed by the core container', () => {
    vi.stubGlobal('uni', {
      getStorageSync: () => '',
      getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    })
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpTheme())
    try {
      expect(app.modules).toEqual(['@abp/core', '@abp/theme'])
      const store = app.resolve(ABP_THEME)
      expect(app.resolve(ABP_THEME)).toBe(store)
      expect(typeof store.setThemePreference).toBe('function')
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
