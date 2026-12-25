import { createI18n } from 'vue-i18n'
import en from './en.json'
import zhHans from './zh-Hans.json'

const messages = {
  en,
  'en-US': en,
  zh: zhHans,
  'zh-CN': zhHans,
  'zh-Hans': zhHans,
  'zh-Hant': zhHans,
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: uni.getLocale(),
  fallbackLocale: 'zh-Hans',
  messages,
})
