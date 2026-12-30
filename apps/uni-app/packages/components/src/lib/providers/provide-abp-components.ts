import { defineAbpModule } from '@abp/core'
import type { AbpModule } from '@abp/core'
import type { AbpI18nInstance } from '@abp/i18n'
import { registerComponentsI18nMessages } from '../locale'

/**
 * 启用 @abp/components 的公共本地化文案。
 * 调用方应确保 provideAbpI18n(i18n) 已先注册。
 */
export function provideAbpComponents(i18n?: AbpI18nInstance): AbpModule {
  i18n && registerComponentsI18nMessages(i18n)
  return defineAbpModule({ name: '@abp/components', providers: [] })
}
