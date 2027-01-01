import { computed, effectScope, ref, watch } from 'vue'
import type { AbpThemeOptions, ThemeMode, ThemePreference } from './models/theme.models'
import {
  DEFAULT_THEME_COLOR,
  getThemeColorVars,
  normalizeThemeColor,
  THEME_COLOR_PRESETS,
} from './styles/color'
import { darkThemeVars, getNativeThemeColors, lightThemeVars } from './styles'

const THEME_STORAGE_KEY = 'abp.theme'
const THEME_COLOR_STORAGE_KEY = 'abp.theme.color'

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark'
}

function isThemePreference(value: unknown): value is ThemePreference {
  return isThemeMode(value) || value === 'system'
}

function readStoredPreference(): ThemePreference | null {
  try {
    const value = uni.getStorageSync(THEME_STORAGE_KEY)
    return isThemePreference(value) ? value : null
  } catch {
    return null
  }
}

function readStoredThemeColor(): string | null {
  try {
    const value = uni.getStorageSync(THEME_COLOR_STORAGE_KEY)
    const normalized = typeof value === 'string' ? normalizeThemeColor(value) : null
    return THEME_COLOR_PRESETS.some(({ color }) => color === normalized) ? normalized : null
  } catch {
    return null
  }
}

function readSystemTheme(): ThemeMode {
  return uni.getSystemInfoSync().theme === 'dark' ? 'dark' : 'light'
}

/**
 * 创建一份主题状态与副作用。状态 ref、监听标记和 effectScope 都封装在闭包里，
 * 不作为模块级全局变量；应用通过 @abp/core 容器中的 ABP_THEME 使用唯一实例。
 */
export function createThemeStore(options: AbpThemeOptions = {}) {
  const systemTheme = ref<ThemeMode>('light')
  const themePreference = ref<ThemePreference>('system')
  const themeColorOverride = ref<string | null>(null)
  const themeVarsByMode: Record<ThemeMode, NonNullable<AbpThemeOptions[ThemeMode]>> = {
    light: options.light ?? lightThemeVars,
    dark: options.dark ?? darkThemeVars,
  }
  const theme = computed<ThemeMode>(() =>
    themePreference.value === 'system' ? systemTheme.value : themePreference.value,
  )
  const themeColor = computed(() => themeColorOverride.value ?? DEFAULT_THEME_COLOR)
  const isDefaultThemeColor = computed(() => themeColorOverride.value === null)
  const themeVars = computed(() => {
    const modeVars = themeVarsByMode[theme.value]
    if (!themeColorOverride.value) {
      return modeVars
    }
    const colorVars = getThemeColorVars(themeColorOverride.value, theme.value)
    return colorVars ? { ...modeVars, ...colorVars } : modeVars
  })
  const nativeThemeColors = computed(() => getNativeThemeColors(theme.value, themeVars.value))

  let initialized = false
  let themeListenerRegistered = false
  let themeEffectScope: ReturnType<typeof effectScope> | undefined

  function ensureThemeState(): void {
    if (initialized) {
      return
    }
    initialized = true
    systemTheme.value = readSystemTheme()
    themePreference.value = readStoredPreference() ?? 'system'
    themeColorOverride.value = readStoredThemeColor()
  }

  /** 用户确认后调用：切换并持久化主题偏好；选择跟随系统时实时使用当前系统主题。 */
  function setThemePreference(nextPreference: ThemePreference): void {
    themePreference.value = nextPreference
    if (nextPreference === 'system') {
      systemTheme.value = readSystemTheme()
    }
    try {
      uni.setStorageSync(THEME_STORAGE_KEY, nextPreference)
    } catch {
      // 存储不可用时仍保留本次会话内的主题切换。
    }
  }

  function refreshSystemTheme(): void {
    systemTheme.value = readSystemTheme()
  }

  /** 持久化用户主题色；传入 null 恢复应用默认主色。 */
  function setThemeColor(color: string | null): void {
    if (color === null) {
      themeColorOverride.value = null
      try {
        uni.removeStorageSync(THEME_COLOR_STORAGE_KEY)
      } catch {
        // 存储不可用时仍保留本次会话内的颜色切换。
      }
      return
    }
    const normalized = normalizeThemeColor(color)
    if (!normalized || !THEME_COLOR_PRESETS.some((preset) => preset.color === normalized)) {
      return
    }
    themeColorOverride.value = normalized
    try {
      uni.setStorageSync(THEME_COLOR_STORAGE_KEY, normalized)
    } catch {
      // 存储不可用时仍保留本次会话内的颜色切换。
    }
  }

  const handleThemeChange: Parameters<typeof uni.onThemeChange>[0] = (result) => {
    systemTheme.value = result.theme === 'dark' ? 'dark' : 'light'
  }

  function registerSystemThemeListener(): void {
    if (themeListenerRegistered) {
      return
    }
    themeListenerRegistered = true
    uni.onThemeChange(handleThemeChange)
  }

  /** 把当前主题同步到原生导航栏与 tabBar：tabBar 选中色使用当前主题主色。 */
  function syncNativeTheme(): void {
    const colors = nativeThemeColors.value
    uni.setNavigationBarColor({
      frontColor: colors.navigationBarFrontColor,
      backgroundColor: colors.navigationBarBackgroundColor,
      fail: () => {
        // 原生导航栏在部分运行环境不可用；页面样式仍由 Wot ConfigProvider 提供。
      },
    })
    uni.setTabBarStyle({
      color: colors.tabBarColor,
      selectedColor: colors.tabBarSelectedColor,
      backgroundColor: colors.tabBarBackgroundColor,
      fail: () => {
        // 非 tabBar 页面在当前平台可能没有原生 tabBar。
      },
    })
  }

  function ensureThemeEffect(): void {
    if (themeEffectScope) {
      return
    }
    // 在应用根部建立一次全局 watch；不绑定到某个页面的组件实例。
    themeEffectScope = effectScope(true)
    themeEffectScope.run(() => {
      watch([theme, themeVars], () => syncNativeTheme(), { flush: 'sync' })
    })
  }

  return {
    theme,
    themeColor,
    isDefaultThemeColor,
    themeVars,
    themePreference,
    ensureThemeState,
    refreshSystemTheme,
    setThemePreference,
    setThemeColor,
    syncNativeTheme,
    ensureThemeEffect,
    registerSystemThemeListener,
  }
}

export type AbpThemeStore = ReturnType<typeof createThemeStore>
