export type { AbpThemeOptions, ThemeMode, ThemePreference } from './lib/models/theme.models'
export {
  darkThemeVars,
  lightThemeVars,
  nativeThemeColorsByMode,
  themeVarsByMode,
  type NativeThemeColors,
} from './lib/styles'
export {
  DEFAULT_THEME_COLOR,
  getThemeColorVars,
  THEME_COLOR_PRESETS,
  type AbpThemeColorPresetId,
  type AbpThemeColorVars,
} from './lib/styles/color'
export { useTheme, useThemePreference, type UseThemeReturn } from './lib/composables/use-theme'
export {
  DEFAULT_VIEWPORT_SCALE_MAX_SCALE,
  DEFAULT_VIEWPORT_SCALE_TABLET_MIN_SIDE,
  DEFAULT_VIEWPORT_SCALE_VERTICAL_GUTTER,
  useViewportScale,
  type UseViewportScaleOptions,
  type UseViewportScaleReturn,
} from './lib/composables/use-viewport-scale'
export { createThemeStore, type AbpThemeStore } from './lib/theme-store'
export { ABP_THEME } from './lib/tokens/theme.token'
export { provideAbpTheme } from './lib/providers/provide-abp-theme'
