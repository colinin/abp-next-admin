import type { AbpI18nInstance } from '@abp/i18n'

import en from './en.json'
import zhHans from './zh-Hans.json'

function resolveAccountMessages(locale: string): Record<string, string> | undefined {
  const normalized = locale.toLowerCase()
  if (normalized.startsWith('zh')) {
    return zhHans
  }
  if (normalized.startsWith('en')) {
    return en
  }
  return undefined
}

/** 把 account 内置文案合并到宿主 i18n 已注册的语言中。 */
export function registerAccountI18nMessages(i18n: AbpI18nInstance): void {
  for (const locale of i18n.global.availableLocales) {
    const messages = resolveAccountMessages(locale)
    if (messages) {
      i18n.global.mergeLocaleMessage(locale, messages)
    }
  }
}
