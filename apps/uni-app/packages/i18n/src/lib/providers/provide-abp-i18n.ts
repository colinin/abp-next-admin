import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpI18nService } from '../services/i18n.service.js'
import { ABP_I18N, ABP_I18N_INSTANCE, type AbpI18nInstance } from '../tokens/i18n.token.js'

/** provideAbpI18n() 的模块配置。 */
export interface AbpI18nProviderOptions {
  /** 主应用由 createI18n 创建的 i18n 实例。 */
  readonly i18n: AbpI18nInstance
}

/** 在 @abp/core 容器中注册 i18n 适配器。 */
export function provideAbpI18n(options: AbpI18nProviderOptions): AbpModule {
  const { i18n } = options
  const providers: AbpProvider[] = [
    { provide: ABP_I18N_INSTANCE, useValue: i18n },
    { provide: AbpI18nService, useClass: AbpI18nService },
    { provide: ABP_I18N, useExisting: AbpI18nService },
  ]
  return defineAbpModule({ name: '@abp/i18n', providers })
}
