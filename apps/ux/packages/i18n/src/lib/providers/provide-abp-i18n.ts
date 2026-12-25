import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpI18nService } from '../services/i18n.service'
import { ABP_I18N } from '../tokens/i18n.token'

/** 在 @abp/core 容器中注册 i18n 适配器；构造时向核心本地化服务追加 Ux 资源。 */
export function provideAbpI18n(): AbpModule {
  const providers: AbpProvider[] = [
    { provide: AbpI18nService, useClass: AbpI18nService },
    { provide: ABP_I18N, useExisting: AbpI18nService },
  ]
  return defineAbpModule({ name: '@abp/i18n', providers })
}
