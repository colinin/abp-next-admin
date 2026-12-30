import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vitest'
import { provideAbpComponents } from './provide-abp-components'

describe('provideAbpComponents', () => {
  it('merges the built-in component messages into matching host locales', () => {
    const i18n = createI18n({
      legacy: false,
      locale: 'en-US',
      fallbackLocale: 'zh-Hans',
      messages: {
        'en-US': { host: 'Host' },
        'zh-Hans': { host: '宿主' },
      },
    })

    provideAbpComponents(i18n)

    expect(i18n.global.t('components.crud.previous')).toBe('Previous')
    expect(i18n.global.t('components.crud.empty')).toBe('No data')
    expect(i18n.global.t('host')).toBe('Host')
    i18n.global.locale.value = 'zh-Hans'
    expect(i18n.global.t('components.crud.previous')).toBe('上一页')
    expect(i18n.global.t('host')).toBe('宿主')
  })
})
