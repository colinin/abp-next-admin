import { createAbpApp, provideAbpCore, type AbpEnvironment } from '@abp/core'
import { describe, expect, it, vi } from 'vitest'
import { ABP_THEME, provideAbpTheme } from '../../public-api'

function stubUni(): void {
  vi.stubGlobal('uni', {
    getStorageSync: () => '',
    setStorageSync: () => undefined,
    getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    getSystemInfoSync: () => ({ theme: 'light' }),
  })
}

describe('provideAbpTheme', () => {
  const environment: AbpEnvironment = {
    production: false,
    application: { name: 'ABP' },
    apis: { default: { url: 'https://api.example.com' } },
  }

  it('registers one theme store instance backed by the core container', () => {
    stubUni()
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

  it('replaces default light and dark vars with the provided variables', () => {
    stubUni()
    const light = { filledBottom: '#ffffff' }
    const dark = { filledBottom: '#000000' }
    const app = createAbpApp(provideAbpCore({ environment }), provideAbpTheme({ light, dark }))
    try {
      const store = app.resolve(ABP_THEME)
      expect(store.themeVars.value).toBe(light)
      store.setThemePreference('dark')
      expect(store.themeVars.value).toBe(dark)
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
