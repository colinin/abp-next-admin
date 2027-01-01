import type { ConfigProviderThemeVars } from '@wot-ui/ui/components/wd-config-provider/theme-vars'

export type ThemeMode = 'light' | 'dark'

export type ThemePreference = ThemeMode | 'system'

export interface AbpThemeOptions {
  /** 浅色主题变量；传入后整体替换内置浅色变量。 */
  light?: ConfigProviderThemeVars
  /** 深色主题变量；传入后整体替换内置深色变量。 */
  dark?: ConfigProviderThemeVars
}
