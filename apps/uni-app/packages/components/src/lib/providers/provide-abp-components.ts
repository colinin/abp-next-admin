import { defineAbpModule } from '@abp/core'
import type { AbpModule } from '@abp/core'
import type { AbpI18nInstance } from '@abp/i18n'
import { registerComponentsI18nMessages } from '../locale'

/** provideAbpComponents() 的模块配置。 */
export interface AbpComponentsProviderOptions {
  /** 宿主 i18n 实例；传入时合并 components.* 文案。 */
  readonly i18n?: AbpI18nInstance
}

/**
 * 启用 @abp/components 的公共本地化文案。
 * 调用方应确保 provideAbpI18n({ i18n }) 已先注册。
 */
export function provideAbpComponents(options: AbpComponentsProviderOptions = {}): AbpModule {
  const { i18n } = options
  i18n && registerComponentsI18nMessages(i18n)
  return defineAbpModule({ name: '@abp/components', providers: [] })
}
