import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import type { AbpI18nInstance } from '@abp/i18n'
import { registerValidationI18nMessages } from '../locale/index'
import { AbpValidationService } from '../services/validation.service'
import { ABP_VALIDATION } from '../tokens/validation.token'

/**
 * 启用 @abp/validation：注册验证服务，并把包内中英文文案合并到宿主 i18n。
 * 用法：createAbpApp(provideAbpCore(...), provideAbpI18n(i18n), provideAbpValidation(i18n))
 */
export function provideAbpValidation(i18n?: AbpI18nInstance): AbpModule {
  i18n && registerValidationI18nMessages(i18n)
  const providers: AbpProvider[] = [
    { provide: AbpValidationService, useClass: AbpValidationService },
    { provide: ABP_VALIDATION, useExisting: AbpValidationService },
  ]
  return defineAbpModule({ name: '@abp/validation', providers })
}
