import { provideAbpComponents } from '@abp/components'
import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'
import { provideAbpAccount } from '@abp/account'
import { provideAbpIdentity } from '@abp/identity'
import { provideAbpNotifications } from '@abp/notifications'
import { provideAbpPlatform } from '@abp/platform'
import { provideAbpI18n } from '@abp/i18n'
import type { AbpI18nInstance } from '@abp/i18n'
import { provideAbpSettingManagement } from '@abp/setting-management'
import { provideAbpTheme } from '@abp/theme'
import { provideAbpValidation } from '@abp/validation'
import { provideAuthHttpInterceptor } from './interceptors'
import { provideUniRouter } from './router'

/**
 * 宿主应用的组合根：在 createApp 启动时创建并初始化一次容器。
 * 页面通过从 @abp/core 导入的 container.resolve(token) 使用契约，不直接持有具体实现。
 */
export function setupAbpKernel(i18n: AbpI18nInstance): void {
  createAbpApp(
    // 先于 core 注册，确保在 ABP 错误解包前处理原始 401 响应并刷新重试。
    provideAuthHttpInterceptor(),
    provideAbpCore({
      environment: readEnvironment(),
    }),
    provideUniRouter(),
    provideAbpI18n({ i18n }),
    provideAbpComponents({ i18n }),
    provideAbpValidation({ i18n }),
    provideAbpTheme(),
    provideAbpOAuth({
      settings: {
        loadUserInfo: true,
      },
    }),
    provideAbpAccount({ i18n }),
    provideAbpIdentity({ i18n }),
    provideAbpPlatform(),
    provideAbpNotifications(),
    provideAbpSettingManagement(),
  )
}
