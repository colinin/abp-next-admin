import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import { createThemeStore } from '../theme-store'
import { ABP_THEME } from '../tokens/theme.token'

/** 在 @abp/core 容器中注册应用唯一的主题状态实例。 */
export function provideAbpTheme(): AbpModule {
  const providers: AbpProvider[] = [
    {
      provide: ABP_THEME,
      useFactory: () => createThemeStore(),
    },
  ]
  return defineAbpModule({ name: '@abp/theme', providers })
}
