import { defineAbpModule } from '@abp/core'
import type { AbpModule, AbpProvider } from '@abp/core'
import type { AbpThemeOptions } from '../models/theme.models'
import { createThemeStore } from '../theme-store'
import { ABP_THEME } from '../tokens/theme.token'

/**
 * 在 @abp/core 容器中注册应用唯一的主题状态实例。
 * 传入 light / dark 时，对应模式的变量会整体替换内置主题变量。
 */
export function provideAbpTheme(options: AbpThemeOptions = {}): AbpModule {
  const providers: AbpProvider[] = [
    {
      provide: ABP_THEME,
      useFactory: () => createThemeStore(options),
    },
  ]
  return defineAbpModule({ name: '@abp/theme', providers })
}
