import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpI18nService } from '../services/i18n.service.js'
import { ABP_I18N, ABP_I18N_INSTANCE, type AbpI18nInstance } from '../tokens/i18n.token.js'

/** 在 @abp/core 容器中注册 i18n 适配器；主应用的 createI18n 实例由参数注入。 */
export function provideAbpI18n(i18n: AbpI18nInstance): AbpModule {
  const providers: AbpProvider[] = [
    { provide: ABP_I18N_INSTANCE, useValue: i18n },
    { provide: AbpI18nService, useClass: AbpI18nService },
    { provide: ABP_I18N, useExisting: AbpI18nService },
  ]
  return defineAbpModule({ name: '@abp/i18n', providers })
}
