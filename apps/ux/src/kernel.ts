import { createAbpApp, provideAbpCore, readEnvironment } from '@abp/core'
import { provideAbpOAuth } from '@abp/oauth'

/**
 * 宿主应用的组合根：只在模块加载时创建一次容器。
 * 页面通过 abpApp.resolve(token) 使用契约，不直接持有具体实现。
 */
export const abpApp = createAbpApp(
  provideAbpCore({
    environment: readEnvironment(),
  }),
  provideAbpOAuth(),
)
