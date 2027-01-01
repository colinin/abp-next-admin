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
  light: '#1C64FD',
  dark: '#4480FF',
}

const defaultNativeThemeColors: Record<ThemeMode, NativeThemeColors> = {
  light: {
    pageBackground: lightThemeVars.filledBottom ?? '#F7F8FA',
    navigationBarBackgroundColor: lightThemeVars.filledBottom ?? '#F7F8FA',
    navigationBarFrontColor: '#000000',
    tabBarColor: lightThemeVars.textAuxiliary ?? '#868A9C',
    tabBarSelectedColor: wotDefaultPrimary6.light,
    tabBarBackgroundColor: lightThemeVars.filledOppo ?? '#FFFFFF',
  },
  dark: {
    pageBackground: darkThemeVars.filledBottom ?? '#1D1F29',
    navigationBarBackgroundColor: darkThemeVars.filledBottom ?? '#1D1F29',
    navigationBarFrontColor: '#ffffff',
    tabBarColor: darkThemeVars.textAuxiliary ?? '#A9ACB8',
    tabBarSelectedColor: wotDefaultPrimary6.dark,
    tabBarBackgroundColor: darkThemeVars.filledOppo ?? '#000000',
  },
}

/**
 * 按当前生效的主题变量计算原生导航栏与 tabBar 颜色。
 * 传入自定义变量后，原生颜色也会使用其中的填充色、辅助文字色与主色。
 */
export function getNativeThemeColors(
  mode: ThemeMode,
  themeVars: ConfigProviderThemeVars,
): NativeThemeColors {
  const defaults = defaultNativeThemeColors[mode]
  return {
    pageBackground: themeVars.filledBottom ?? defaults.pageBackground,
    navigationBarBackgroundColor: themeVars.filledBottom ?? defaults.navigationBarBackgroundColor,
    navigationBarFrontColor: defaults.navigationBarFrontColor,
    tabBarColor: themeVars.textAuxiliary ?? defaults.tabBarColor,
    tabBarSelectedColor: themeVars.primary6 ?? defaults.tabBarSelectedColor,
    tabBarBackgroundColor: themeVars.filledOppo ?? defaults.tabBarBackgroundColor,
  }
}

export const nativeThemeColorsByMode: Record<ThemeMode, NativeThemeColors> =
  defaultNativeThemeColors

export { darkThemeVars, lightThemeVars }
