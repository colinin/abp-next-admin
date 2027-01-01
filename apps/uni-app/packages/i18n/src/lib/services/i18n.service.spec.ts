import {
  ABP_CONFIG_STATE,
  createAbpApp,
  provideAbpCore,
  type AbpConfigStateService,
  type AbpEnvironment,
} from '@abp/core'
import { createI18n } from 'vue-i18n'
import { describe, expect, it, vi } from 'vitest'
import { ABP_I18N, provideAbpI18n } from '../../public-api'

const environment: AbpEnvironment = {
  production: false,
  application: { name: 'ABP' },
  apis: { default: { url: 'https://api.example.com' } },
}

const messages = {
  'zh-Hans': {
    'mine.profile': '个人中心',
    'theme.currentDisplay': '当前显示：{0}',
    'mine.login': '去登录',
  },
  en: {
    'mine.profile': 'Profile',
    'theme.currentDisplay': 'Currently showing: {0}',
    'mine.login': 'Sign in',
  },
}

function createI18nApp() {
  const setLocale = vi.fn<(locale: string) => void>()
  const vueI18n = createI18n({
    legacy: false,
    locale: 'zh-Hans',
    fallbackLocale: 'zh-Hans',
    messages,
  })
  vi.stubGlobal('uni', {
    getStorageSync: () => '',
    setStorageSync: () => undefined,
    getStorageInfoSync: () => ({ keys: [], currentSize: 0, limitSize: 0 }),
    setLocale,
  })
  return {
    app: createAbpApp(provideAbpCore({ environment }), provideAbpI18n({ i18n: vueI18n })),
    setLocale,
    vueI18n,
  }
}

function setCulture(configState: AbpConfigStateService, cultureName: string): void {
  configState.setState({
    localization: {
      currentCulture: {
        cultureName,
        isRightToLeft: false,
      },
    },
  })
}

describe('AbpI18nService', () => {
  it('bridges the app i18n instance and dynamically merges ABP localization resources', () => {
    const { app, setLocale, vueI18n } = createI18nApp()
    try {
      const configState = app.resolve(ABP_CONFIG_STATE)
      setCulture(configState, 'zh-Hans')
      const i18n = app.resolve(ABP_I18N)

      expect(i18n.t('mine.profile')).toBe('个人中心')
      expect(i18n.t('theme.currentDisplay', '深色模式')).toBe('当前显示：深色模式')
      expect(i18n.t$('mine.login').value).toBe('去登录')

      setCulture(configState, 'en')
      expect(i18n.t('mine.profile')).toBe('Profile')
      expect(i18n.t$('mine.login').value).toBe('Sign in')
      expect(i18n.currentLanguage).toBe('en')
      expect(i18n.currentLanguage$.value).toBe('en')

      configState.setState({
        localization: {
          currentCulture: { cultureName: 'en', isRightToLeft: false },
          resources: {
            AbpIdentity: {
              texts: { UserName: 'User name' },
            },
          },
        },
      })
      expect(vueI18n.global.t('AbpIdentity::UserName')).toBe('User name')

      i18n.setLanguage('zh-Hans')
      expect(setLocale).toHaveBeenCalledWith('zh-Hans')
      expect(i18n.currentLanguage).toBe('zh-Hans')
      expect(i18n.t('mine.profile')).toBe('个人中心')
    } finally {
      app.dispose()
      vi.unstubAllGlobals()
    }
  })
})
