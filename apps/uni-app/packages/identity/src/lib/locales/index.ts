import type { AbpI18nInstance } from '@abp/i18n'
import { enMessages } from './en'
import { zhHansMessages } from './zh-Hans'

export { enMessages } from './en'
export { zhHansMessages } from './zh-Hans'

export const identityMessages = {
  en: enMessages,
  'zh-Hans': zhHansMessages,
} as const

function resolveIdentityMessages(locale: string): Record<string, string> | undefined {
  const normalized = locale.toLowerCase()
  if (normalized.startsWith('zh')) {
    return zhHansMessages
  }
  if (normalized.startsWith('en')) {
    return enMessages
  }
  return undefined
}

/**
 * 把 identity 内置文案合并到宿主 i18n 已注册的语言中，
 * 覆盖 zh-CN、en-US 等带地区后缀的语言别名。
 */
export function registerIdentityI18nMessages(i18n: AbpI18nInstance): void {
  for (const locale of i18n.global.availableLocales) {
    const messages = resolveIdentityMessages(locale)
    if (messages) {
      i18n.global.mergeLocaleMessage(locale, messages)
    }
  }
}
