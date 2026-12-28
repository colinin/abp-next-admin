import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { AbpTimezoneSettingService } from '../services/timezone-setting.service'
import { ABP_TIMEZONE_SETTING } from '../tokens/timezone-setting.token'

/**
 * 启用 @abp/setting-management：设置管理模块 HTTP 代理，
 *
 * 用法：createAbpApp(provideAbpCore(...), provideAbpSettingManagement())
 */
export function provideAbpSettingManagement(): AbpModule {
  const providers: AbpProvider[] = [
    { provide: AbpTimezoneSettingService, useClass: AbpTimezoneSettingService },
    { provide: ABP_TIMEZONE_SETTING, useExisting: AbpTimezoneSettingService },
  ]
  return defineAbpModule({ name: '@abp/setting-management', providers })
}
