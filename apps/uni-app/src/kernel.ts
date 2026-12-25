import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'
import { provideAbpAccount } from '@abp/account'
import { provideAbpI18n } from '@abp/i18n'
import type { AbpI18nInstance } from '@abp/i18n'
import { provideAbpTheme } from '@abp/theme'

/**
 * 宿主应用的组合根：在 createApp 启动时创建并初始化一次容器。
 * 页面通过从 @abp/core 导入的 container.resolve(token) 使用契约，不直接持有具体实现。
 */
export function setupAbpKernel(i18n: AbpI18nInstance): void {
  createAbpApp(
    provideAbpCore({
      environment: readEnvironment(),
    }),
    provideAbpI18n(i18n),
    provideAbpTheme(),
    provideAbpOAuth({
      settings: {
        loadUserInfo: true,
      },
    }),
    provideAbpAccount(),
  )
}
