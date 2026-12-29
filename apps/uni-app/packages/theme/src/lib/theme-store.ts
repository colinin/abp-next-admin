import { computed, effectScope, ref, watch } from 'vue'
import type { AbpThemeOptions, ThemeMode, ThemePreference } from './models/theme.models'
import { darkThemeVars, getNativeThemeColors, lightThemeVars } from './styles'

const THEME_STORAGE_KEY = 'abp.theme'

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
  const themeVarsByMode: Record<ThemeMode, NonNullable<AbpThemeOptions[ThemeMode]>> = {
    light: options.light ?? lightThemeVars,
    dark: options.dark ?? darkThemeVars,
  }
  const theme = computed<ThemeMode>(() =>
    themePreference.value === 'system' ? systemTheme.value : themePreference.value,
  )
  const themeVars = computed(() => themeVarsByMode[theme.value])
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

  /** 把当前主题同步到原生导航栏与 tabBar：tabBar 选中色使用 Wot 默认主色。 */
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
      watch(theme, () => syncNativeTheme(), { flush: 'sync' })
    })
  }

  return {
    theme,
    themeVars,
    themePreference,
    ensureThemeState,
    refreshSystemTheme,
    setThemePreference,
    syncNativeTheme,
    ensureThemeEffect,
    registerSystemThemeListener,
  }
}

export type AbpThemeStore = ReturnType<typeof createThemeStore>
