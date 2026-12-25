import type { ConfigProviderThemeVars } from '@wot-ui/ui/components/wd-config-provider/theme-vars'
import type { ThemeMode } from '../models/theme.models'
import { darkThemeVars } from './dark'
import { lightThemeVars } from './light'

export const themeVarsByMode: Record<ThemeMode, ConfigProviderThemeVars> = {
  light: lightThemeVars,
  dark: darkThemeVars,
}

export interface NativeThemeColors {
  readonly pageBackground: string
  readonly navigationBarBackgroundColor: string
  readonly navigationBarFrontColor: '#000000' | '#ffffff'
  readonly tabBarColor: string
  readonly tabBarSelectedColor: string
  readonly tabBarBackgroundColor: string
}

/**
 * Wot UI 的默认主色 primary-6（不覆盖主题色时由 Wot 主题提供）。
 * tabBar 是原生组件，无法读取 Wot CSS 变量，切换主题时用这组颜色调用 uni.setTabBarStyle。
 */
const wotDefaultPrimary6: Record<ThemeMode, string> = {
  light: '#146c5b',
  dark: '#aed1ca',
}

export const nativeThemeColorsByMode: Record<ThemeMode, NativeThemeColors> = {
  light: {
    pageBackground: lightThemeVars.filledBottom ?? '#f4f1ea',
    navigationBarBackgroundColor: lightThemeVars.filledBottom ?? '#f4f1ea',
    navigationBarFrontColor: '#000000',
    tabBarColor: lightThemeVars.textAuxiliary ?? '#7b857c',
    tabBarSelectedColor: wotDefaultPrimary6.light,
    tabBarBackgroundColor: lightThemeVars.filledOppo ?? '#fffdf9',
  },
  dark: {
    pageBackground: darkThemeVars.filledBottom ?? '#0c1714',
    navigationBarBackgroundColor: darkThemeVars.filledBottom ?? '#0c1714',
    navigationBarFrontColor: '#ffffff',
    tabBarColor: darkThemeVars.textAuxiliary ?? '#8da49b',
    tabBarSelectedColor: wotDefaultPrimary6.dark,
    tabBarBackgroundColor: darkThemeVars.filledOppo ?? '#14211c',
  },
}

export { darkThemeVars, lightThemeVars }
